import { concepts } from '../src/data/concepts';
import { commands } from '../src/data/commands';
import { tables } from '../src/data/glossary';
const errors:string[]=[];
const paths=[...concepts.map(c=>'concept/'+c.id),...commands.map(c=>'command/'+c.id)];
for(const p of paths) if(paths.indexOf(p)!==paths.lastIndexOf(p)) errors.push('duplicate '+p);
const need=(p:string,from:string)=>{if(!paths.includes(p))errors.push(`${from}: broken link ${p}`)};
for(const c of concepts){c.relatedConceptIds.forEach(i=>need('concept/'+i,c.id));c.relatedCommandIds.forEach(i=>need('command/'+i,c.id));}
for(const c of commands)c.relatedConceptIds.forEach(i=>need('concept/'+i,c.id));
for(const t of tables){t.links.forEach(p=>need(p,t.id));if(t.rows.some(r=>r.length!==t.columns.length))errors.push(t.id+': bad row');}
for(const e of [...concepts,...commands]){
  if(!e.references.length)errors.push(e.id+': no reference');
  for(const [k,v] of Object.entries(e)) if(v===''&&k!=='builderArgs')errors.push(`${e.id}: empty ${k}`);
}
console.log(`concepts ${concepts.length}, commands ${commands.length}, flags ${commands.flatMap(c=>c.flags).length}, examples ${commands.flatMap(c=>c.examples).length}, tables ${tables.length}`);
if(errors.length)throw new Error(errors.join('\n'));
console.log('content OK');
