import {unzipSync,zipSync,strFromU8,strToU8} from 'fflate';
import {templateBase64} from './asset-register-template';
const xml=(v:unknown)=>String(v??'').slice(0,32767).replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g,'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
export function assetRegisterXlsx(assets:any[],photos:any[],origin:string){
 const files=unzipSync(Uint8Array.from(atob(templateBase64),c=>c.charCodeAt(0)));
 const key='xl/worksheets/sheet1.xml',sheet=strFromU8(files[key]);
 const header=sheet.match(/<x:row r="1"[\s\S]*?<\/x:row>/)![0];
 const rows=assets.map((a,i)=>{const ps=photos.filter(p=>p.asset_id===a.id);const values=[a.id,a.company,a.location,a.gps,a.advertiser,a.contact,a.email,a.phone,a.condition||'Not assessed',a.priority||'Not assigned',a.maintenanceType,a.last,a.next,a.comments,a.assessor,a.assessorEmail,ps.length,ps.map(p=>origin+'/api/photos/'+encodeURIComponent(p.id)).join('\n'),origin+'/workspace?asset='+encodeURIComponent(a.id)];return '<x:row r="'+(i+2)+'" ht="48" customHeight="1">'+values.map((v,j)=>{const ref=String.fromCharCode(65+j)+(i+2),style=j===11||j===12?6:j===16?7:3;if((j===11||j===12)&&/^\d{4}-\d{2}-\d{2}$/.test(String(v))&&Number.isFinite(Date.parse(v)))return `<x:c r="${ref}" s="${style}" t="n"><x:v>${Date.parse(v)/86400000+25569}</x:v></x:c>`;if(j===16)return `<x:c r="${ref}" s="${style}" t="n"><x:v>${v}</x:v></x:c>`;return `<x:c r="${ref}" s="${style}" t="inlineStr"><x:is><x:t xml:space="preserve">${xml(v)}</x:t></x:is></x:c>`;}).join('')+'</x:row>';}).join('');
 files[key]=strToU8(sheet.replace(/<x:sheetData>[\s\S]*?<\/x:sheetData>/,'<x:sheetData>'+header+rows+'</x:sheetData>'));
 const tableKey='xl/tables/table1.xml',range='A1:S'+Math.max(2,assets.length+1);
 files[tableKey]=strToU8(strFromU8(files[tableKey]).replace('ref="A1:S2"','ref="'+range+'"').replace('<x:tableColumns','<x:autoFilter ref="'+range+'"/><x:tableColumns').replace('TableStyleMedium2','TableStyleMedium9'));
 return zipSync(files,{level:6});
}
