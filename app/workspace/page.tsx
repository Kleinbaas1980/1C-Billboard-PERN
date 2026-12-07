import {installDemoPack} from '../../lib/demo-pack';
import {db} from '../../lib/storage';
import App from '../asset-workspace';
import {currentMember} from '../../lib/access';
import {chatGPTSignInPath} from '../chatgpt-auth';
export const dynamic='force-dynamic';
export default async function Page({searchParams}:any){const params=await searchParams;const member=await currentMember();if(!member)return <main className="access-page"><img src="/1c-logo.png" alt="1C"/><h1>Asset management</h1><p>Sign in with an authorised admin or assessor account.</p><a className="button primary" target="_top" href={chatGPTSignInPath('/workspace')}>Sign in</a><a href="/login">Admin / assessor login</a></main>;await installDemoPack(db(),new Date(),member.role==='admin'?'all':'vehicles');return <App user={{name:member.displayName,email:member.email,role:member.role}}/>;}
