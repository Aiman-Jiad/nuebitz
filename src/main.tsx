import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { commands, concepts, configured, load } from './content';
import './index.css';
function Gate(){
  const [state,setState]=useState<'loading'|'ready'|'error'>('loading'); const [detail,setDetail]=useState(''); const [tries,setTries]=useState(0);
  useEffect(()=>{if(!configured)return;setState('loading');load().then(()=>setState('ready'),(e:Error)=>{setDetail(e.message);setState('error')})},[tries]);
  const Msg=(title:string,text:string,retry=false)=><main className="shell py-10" role="status"><h1>{title}</h1><p className="my-4">{text}</p>{retry&&<button className="btn primary" onClick={()=>setTries(tries+1)}>Try again</button>}</main>;
  if(!configured)return Msg('Setup needed','Set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY, then restart or redeploy. See README.md.');
  if(state==='loading')return Msg('NueBitz','Loading the library…');
  if(state==='error')return Msg('The library could not load',detail,true);
  if(!concepts.length&&!commands.length)return Msg('No lessons yet','Nothing is published in the database.',true);
  return <App/>;
}
createRoot(document.getElementById('root')!).render(<Gate/>);
