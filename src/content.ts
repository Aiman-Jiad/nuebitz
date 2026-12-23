import { createClient } from '@supabase/supabase-js';
import type { Concept, Command } from './data/types';
import type { Table } from './data/glossary';
export const concepts:Concept[]=[], commands:Command[]=[], tables:Table[]=[];
const url=import.meta.env.VITE_SUPABASE_URL, key=import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
export const configured=Boolean(url&&key);
const one=(v:any)=>Array.isArray(v)?v[0]:v;
const byPos=(a:any,b:any)=>a.position-b.position;
export async function load(){
  const db=createClient(url,key,{auth:{persistSession:false}});
  const [e,t]=await Promise.all([
    db.from('entries').select('*,categories(name),concepts(*),commands(*,flags(*),examples(*)),refs(*),links!links_from(to_id,position)').order('position').order('id'),
    db.from('quick_tables').select('*,table_links(entry_id,position)').order('position')]);
  if(e.error||t.error)throw new Error((e.error??t.error)!.message);
  concepts.length=commands.length=tables.length=0;
  for(const r of e.data as any[]){
    const to=(kind:string)=>r.links.sort(byPos).filter((l:any)=>l.to_id.startsWith(kind+'/')).map((l:any)=>l.to_id.split('/')[1]);
    const base={id:r.slug,category:r.categories.name,references:r.refs.sort(byPos),relatedConceptIds:to('concept')};
    const c=one(r.concepts), m=one(r.commands);
    if(r.kind==='concept'&&c)concepts.push({...base,title:r.title,summary:r.summary,tags:r.tags,analogy:c.analogy,analogyLimits:c.analogy_limits,deepDive:c.deep_dive,securityRelevance:c.security_relevance,mistakes:c.mistakes,relatedCommandIds:to('command')});
    if(r.kind==='command'&&m)commands.push({...base,name:r.title,shortDesc:r.summary,whenToUse:m.when_to_use,syntax:m.syntax,builderArgs:m.builder_args,gotchas:m.gotchas,
      flags:m.flags.sort(byPos).map((f:any)=>({flag:f.flag,longFlag:f.long_flag,type:f.type,plainMeaning:f.plain_meaning,exampleSnippet:f.example_snippet,conflicts:f.conflicts})),
      examples:m.examples.sort(byPos)});
  }
  for(const q of t.data as any[])tables.push({id:q.id,kind:q.kind,title:q.title,columns:q.columns,rows:q.rows,links:q.table_links.sort(byPos).map((l:any)=>l.entry_id)});
}
