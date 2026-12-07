import {db} from './storage';
export type PortfolioMember={role:string;assignedOwners?:string[]};
export function canAccessAsset(member:PortfolioMember|null|undefined,asset:{company?:string;assetType?:string}){return !!member&&(member.role==='admin'||asset.assetType==='Vehicles'||(member.assignedOwners||[]).includes(asset.company||''));}
export async function assetAccessError(member:PortfolioMember|null|undefined,id:string){const row:any=await db().prepare('SELECT data FROM assets WHERE id=? AND deleted_at IS NULL').bind(id).first();return !row||!canAccessAsset(member,JSON.parse(row.data))?Response.json({error:'Asset unavailable or outside your assigned portfolios.'},{status:404}):null;}
