import {getChatGPTUser} from '../app/chatgpt-auth';
import {db} from './storage';
const OWNER_EMAIL='1crew1project@gmail.com';
export async function currentMember(){const user=await getChatGPTUser();if(!user)return null;const email=user.email.toLowerCase();if(email===OWNER_EMAIL)return {...user,role:'admin' as const};const member:any=await db().prepare('SELECT * FROM members WHERE email=?').bind(email).first();if(!member)return null;if(member.user_id&&member.user_id!==user.userId)return null;if(!member.user_id)await db().prepare('UPDATE members SET user_id=? WHERE email=? AND user_id IS NULL').bind(user.userId,email).run();return {...user,role:member.role as 'admin'|'assessor',displayName:member.name||user.displayName};}
export async function apiAccess(admin=false){const member=await currentMember();if(!member)return {member:null,error:Response.json({error:'Sign in with an authorised admin or assessor account.'},{status:401})};if(admin&&member.role!=='admin')return {member:null,error:Response.json({error:'Admin access is required.'},{status:403})};return {member,error:null};}
export {OWNER_EMAIL};
