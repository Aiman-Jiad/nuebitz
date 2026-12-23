import { concepts } from './content';
import { commands } from './content';
import { tables } from './content';
export interface Hit { key:string; path:string; label:string; title:string; snippet:string; score:number }
const near=(a:string,b:string)=>{ // at most one edit
  if(Math.abs(a.length-b.length)>1)return false; let i=0; while(i<a.length&&a[i]===b[i])i++;
  return a.slice(i+1)===b.slice(i+1)||a.slice(i+1)===b.slice(i)||a.slice(i)===b.slice(i+1); };
const build=()=>[...tables.map(t=>({key:'glossary',label:'Quick reference',title:t.title,snippet:t.rows.slice(0,3).map(r=>r.join(' ')).join('; '),text:[t.title,...t.rows.flat()].join(' ')})),...concepts.map(c=>({key:'concept/'+c.id,label:c.category+' concept',title:c.title,snippet:c.summary,text:[c.title,c.summary,c.category,...c.tags,...c.deepDive,...c.mistakes].join(' ')})),
 ...commands.map(c=>({key:'command/'+c.id,label:c.category+' command',title:c.name,snippet:c.shortDesc,text:[c.name,c.shortDesc,c.whenToUse,c.category,...c.flags.map(x=>(x.longFlag??'')+' '+x.plainMeaning)].join(' ')}))];
export function search(q:string):Hit[]{
  const raw=q.trim().split(/\s+/).filter(Boolean); if(!raw.length)return [];
  const flags=raw.filter(t=>t.startsWith('-')), words=raw.filter(t=>!t.startsWith('-')).map(t=>t.toLowerCase());
  if(flags.length) return commands.filter(c=>words.every(w=>(c.name+' '+c.shortDesc).toLowerCase().includes(w))).flatMap(c=>{
    // expand grouped short flags such as -tln
    const want=flags.flatMap(t=>t.startsWith('--')||t.length===2||c.flags.some(x=>x.flag===t)?[t]:[...t.slice(1)].map(x=>'-'+x));
    return c.flags.filter(x=>want.includes(x.flag)||want.includes(x.longFlag??'')).map(x=>({key:c.id+x.flag,path:'command/'+c.id,label:'Flag in '+c.name,title:c.name+' '+x.flag,snippet:x.plainMeaning,score:1}));
  });
  return build().flatMap(it=>{
    const all=it.text.toLowerCase().split(/[^a-z0-9]+/), title=it.title.toLowerCase();
    let score=title===words.join(' ')?100:0;
    for(const w of words){ const s=title.split(' ').includes(w)?20:all.includes(w)?10:all.some(x=>x.startsWith(w))?6:w.length>3&&all.some(x=>near(w,x))?3:0; if(!s)return []; score+=s; }
    return [{...it,path:it.key,key:it.key+it.title,score}];
  }).sort((a,b)=>b.score-a.score||+(a.path==='glossary')-+(b.path==='glossary'));
}
