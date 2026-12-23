import { readFileSync } from 'node:fs';
import { V86 } from 'v86';
import { commands } from '../src/data/commands';
import { bootDebian, debianOptions, oneLine } from '../src/labinfo';
const file=(f:string)=>({buffer:new Uint8Array(readFileSync('public/lab/'+f)).buffer});
const vm=new V86({wasm_path:'node_modules/v86/build/v86.wasm',bios:file('seabios.bin'),vga_bios:file('vgabios.bin'),autostart:true,...debianOptions('public/lab/debian/')});
let out='';
await new Promise<void>((ok,no)=>{setTimeout(()=>no(new Error('boot timeout')),900000);bootDebian(vm,ok,s=>out=s)});
const run=async(c:string)=>{out='';vm.serial0_send(c+'\necho "<<$?>>"\n');for(let i=0;i<600&&!/<<\d+>>/.test(out);i++)await new Promise(r=>setTimeout(r,200));return out};
const extra:[string,RegExp][]=[['ss -tln',/127\.0\.0\.1:8000/],['curl -I http://127.0.0.1:8000/',/200 OK/],['nc -zv 127.0.0.1 8000',/succeeded/],['man -w ls',/ls\.1/],['dig @127.0.0.1 lab.test +short',/127\.0\.0\.1/],
  ['systemctl is-active practice-web',/^active/m],['journalctl -u practice-web -n 5 --no-pager',/practice-web|python/],['(sleep 5; curl -s 127.0.0.1:8000) & sudo tcpdump -i lo -nn -c 1',/IP 127/],['nmap -p 8000 127.0.0.1',/8000\/tcp +open/]];
const lib=commands.flatMap(c=>[...c.examples.map(e=>e.command),...c.flags.map(f=>f.exampleSnippet)]).map(oneLine);
const skip=lib.filter(c=>/URL|1234|\bdir\b/.test(c)); let pass=0; const fail:string[]=[];
for(const [c,want] of [...lib.filter(c=>!skip.includes(c)).map(c=>[c.startsWith('ping')&&!c.includes('-c ')?c+' -c 1':c,null] as const),...extra]){
  const r=await run(c); const ok=/<<0>>/.test(r)&&(!want||want.test(r)); ok?pass++:fail.push(c);
}
const links=await run('ip -o link');
console.log(`## Debian lab test\n- passed ${pass}\n- failed ${fail.length}: ${fail.join(' | ')}\n- skipped (placeholders) ${skip.length}: ${skip.join(' | ')}\n- network interfaces:\n\n\`\`\`\n${links}\n\`\`\``);
process.exit(/^\d+: (?!lo)/m.test(links)?1:0);
