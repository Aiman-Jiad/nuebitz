export const samples=['pwd','ls -l','cat notes.txt','grep -in error app.log','chmod -v 640 notes.txt','ps','netstat -tln'];
export const missing:Record<string,string>={ss:'netstat is a different tool with different output.',curl:'wget is a different tool, and the lab has no network.',nc:'',sudo:'You are a normal user and cannot become root.',man:'Use the lesson page instead.',dig:'',systemctl:'This image has no systemd.',journalctl:'This image has no systemd.',tcpdump:'',nmap:''};
export const blocked=(cmd:string)=>{const n=cmd.trim().split(/\s+/)[0];return n in missing?`${n} is not in this lab. ${missing[n]}`:''};
export const risky=/(^|[;&|(]\s*|xargs\s+)(rm|rmdir|mv|cp|dd|chmod|chown|kill|killall|truncate|tee|reboot|poweroff|halt)\b|>|\bsed\s+-i|\s-(delete|exec)\b/;
export const oneLine=(c:string)=>c.split('\n').reduce((a,b)=>a?a+(a.endsWith('&')?' ':'; ')+b:b,'');
export const clean=(s:string)=>{let t=s.replace(/\x1b\[[0-9;?]*[A-Za-z]|\r|[\x00-\x07\x0b-\x1a\x1c-\x1f]/g,'');while(/[^\n]\x08/.test(t))t=t.replace(/[^\n]\x08/,'');return t.replace(/\x08/g,'')};
const setup="ifconfig lo up; mkdir -p /home; adduser -D -h /home/learner learner; cd /home/learner; printf 'buy cable\\ntest router\\n' > notes.txt; printf 'INFO service started\\nINFO listening on 127.0.0.1:8000\\nERROR database timeout\\n' > app.log; chown learner notes.txt app.log; passwd -l root >/dev/null; exec su - learner";
/** Logs in, creates the unprivileged practice user, then forwards terminal output. */
export function boot(vm:{serial0_send(s:string):void;add_listener(e:'serial0-output-byte',f:(b:number)=>void):void},ready:()=>void,output:(s:string)=>void){
  let buf='',stage=0;
  const next=(line:string)=>{stage++;buf='';vm.serial0_send(line+'\n')};
  vm.add_listener('serial0-output-byte',b=>{buf=(buf+String.fromCharCode(b)).slice(-20000);
    if(stage===0&&buf.endsWith('login: '))next('root');
    else if(stage===1&&buf.endsWith('% '))next(setup);
    else if(stage===2&&buf.endsWith('% '))next("stty columns 500; PS1='\\w $ '; export PATH=$PATH:/sbin:/usr/sbin; echo READY$((1+1))");
    else if(stage===3&&buf.includes('READY2')&&buf.endsWith('$ ')){stage=4;buf='~ $ ';ready();output(buf)}
    else if(stage===4)output(clean(buf));
  });
  return {clear(){buf='';output('')}};
}
/** Options found missing by scripts/test-lab.ts. */
const unsupported=[/^cat\b.*\s-[nAb]/,/^ps\b.*\s-\w*H/,/^ip\b.*\s-(br|c)\b/,/^ping\b.*\s-n\b/];
export const limitation=(c:string)=>blocked(c)||(unsupported.some(r=>r.test(c.trim()))?'This lab’s BusyBox does not support that option; running it shows the real error.':'');

export const debianOptions=(url:string)=>({memory_size:512<<20,bzimage_initrd_from_filesystem:true,net_device:{type:'none' as const},
  cmdline:'rw init=/bin/systemd root=host9p console=ttyS0 spectre_v2=off pti=off',filesystem:{basefs:{url:url+'fs.json'},baseurl:url+'flat/'}});
export function bootDebian(vm:Parameters<typeof boot>[0],ready:()=>void,output:(s:string)=>void){
  let buf='',stage=0;
  vm.add_listener('serial0-output-byte',b=>{buf=(buf+String.fromCharCode(b)).slice(-20000);
    if(stage===0&&clean(buf).endsWith('$ ')){stage=1;buf='';vm.serial0_send("export TERM=dumb PAGER=cat SYSTEMD_PAGER=cat MANPAGER=cat; stty columns 500; PS1='\\w $ '; echo READY$((1+1))\n")}
    else if(stage===1&&buf.includes('READY2')&&clean(buf).endsWith('$ ')){stage=2;buf='~ $ ';ready();output(buf)}
    else if(stage===2)output(clean(buf));
  });
  return {clear(){buf='';output('')}};
}
