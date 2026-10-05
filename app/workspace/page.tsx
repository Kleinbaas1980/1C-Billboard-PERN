import {redirect} from 'next/navigation';
import App from '../asset-workspace';
import {currentMember} from '../../lib/access';
import {chatGPTSignInPath} from '../chatgpt-auth';
export const dynamic='force-dynamic';
export default async function Page({searchParams}:any){const params=await searchParams;if(params.asset)redirect('/qr?asset='+encodeURIComponent(params.asset));const member=await currentMember();if(!member)return <main className="access-page"><img src="/logo.png" alt="1Crew1Project"/><h1>Billboard asset management</h1><p>Sign in with an authorised admin or assessor account.</p><a className="button primary" target="_top" href={chatGPTSignInPath('/workspace')}>Sign in</a><a href="/login">Admin / assessor login</a></main>;return <App user={{name:member.displayName,email:member.email,role:member.role}}/>;}
