import {cookies} from 'next/headers';
import {db} from './storage';
export async function digest(value:string){return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value)))).map(b=>b.toString(16).padStart(2,'0')).join('');}
export async function passwordHash(password:string,salt:string){const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(password),'PBKDF2',false,['deriveBits']);const bits=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:new TextEncoder().encode(salt),iterations:100000},key,256);return Array.from(new Uint8Array(bits)).map(b=>b.toString(16).padStart(2,'0')).join('');}
export function sameOrigin(req:Request){return req.headers.get('Origin')===new URL(req.url).origin;}
export async function uploadAllowed(email:string,asset:string){const token=(await cookies()).get('board-upload')?.value;if(!token)return false;return !!await db().prepare('SELECT s.token FROM upload_unlocks s JOIN upload_passwords p ON p.email=s.email AND p.version=s.version WHERE s.token=? AND s.email=? AND s.asset_id=? AND s.expires>?').bind(await digest(token),email.toLowerCase(),asset,new Date().toISOString()).first();}
