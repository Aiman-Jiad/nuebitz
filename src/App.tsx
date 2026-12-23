import { useEffect, useRef, useState, type ReactNode , lazy, Suspense } from 'react';
import { concepts } from './content';
import { commands } from './content';
import type { Command, Ref } from './data/types';
import { search } from './search';
import { PatchBay, models } from './viz';
import { tables } from './content';
import { Icon, useFx } from './fx';
import { TryLab } from './trylab';
const Lab=lazy(()=>import('./lab'));

const load=():string[]=>{ try { const v=JSON.parse(localStorage.getItem('nb-saved')??'[]'); return Array.isArray(v)?v:[]; } catch { return []; } };
const Sec=({title,children}:{title:string;children:ReactNode})=><section className="sec"><h2>{title}</h2><div>{children}</div></section>;
const List=({items}:{items:string[]})=><ul className="list-disc pl-5 space-y-2">{items.map(i=><li key={i}>{i}</li>)}</ul>;
const Rows=({paths}:{paths:string[]})=><div>{paths.map(p=>{const [t,id]=p.split('/');
  const c=t==='concept'?concepts.find(x=>x.id===id):undefined, m=t==='command'?commands.find(x=>x.id===id):undefined;
  return (c||m)&&<a key={p} href={'#'+p} className="row"><b className={m?'mono':''}>{c?.title??m?.name}</b><span className="muted">{c?.summary??m?.shortDesc}</span></a>})}</div>;
const Refs=({refs}:{refs:Ref[]})=><Sec title="References">{refs.map(r=><a key={r.url} href={r.url} target="_blank" rel="noreferrer" className="link block">{r.title}</a>)}</Sec>;

function Builder({cmd}:{cmd:Command}){
  const [on,setOn]=useState<string[]>([]); const [num,setNum]=useState('2'); const [msg,setMsg]=useState('');
  const picked=cmd.flags.filter(x=>on.includes(x.flag));
  const parts=picked.map(x=>x.type==='number'?`${x.flag} ${num||'0'}`:x.flag);
  const line=[cmd.name,...parts,cmd.builderArgs].filter(Boolean).join(' ');
  useEffect(()=>setMsg(''),[line]);
  useEffect(()=>{if(!msg)return;const t=setTimeout(()=>setMsg(''),2000);return()=>clearTimeout(t)},[msg]);
  return <Sec title="Build a command">
    <div className={'frame'+(msg==='Copied'?' sent':'')} aria-live="polite" aria-label={'Command: '+line}>{[[cmd.name,'program'],...parts.map(x=>[x,'option']),...(cmd.builderArgs?[[cmd.builderArgs,'input']]:[])].map(([v,k])=><span key={v+k} className={'seg '+k}><code>{v}</code><small>{k}</small></span>)}</div>
    <p className="muted explain">{msg==='Copy failed'?'Copy failed. Select the command text and copy it by hand.':picked.length?picked.map(x=>x.plainMeaning).join('; ')+'.':'No options selected. Tick one below to add it.'}</p>
    <div className="flex gap-2 my-3">
      <button className="btn primary trace magnet min-w-44" onClick={()=>navigator.clipboard.writeText(line).then(()=>setMsg('Copied'),()=>setMsg('Copy failed'))}><Icon n={msg==='Copied'?'check':'copy'}/><span aria-live="polite">{msg||'Copy command'}</span></button>
      <button className="btn quiet danger" disabled={!on.length} onClick={()=>setOn([])}>Clear options</button>
    </div>
    
    {cmd.flags.map(x=>{const blocked=x.conflicts?.some(c=>on.includes(c));return <label key={x.flag} className="flag">
      <input type="checkbox" disabled={blocked} checked={on.includes(x.flag)} onChange={()=>setOn(on.includes(x.flag)?on.filter(v=>v!==x.flag):[...on,x.flag])}/>
      <span><code>{[x.flag,x.longFlag].filter(Boolean).join(', ')}</code><br/>{x.plainMeaning}{blocked&&' (conflicts with your selection)'}<br/><code className="muted" style={{color:'var(--muted)'}}>{x.exampleSnippet}</code></span></label>})}
    <TryLab cmd={line}/>
    {picked.some(x=>x.type==='number')&&<label className="block mt-3">Context lines <input inputMode="numeric" value={num} onChange={e=>setNum(e.target.value.replace(/\D/g,''))} className="field !w-24"/></label>}
  </Sec>;
}

function Palette({dlg}:{dlg:React.RefObject<HTMLDialogElement>}){
  const [q,setQ]=useState(''); const [sel,setSel]=useState(0); const hits=search(q);
  const close=()=>dlg.current?.close(); const go=(p:string)=>{close();location.hash=p};
  useEffect(()=>{document.getElementById('hit-'+sel)?.scrollIntoView({block:'nearest'})},[sel]);
  return <dialog ref={dlg} aria-label="Search" onClose={()=>{setQ('');setSel(0)}} onClick={e=>{if(e.target===dlg.current)close()}}>
    <div className="flex gap-2"><input autoFocus className="field" value={q} placeholder="Try ports, ss -p, grep" role="combobox" aria-label="Search concepts, commands and flags" aria-expanded={hits.length>0} aria-controls="hits" aria-activedescendant={hits[sel]?'hit-'+sel:undefined}
      onChange={e=>{setQ(e.target.value);setSel(0)}}
      onKeyDown={e=>{if(e.key==='ArrowDown'){e.preventDefault();setSel(Math.max(0,Math.min(sel+1,hits.length-1)))}if(e.key==='ArrowUp'){e.preventDefault();setSel(Math.max(sel-1,0))}if(e.key==='Enter'&&hits[sel])go(hits[sel].path);if(e.key==='Escape'){e.preventDefault();close()}}}/>
      <button className="btn quiet icon" aria-label="Close search" onClick={close}><Icon n="close"/></button></div>
    <div id="hits" role="listbox" className="max-h-[55vh] overflow-y-auto mt-2">{hits.map((h,i)=><button id={'hit-'+i} role="option" aria-selected={i===sel} key={h.key} onMouseMove={()=>setSel(i)} onClick={()=>go(h.path)} className="row w-full text-left"><small className="route">{h.path}</small><b>{h.title}</b> <small className="muted">{h.label}</small><span>{h.snippet}</span></button>)}</div>
    {!hits.length&&<p className="muted p-2">{q?'No match. Try a command name or a shorter word.':'Search by topic, command or flag.'}</p>}
  </dialog>;
}

function Home({open}:{open:()=>void}){
  const ss=commands.find(c=>c.id==='ss'); const [tok,setTok]=useState('ss');
  const tokens=ss?[['ss',ss.shortDesc],...['-t','-l','-n'].map(t=>[t,ss.flags.find(f=>f.flag===t)?.plainMeaning??''])]:[];
  return <>
    <header className="py-8"><h1>Deep concepts.<br/>Plain English.<br/>Real commands.</h1>
      <p className="mt-4 max-w-xl">Pick any node to trace an idea from what it means to the command that shows it.</p>
      <button className="btn primary trace magnet mt-4" onClick={open}><Icon n="search"/>Search the library</button></header>
    <PatchBay/>
    <p className="mt-4 flex flex-wrap gap-2"><a className="btn" href="#library">Browse all lessons</a><a className="btn" href="#glossary">Quick reference</a></p>
    <div className="mt-10"><Sec title="Learning path">{[...new Set(concepts.map(c=>c.category))].map((g,i)=><details key={g} className="stage" open={i===0}><summary><span>{i+1}</span>{g}</summary><Rows paths={concepts.filter(c=>c.category===g).map(c=>'concept/'+c.id)}/></details>)}</Sec>
    <Sec title="Decode a command"><p className="muted">Tap a part to see what it does.</p>
      <div className="flex flex-wrap gap-2 mt-3" role="group" aria-label="Parts of ss -t -l -n">{tokens.map(([t])=><button key={t} className="token" aria-pressed={tok===t} onClick={()=>setTok(t)}>{t}</button>)}</div>
      <p className="note mt-3 min-h-14" aria-live="polite"><span key={tok} className="pop">{tokens.find(([t])=>t===tok)?.[1]}</span></p></Sec></div>
  </>;
}

export default function App(){
  useFx();
  const [hash,setHash]=useState(location.hash.slice(1)); const [saved,setSaved]=useState(load); const [warn,setWarn]=useState('');
  const dlg=useRef<HTMLDialogElement>(null); const open=()=>{if(!dlg.current?.open)dlg.current?.showModal()};
  useEffect(()=>{
    const h=()=>{setHash(location.hash.slice(1));scrollTo(0,0)};
    const k=(e:KeyboardEvent)=>{if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();open()}};
    addEventListener('hashchange',h); addEventListener('keydown',k);
    return ()=>{removeEventListener('hashchange',h);removeEventListener('keydown',k)};
  },[]);
  const [type,id]=hash.split('/');
  const concept=type==='concept'?concepts.find(c=>c.id===id):undefined;
  const cmd=type==='command'?commands.find(c=>c.id===id):undefined;
  const isSaved=saved.includes(hash);
  const toggle=()=>{const next=isSaved?saved.filter(s=>s!==hash):[...saved,hash];setSaved(next);
    try{localStorage.setItem('nb-saved',JSON.stringify(next))}catch{setWarn('Saving is unavailable; this list lasts until you close the page.')}};
  return <div className="shell">
    <nav className="flex flex-wrap items-center justify-between gap-2 pb-4">
      <a href="#" className="brand text-xl"><span className="bits" aria-hidden="true"><i/><i/><i/></span>NueBitz</a>
      <div className="flex gap-2"><button className="btn trace searchbtn" onClick={open} aria-keyshortcuts="Control+K Meta+K"><Icon n="search"/>Search<kbd aria-hidden="true">Ctrl K</kbd></button><a className="btn" href="#lab" aria-current={type==='lab'?'page':undefined}>Lab</a><a className="btn" href="#saved" aria-current={type==='saved'?'page':undefined}><Icon n="mark"/>Saved <span key={saved.length} className="pop">{saved.length}</span></a></div>
    </nav>
    <Palette dlg={dlg}/>
    <main key={hash} className={'page '+(cmd?'is-cmd':'')}>
      {(concept||cmd)&&<header className="py-8">
        <p className="route"><a href="#">home</a> / {type} / <b>{id}</b></p>
        <h1 className={cmd?'mono':''}>{concept?.title??cmd?.name}</h1>
        <p className="text-xl mt-3 max-w-xl">{concept?.summary??cmd?.shortDesc}</p>
        <button className="btn trace save mt-4 min-w-60" aria-pressed={isSaved} onClick={toggle}><Icon n="mark"/>{isSaved?'Saved to study list':'Save to study list'}</button>
        {concept&&<div className="flex flex-wrap gap-1 mt-4" role="group" aria-label="Jump to stage">{[['Learn','Picture it'],['Understand','How it works'],['Try','Next, try it in Linux']].map(([l,t],i)=><button className="btn quiet" key={l} onClick={()=>Array.from(document.querySelectorAll('.sec h2')).find(h=>h.textContent===t)?.scrollIntoView()}>{i+1} · {l}</button>)}</div>}
        {warn&&<p role="status" className="note mt-2">{warn}</p>}</header>}
      {concept&&<>
        <Sec title="Picture it"><p>{concept.analogy}</p><p className="note mt-4 muted">Where this breaks down: {concept.analogyLimits}</p></Sec>
        {models[concept.id]&&<Sec title="Try the model">{(()=>{const M=models[concept.id];return <M/>})()}</Sec>}
        <Sec title="How it works"><List items={concept.deepDive}/></Sec>
        <Sec title="Why it matters for security"><p>{concept.securityRelevance}</p></Sec>
        <Sec title="Common misconceptions"><List items={concept.mistakes}/></Sec>
        <Sec title="Next, try it in Linux"><Rows paths={concept.relatedCommandIds.map(i=>'command/'+i)}/></Sec>
        {concept.relatedConceptIds.length>0&&<Sec title="Related concepts"><Rows paths={concept.relatedConceptIds.map(i=>'concept/'+i)}/></Sec>}
        <Refs refs={concept.references}/></>}
      {cmd&&<>
        <Sec title="When to use it"><p>{cmd.whenToUse}</p><pre>{cmd.syntax}</pre></Sec>
        <Builder cmd={cmd}/>
        {cmd.examples.map(e=><Sec key={e.title} title="Worked example"><p>{e.title}</p><pre className="cmd">{e.command}</pre><TryLab cmd={e.command}/><p className="muted mt-3">Sample output</p><pre>{e.output}</pre><List items={e.breakdown}/></Sec>)}
        <Sec title="Common mistakes"><div className="note"><List items={cmd.gotchas}/></div></Sec>
        <Sec title="Related concepts"><Rows paths={cmd.relatedConceptIds.map(i=>'concept/'+i)}/></Sec>
        <Refs refs={cmd.references}/></>}
      {type==='saved'&&<><header className="py-8"><h1>Your study list</h1></header>{saved.length?<Rows paths={saved}/>:<p className="note">Nothing saved yet. <a className="link" href="#concept/ports-sockets">Open ports and sockets</a> and save it for later.</p>}</>}
      {type==='lab'&&<Suspense fallback={<p className="py-8">Loading the lab…</p>}><Lab initial={decodeURIComponent(id??'')}/></Suspense>}
      {type==='library'&&<><header className="py-8"><h1>Library</h1><p className="muted">Concepts are in suggested reading order within each category.</p></header>
        {[...new Set(concepts.map(c=>c.category))].map(g=><Sec key={g} title={g}><Rows paths={concepts.filter(c=>c.category===g).map(c=>'concept/'+c.id)}/></Sec>)}
        <Sec title="Commands"><Rows paths={commands.map(c=>'command/'+c.id)}/></Sec></>}
      {type==='glossary'&&<><header className="py-8"><h1>Quick reference</h1></header>{tables.map(t=><Sec key={t.id} title={t.title}>{t.kind==='comparison'?<div className="compare">{t.rows.map(r=><div key={r[0]}><h3>{r[0]}</h3>{r.slice(1).map((v,i)=><p key={i}><b>{t.columns[i+1]}</b>{v}</p>)}</div>)}</div>:<div className="overflow-x-auto"><table className="w-full text-left"><thead><tr>{t.columns.map(c=><th key={c} className="pr-4">{c}</th>)}</tr></thead><tbody>{t.rows.map(r=><tr key={r[0]} className="border-t border-slate-600">{r.map((v,i)=><td key={i} className="pr-4 py-1">{v}</td>)}</tr>)}</tbody></table></div>}<Rows paths={t.links}/></Sec>)}</>}
      {!concept&&!cmd&&!['saved','library','glossary','lab'].includes(type)&&<Home open={open}/>}
    </main>
  </div>;
}
