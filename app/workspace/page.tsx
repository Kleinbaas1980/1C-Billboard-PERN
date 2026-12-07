import {installDemoPack} from '../../lib/demo-pack';
import {db} from '../../lib/storage';
import App from '../asset-workspace';
import {currentMember} from '../../lib/access';
import {redirect} from 'next/navigation';
export const dynamic='force-dynamic';
export default async function Page({searchParams}:any){const params=await searchParams;const member=await currentMember();if(!member)redirect('/login');await installDemoPack(db(),new Date(),member.role==='admin'?'all':'vehicles');return <App user={{name:member.displayName,email:member.email,role:member.role,assignedOwners:member.assignedOwners}}/>;}
