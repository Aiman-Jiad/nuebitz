import { useEffect, useRef, useState } from 'react';
import { V86 } from 'v86';
import wasm from 'v86/build/v86.wasm?url';
import { boot, bootDebian, debianOptions, limitation, risky, samples } from './labinfo';
const DEBIAN:string=import.meta.env.VITE_DEBIAN_LAB_URL??import.meta.env.BASE_URL+'lab/debian/';
type Manifest={version:string;built:string;sources:string};

export default function Lab({initial}:{initial:string}){
  const [run,setRun]=useState(0); const [deb,setDeb]=useState<Manifest>(); const [use,setUse]=useState(false); const [error,setError]=useState('');
  useEffect(()=>{fetch(DEBIAN+'manifest.json').then(r=>r.json()).then((m:Manifest)=>{if(m.version)setDeb(m)}).catch(()=>{})},[]); const [ready,setReady]=useState(false); const [out,setOut]=useState('');
  const [cmd,setCmd]=useState(initial); const [hist,setHist]=useState<string[]>([]); const [at,setAt]=useState(0); const [ask,setAsk]=useState(false);
  const vm=useRef<V86>(); const term=useRef<{clear():void}>(); const log=useRef<HTMLPreElement>(null);
  useEffect(()=>{
    if(!run)return; setReady(false); setOut(''); setAsk(false); setError(''); let live=true;
    const file=(f:string)=>({url:import.meta.env.BASE_URL+'lab/'+f});
    const v=new V86({wasm_path:wasm,bios:file('seabios.bin'),vga_bios:file('vgabios.bin'),...(use?debianOptions(DEBIAN):{memory_size:64<<20,cdrom:file('linux.iso')}),autostart:true,disable_keyboard:true,disable_mouse:true} as ConstructorParameters<typeof V86>[0]);
    vm.current=v; const fail=()=>live&&setError('The lab did not start. Check your connection, then retry.');
    const timer=setTimeout(fail,use?600000:120000); v.add_listener('download-error',fail);
    term.current=(use?bootDebian:boot)(v,()=>{clearTimeout(timer);if(live){setReady(true);setError('')}},s=>live&&setOut(s));
    return ()=>{live=false;clearTimeout(timer);v.destroy()};
  },[run,use]);
  useEffect(()=>{log.current?.scrollTo(0,log.current.scrollHeight)},[out]);
  const send=(ok=false)=>{
    if(!ready||!cmd.trim())return;
    if(!ok&&risky.test(cmd)){setAsk(true);return}
    vm.current!.serial0_send(cmd+'\n'); setHist([...hist,cmd]); setAt(hist.length+1); setCmd(''); setAsk(false);
  };
  const recall=(d:number)=>{const i=Math.max(0,Math.min(hist.length,at+d));setAt(i);setCmd(hist[i]??'');setAsk(false)};
  const note=use?'':limitation(cmd);
  return <>
    <header className="py-8"><h1>Live Linux Lab</h1><p className="mt-3 max-w-xl">{use?`${deb?.version}, built ${deb?.built}, emulated in this tab. You are learner, a non-root user.`:'A real Linux kernel (2.6.34) with BusyBox, not Debian, emulated in this tab. You are learner, a non-root user.'}</p>
      {deb?<div className="flex gap-2 mt-3">{[false,true].map(d=><button key={String(d)} className="btn" aria-pressed={use===d} onClick={()=>setUse(d)}>{d?'Debian 12':'BusyBox (small, fast)'}</button>)}</div>:<p className="muted mt-2">The Debian lab has not been built for this site.</p>}</header>
    <details className="note mb-4"><summary>What this lab can and cannot do</summary>{use?<p>Loopback only: no internet. Practice web server on 127.0.0.1:8000 and DNS name lab.test. sudo is limited to tcpdump and restarting practice-web. Installed: iproute2, curl, wget, netcat, man, dig, tcpdump, nmap, systemd and Python. You cannot install packages. <a className="link" href={deb?.sources}>Sources and package list</a>.</p>:<p>Loopback only. No sudo, systemd or package installs. Many modern tools and options are missing.</p>}<p>Reset or leaving the page erases everything.</p></details>
    {!run?<><p className="muted mb-3">Starting downloads about 6 MB. Booting can take a while on a phone.</p><button className="btn primary" onClick={()=>setRun(1)}>Start lab</button></>:<>
      <pre ref={log} className="term" role="log" aria-live="polite" tabIndex={0} aria-label="Terminal output">{ready?out:error||(use?'Booting Debian. This can take several minutes…':'Booting Linux…')}</pre>
      <div className="flex gap-2"><span className="mono self-center" aria-hidden="true">$</span>
        <input className="field mono" aria-label="Command" value={cmd} autoCapitalize="none" autoCorrect="off" spellCheck={false} enterKeyHint="send"
          onChange={e=>{setCmd(e.target.value);setAsk(false)}} onKeyDown={e=>{if(e.key==='Enter')send();if(e.key==='ArrowUp'){e.preventDefault();recall(-1)}if(e.key==='ArrowDown'){e.preventDefault();recall(1)}}}/>
        <button className="btn primary" disabled={!ready} onClick={()=>send()}>Run</button></div>
      {note&&<p className="note mt-2" role="status">{note}</p>}
      {ask&&<div className="note mt-2" role="alert"><p>This command can change or delete files, or stop processes, in the lab.</p><div className="flex gap-2 mt-2"><button className="btn" onClick={()=>send(true)}>Run it anyway</button><button className="btn quiet" onClick={()=>setAsk(false)}>Cancel</button></div></div>}
      <div className="flex flex-wrap gap-2 mt-3">
        <button className="btn" aria-label="Previous command" onClick={()=>recall(-1)}>↑</button><button className="btn" aria-label="Next command" onClick={()=>recall(1)}>↓</button>
        <button className="btn" disabled={!ready} onClick={()=>vm.current!.serial0_send('\x03')}>Ctrl+C</button>
        <button className="btn" disabled={!ready} onClick={()=>term.current!.clear()}>Clear screen</button>
        <button className="btn quiet danger" onClick={()=>setRun(run+1)}>{error?'Retry':'Reset lab'}</button></div>
    </>}
    <h2 className="mt-8 mb-2">Try these</h2><div className="flex flex-wrap gap-2">{(use?['ss -tln','curl -I http://127.0.0.1:8000/','dig @127.0.0.1 lab.test','systemctl status practice-web','sudo tcpdump -i lo -c 3','man ls']:samples).map(s=><button key={s} className="btn mono" onClick={()=>{setCmd(s);setAsk(false)}}>{s}</button>)}</div>
  </>;
}
