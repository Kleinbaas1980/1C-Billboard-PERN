import {currentMember} from '../../lib/access';
import TeamAdmin from './team-admin';
export const dynamic='force-dynamic';
export default async function Admin(){const member=await currentMember();if(!member||member.role!=='admin')return <div className="access-page"><h1>Admin access required</h1><a href="/login">Sign in</a></div>;return <TeamAdmin/>;}
