import {currentMember} from '../../lib/access';
import {chatGPTSignInPath,chatGPTSignOutPath,getChatGPTUser} from '../chatgpt-auth';
import {redirect} from 'next/navigation';
export const dynamic='force-dynamic';
export default async function Login({searchParams}:any){
 const params=await searchParams;
 const heading=params.role==='admin'?'Admin login':params.role==='assessor'?'Assessor login':'Welcome back';
 const member=await currentMember();
 if(member&&params.account!=='1')redirect('/workspace');
 const signedIn=member?null:await getChatGPTUser();
 return <div className="login-page"><section><a href="/" aria-label="1C Asset Management home"><img src="/1c-logo.png" alt="1C"/></a><div className="eyebrow">ASSET MANAGEMENT</div><h1>{member?'Your account':heading}<span>.</span></h1><p>Sign in to open your asset dashboard.</p>{member?<div className="signed-in"><b>Signed in as {member.displayName}</b><span>{member.email} · {member.role==='admin'?'Admin':'Assessor'}</span><a className="button primary" href="/workspace">Open dashboard</a><a target="_top" href={chatGPTSignOutPath('/login')}>Sign out / switch account</a></div>:signedIn?<div className="login-options"><p role="alert">Your account has not been authorised. Ask an admin to add {signedIn.email} as an assessor or administrator.</p><a className="button primary" target="_top" href={chatGPTSignOutPath('/login')}>Sign out / switch account</a></div>:<div className="login-options"><a className="button primary" target="_top" href={chatGPTSignInPath('/workspace')}>Admin login</a><a className="button" target="_top" href={chatGPTSignInPath('/workspace')}>Assessor login</a><small>Sign in securely with your ChatGPT account. Your assigned role controls access. Assessors must be added by an admin.</small></div>}<a className="login-home" href="/">Back to home</a></section></div>;
}
