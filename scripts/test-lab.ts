import { readFileSync } from 'node:fs';
import { V86 } from 'v86';
import { commands } from '../src/data/commands';
import { boot, blocked, oneLine } from '../src/labinfo';
const file=(f:string)=>({buffer:new Uint8Array(readFileSync('public/lab/'+f)).buffer});
const vm=new V86({wasm_path:'node_modules/v86/build/v86.wasm',memory_size:64<<20,bios:file('seabios.bin'),vga_bios:file('vgabios.bin'),cdrom:file('linux.iso'),autostart:true});
let out='';
await new Promise<void>((ok,no)=>{setTimeout(()=>no(new Error('boot timeout')),90000);boot(vm,ok,s=>out=s)});
const run=async(c:string)=>{const before=out.length;vm.serial0_send(c+'; echo DONE$((1+1))\n');for(let i=0;i<60&&!out.slice(before).includes('DONE2');i++)await new Promise(r=>setTimeout(r,100));return out.slice(before)};
console.log(await run('echo x | su root -c id; ifconfig -a | grep -c encap; ls -l; ping -c 1 127.0.0.1 | tail -2; chown root notes.txt'));
const all=commands.flatMap(c=>[...c.examples.map(e=>e.command),...c.flags.map(f=>f.exampleSnippet)]).map(oneLine).filter(c=>!blocked(c)&&!/URL|1234|dir\b/.test(c));
let pass=0;const fail:string[]=[];
for(const c of all){const r=await run(c.startsWith('ping')&&!c.includes('-c')?c+' -c 1':c);const bad=/invalid option|unrecognized|not found|Usage:|BusyBox v/.test(r)||!r.includes('DONE2');bad?fail.push(c):pass++;}
console.log('ran',all.length,'ok',pass,'failed',JSON.stringify(fail));
process.exit();
