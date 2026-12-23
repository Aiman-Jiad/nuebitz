import { useState } from 'react';
import { concepts } from './content';
import { commands } from './content';
import { Icon } from './fx';

export function PatchBay(){
const featured=['ports-sockets','tcp-udp','permissions'].map(id=>concepts.find(c=>c.id===id)!).filter(Boolean);
const tools=['ss','grep','chmod'].map(id=>commands.find(c=>c.id===id)!).filter(Boolean);
const links=featured.flatMap((c,i)=>tools.map((m,j)=>({i,j,on:c.relatedCommandIds.includes(m.id)||m.relatedConceptIds.includes(c.id)}))).filter(l=>l.on);


  const [sel,setSel]=useState('concept/ports-sockets'); const [kind,id]=sel.split('/');
  const idea=kind==='concept'?concepts.find(c=>c.id===id):concepts.find(c=>c.id===commands.find(m=>m.id===id)?.relatedConceptIds[0]);
  const tool=kind==='command'?commands.find(m=>m.id===id):commands.find(m=>m.id===idea?.relatedCommandIds[0]);
  const y=(i:number,n:number)=>(i+.5)*300/n;
  const lit=(l:{i:number;j:number})=>sel==='concept/'+featured[l.i].id||sel==='command/'+tools[l.j].id;
  const jack=(path:string,name:string,cls:string)=><div key={path} className="cell"><button className={'jack '+cls} aria-pressed={sel===path} onClick={()=>setSel(path)}>{name}</button></div>;
  return <>
    <div className="bay-head"><span>Ideas</span><span>Commands</span></div>
    <div className="bay">
      <div>{featured.map(c=>jack('concept/'+c.id,c.title,''))}</div>
      <svg viewBox="0 0 100 300" preserveAspectRatio="none" aria-hidden="true">{[...links].sort((a,b)=>+lit(a)-+lit(b)).map(l=><path key={l.i+'-'+l.j+lit(l)} className={lit(l)?'lit':''} pathLength={1} d={`M0 ${y(l.i,featured.length)} C50 ${y(l.i,featured.length)} 50 ${y(l.j,tools.length)} 100 ${y(l.j,tools.length)}`}/>)}</svg>
      <div>{tools.map(c=>jack('command/'+c.id,c.name,'cmdjack'))}</div>
    </div>
    <ol className="layers" key={sel} aria-live="polite">
      <li><small>1 · Learn</small>{idea?<><p>{idea.summary}</p><a className="link" href={'#concept/'+idea.id}>Open {idea.title}</a></>:<p className="muted">No linked concept yet.</p>}</li>
      <li><small>2 · Understand</small><p>{idea?.deepDive[0]??tool?.whenToUse}</p></li>
      <li><small>3 · Try</small>{tool?<><pre className="cmd">{tool.examples[0]?.command??tool.syntax}</pre><a className="btn primary trace magnet" href={'#command/'+tool.id}>Open {tool.name}<Icon n="go"/></a></>:<p className="muted">No linked command yet.</p>}</li>
    </ol>
  </>;
}

function Ports(){
  const list=[[22,'SSH'],[53,'DNS'],[80,'HTTP'],[443,'HTTPS']] as const; const [p,setP]=useState(22);
  return <><p className="muted">Send a packet to a port and see which service receives it.</p>
    <p className="mono my-3">packet → this host <b key={p} className="pop" style={{color:'var(--flag)'}}>:{p}</b></p>
    <div className="grid grid-cols-4 gap-2">{list.map(([n,s])=><button key={n} className="jack" aria-pressed={p===n} onClick={()=>setP(n)}>:{n}<br/>{s}</button>)}</div></>;
}
function Transport(){
  const [t,setT]=useState('TCP');
  const steps=t==='TCP'?[['SYN',1],['SYN-ACK',0],['ACK',1],['data',1],['ACK',0]] as const:[['datagram',1],['datagram',1],['datagram',1]] as const;
  return <><div className="flex gap-2">{['TCP','UDP'].map(x=><button key={x} className="btn" aria-pressed={t===x} onClick={()=>setT(x)}>{x}</button>)}</div>
    <div className="bay-head mt-3"><span>Client</span><span>Server</span></div>
    <ol className="wire">{steps.map(([s,d],i)=><li key={t+i} className={d?'':'back'} style={{animationDelay:i*90+'ms'}}>{d?`${s} →`:`← ${s}`}</li>)}</ol>
    <p className="muted">{t==='TCP'?'A handshake comes first, and data is acknowledged.':'No handshake and no built-in acknowledgement.'}</p></>;
}
function Bits(){
  const [v,setV]=useState([6,4,0]);
  return <><p className="muted">Tap a bit to turn a permission on or off.</p>
    {['Owner','Group','Others'].map((who,i)=><div key={who} className="bitrow"><span>{who}</span>{[4,2,1].map((b,k)=><button key={b} className="jack" aria-label={`${who} ${['read','write','execute'][k]}`} aria-pressed={!!(v[i]&b)} onClick={()=>setV(v.map((n,j)=>j===i?n^b:n))}>{v[i]&b?'rwx'[k]:'-'}</button>)}<b className="mono">{v[i]}</b></div>)}
    <pre className="cmd">chmod {v.join('')} notes.txt</pre></>;
}
export const models:Record<string,()=>JSX.Element>={'ports-sockets':Ports,'tcp-udp':Transport,permissions:Bits};
