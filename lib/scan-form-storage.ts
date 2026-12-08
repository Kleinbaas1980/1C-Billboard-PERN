import {db} from './storage';
import {defaultScanForm,validateScanForm} from './scan-forms';
export async function resolvedScanForm(assetId:string,type:string){for(const scope of ['asset:'+assetId,'type:'+type]){const row:any=await db().prepare('SELECT data,version FROM scan_forms WHERE scope=?').bind(scope).first();if(row)return {form:validateScanForm(JSON.parse(row.data)),version:scope+':'+row.version,source:scope};}return {form:defaultScanForm(),version:'default-v1',source:'default'};}
