import {currentMember} from '../../lib/access';
import {WorkspaceSidebar,WorkspaceHeader} from '../workspace-navigation';
import TeamAdmin from './team-admin';
export const dynamic='force-dynamic';
export default async function Admin(){const member=await currentMember();if(!member||member.role!=='admin')return <div className="access-page"><h1>Admin access required</h1><a href="/login">Sign in</a></div>;return <div className="app structured-app asset-dark-theme"><WorkspaceSidebar user={{name:member.displayName,email:member.email,role:member.role}} active="team"/><main><WorkspaceHeader title="Team & asset owners"/><TeamAdmin/></main></div>;}
