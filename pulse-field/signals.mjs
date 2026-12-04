/* Presentation policy only. No simulation writes, random draws, or browser I/O. */
import {SIZE} from './engine.mjs';
export const SIGNAL_RGB={pulse:'0,168,255',divergence:'255,0,168',charge:'255,230,0'};
export function planSignals({current:a,reference:b,tick},events,view='field'){
  const out=[];
  if(view==='base')return out;
  const spaced=i=>out.every(s=>Math.max(Math.abs(i%SIZE-s.i%SIZE),Math.abs((i/SIZE|0)-(s.i/SIZE|0)))>=3);
  const add=(i,kind,strength)=>out.push({i,kind,strength});
  if(view==='field'){
    // Trace is ordered. The last pulse at this generation gets the single blue marker.
    for(let j=events.length-1;j>=0;j--){
      const e=events[j];
      if(e.tick<tick)break;
      if(e.tick===tick&&a.phase[e.i]===1){add(e.i,'pulse',e.magnitude/12);break;}
    }
  }
  let differences=0;
  for(let i=0;i<a.phase.length&&differences<2;i++){
    if(a.phase[i]===1&&b.phase[i]!==1&&spaced(i)){
      add(i,'divergence',.62+.38*a.fuel[i]/12);differences++;
    }
  }
  if(view==='field'){
    // Show only one charged spark. Rank by fuel; ties break in row-major order.
    let high=-1;
    for(let i=0;i<a.phase.length;i++)
      if(a.phase[i]===1&&a.fuel[i]>=9&&spaced(i)&&(high<0||a.fuel[i]>a.fuel[high]))high=i;
    if(high>=0)add(high,'charge',a.fuel[high]/12);
  }
  return out;
}
