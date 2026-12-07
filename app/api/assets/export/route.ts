import {apiAccess} from '../../../../lib/access';
import {db} from '../../../../lib/storage';
import {assetRegisterXlsx} from '../../../../lib/asset-register-export';
export async function GET(req:Request){
 try{const auth=await apiAccess(true);if(auth.error)return auth.error;
 const [assets,photos]=await Promise.all([db().prepare('SELECT * FROM assets WHERE deleted_at IS NULL ORDER BY id').all(),db().prepare('SELECT * FROM photos WHERE deleted_at IS NULL').all()]);
 const bytes=assetRegisterXlsx(assets.results.map((r:any)=>({...JSON.parse(r.data),id:r.id})),photos.results,new URL(req.url).origin);
 return new Response(bytes.buffer as ArrayBuffer,{headers:{'Content-Type':'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet','Content-Disposition':'attachment; filename="1Crew1Project-asset-register-'+new Date().toISOString().slice(0,10)+'.xlsx"','Cache-Control':'no-store'}});
 }catch(e){console.error(e);return Response.json({error:'Unable to download the register. Please try again.'},{status:503});}
}
