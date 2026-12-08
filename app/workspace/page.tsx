import {completeDemoPack} from '../../lib/complete-demo-pack';
import {installDemoPack} from '../../lib/demo-pack';
import {db,bucket} from '../../lib/storage';
import App from '../asset-workspace';
import {currentMember} from '../../lib/access';
import {redirect} from 'next/navigation';
export const dynamic='force-dynamic';
export default async function Page({searchParams}:any){const params=await searchParams;const member=await currentMember();if(!member)redirect('/login');if(member.role!=='admin'&&(params.view==='contracts'||params.tab==='contracts'))redirect('/workspace');await installDemoPack(db(),new Date(),member.role==='admin'?'all':'vehicles');if(member.role==='admin')await completeDemoPack(db(),bucket());return <App user={{name:member.displayName,email:member.email,role:member.role,assignedOwners:member.assignedOwners}}/>;}
