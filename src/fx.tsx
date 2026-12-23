import { useEffect } from 'react';
const paths={search:'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zm5 12 4 4',copy:'M8 8h11v11H8zM5 15V5h10',check:'M4 12l5 5L20 6',mark:'M6 4h12v16l-6-4-6 4z',close:'M6 6l12 12M18 6 6 18',go:'M4 12h15m-6-6 6 6-6 6'};
export const Icon=({n}:{n:keyof typeof paths})=><svg className="ico" viewBox="0 0 24 24" aria-hidden="true"><path d={paths[n]}/></svg>;
// signal trace on activation; slight magnetic pull for fine pointers only
export function useFx(){
  useEffect(()=>{
    const fire=(e:MouseEvent)=>{const b=(e.target as Element).closest<HTMLElement>('.trace');if(!b)return;b.classList.remove('fire');void b.offsetWidth;b.classList.add('fire')};
    const ok=matchMedia('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)');
    const move=(e:PointerEvent)=>document.querySelectorAll<HTMLElement>('.magnet').forEach(el=>{
      const [px,py]=el.style.translate.split(' ').map(v=>parseFloat(v)||0); const r=el.getBoundingClientRect();
      const x=e.clientX-(r.left-px+r.width/2), y=e.clientY-(r.top-(py||0)+r.height/2);
      const near=ok.matches&&e.pointerType==='mouse'&&Math.abs(x)<r.width/2+32&&Math.abs(y)<r.height/2+32;
      el.style.translate=near?`${(x/(r.width/2+32))*4}px ${(y/(r.height/2+32))*3}px`:'';
    });
    document.addEventListener('click',fire); document.addEventListener('pointermove',move);
    return ()=>{document.removeEventListener('click',fire);document.removeEventListener('pointermove',move)};
  },[]);
}
