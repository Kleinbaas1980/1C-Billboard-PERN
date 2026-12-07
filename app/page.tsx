import Login from './login/page';
import {redirect} from 'next/navigation';
export const dynamic='force-dynamic';
export default async function Home({searchParams}:any){const params=await searchParams;if(params.asset)redirect('/qr?asset='+encodeURIComponent(String(params.asset)));return <Login searchParams={Promise.resolve(params)}/>;}
