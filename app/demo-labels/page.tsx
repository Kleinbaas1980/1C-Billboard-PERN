import {currentMember} from '../../lib/access';
import {db} from '../../lib/storage';
import Labels from './labels';
export const dynamic='force-dynamic';
export default async function DemoLabels(){if(!await currentMember())return <main className="access-page"><h1>Team login required</h1><a href="/login">Sign in</a></main>;const rows=await db().prepare("SELECT data FROM assets WHERE deleted_at IS NULL AND json_extract(data,'$.demo')=1 ORDER BY id").all();return <main className="demo-label-page"><Labels assets={rows.results.map((r:any)=>JSON.parse(r.data))}/></main>;}
