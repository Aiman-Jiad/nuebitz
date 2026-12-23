import { limitation, oneLine } from './labinfo';
export const TryLab=({cmd}:{cmd:string})=>{const c=oneLine(cmd), why=limitation(c);
  return <p className="my-2"><a className="btn" href={'#lab/'+encodeURIComponent(c)}>Open in Linux Lab</a>{why&&<span className="muted block mt-1">BusyBox lab: {why}</span>}</p>};
