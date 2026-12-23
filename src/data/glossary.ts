export interface Table { id:string; title:string; kind?:string; columns:string[]; rows:string[][]; links:string[] }
export const tables:Table[]=[
{id:'ports',title:'Common ports',columns:['Port','Use'],rows:[['22/tcp','SSH'],['25/tcp','SMTP mail transfer'],['53/udp, tcp','DNS'],['80/tcp','HTTP'],['123/udp','NTP time'],['443/tcp, udp','HTTPS (UDP for HTTP/3)']],links:['concept/ports-sockets','command/ss']},
{id:'tcp-vs-udp',title:'TCP compared with UDP',columns:['Question','TCP','UDP'],rows:[['Connection setup','Handshake','None'],['Delivery','Retransmits lost data','No guarantee'],['Order','Preserved','Not guaranteed'],['Unit','Byte stream','Datagrams']],links:['concept/tcp-udp']},
{id:'permissions',title:'Permission values',columns:['Value','Meaning'],rows:[['4','read'],['2','write'],['1','execute or enter directory'],['640','owner rw, group r'],['755','owner rwx, others rx']],links:['concept/permissions','command/chmod']},
{id:'signals',title:'Common signals (x86 and ARM numbers)',columns:['Signal','Number','Effect'],rows:[['SIGHUP','1','Hangup; often reload'],['SIGINT','2','Interrupt (Ctrl+C)'],['SIGKILL','9','Cannot be caught'],['SIGTERM','15','Polite termination']],links:['concept/processes','command/kill']},
];
