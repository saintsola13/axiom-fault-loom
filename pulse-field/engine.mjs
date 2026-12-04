/* Pulse Field. Pure deterministic model, no DOM, clock, or I/O. */
export const SIZE=24, CAP=640, MAX_EVENTS=512, MAG=9, FUEL_MAX=12;
const N=SIZE*SIZE, COLD=0, SPARK=1, FLARE=2, EMBER=3, REFRACT=4;
const adjacent=Array.from({length:N},(_,i)=>{
  const x=i%SIZE,y=(i/SIZE)|0, result=[];
  for(let dy=-1;dy<=1;dy++) for(let dx=-1;dx<=1;dx++)
    if((dx||dy)&&x+dx>=0&&x+dx<SIZE&&y+dy>=0&&y+dy<SIZE)
      result.push([(y+dy)*SIZE+x+dx,dx&&dy?1:2]);
  return result;
});
export function sample(seed,i,salt=0){
  let v=(seed ^ Math.imul(i+1,0x9e3779b1) ^ Math.imul(salt+1,0x85ebca77))>>>0;
  v=Math.imul(v^(v>>>16),0x7feb352d);
  v=Math.imul(v^(v>>>15),0x846ca68b);
  return (v^(v>>>16))>>>0;
}
export function terrain(seed=0x50554c53){
  const threshold=new Uint8Array(N), ceiling=new Uint8Array(N);
  for(let i=0;i<N;i++){
    const x=i%SIZE,y=(i/SIZE)|0;
    const grain=sample(seed,i)%4;
    // Mottled conductivity: intentional slow pockets, with no wrapped edges.
    threshold[i]=3+grain+(x>15&&y<9?2:0);
    ceiling[i]=8+sample(seed,i,1)%5;
  }
  return {seed,threshold,ceiling};
}
export function origin(t){
  const phase=new Uint8Array(N), fuel=t.ceiling.slice();
  for(const [x,y,p] of [[5,6,1],[5,7,2],[6,7,3],[16,15,1],[17,15,2],[17,16,3]])
    phase[y*SIZE+x]=p;
  return {phase,fuel};
}
export const copy=s=>({phase:s.phase.slice(),fuel:s.fuel.slice()});
export function inject(s,i,magnitude=MAG){
  const next=copy(s);
  next.phase[i]=SPARK;
  next.fuel[i]=Math.min(FUEL_MAX,Math.max(next.fuel[i],magnitude));
  return next;
}
export function advance(s,t){
  const phase=new Uint8Array(N),fuel=new Uint8Array(N);
  for(let i=0;i<N;i++){
    const p=s.phase[i], f=s.fuel[i];
    let pressure=0, crowd=0;
    for(const [j,w] of adjacent[i]){
      const q=s.phase[j];
      if(q===SPARK) pressure+=2*w;
      if(q===FLARE) pressure+=w;
      if(q===SPARK||q===FLARE) crowd++;
    }
    if(p===COLD){
      // Excitation sums locally; overcrowding raises the threshold.
      const penalty=2*Math.max(0,crowd-3);
      if(f>=4 && pressure>=t.threshold[i]+penalty){
        phase[i]=SPARK;fuel[i]=f-2;
      }else{phase[i]=COLD;fuel[i]=Math.min(t.ceiling[i],f+1);}
    }else if(p===SPARK){
      phase[i]=f>=3?FLARE:EMBER;fuel[i]=Math.max(0,f-3);
    }else if(p===FLARE){
      phase[i]=EMBER;fuel[i]=Math.max(0,f-2);
    }else if(p===EMBER){
      phase[i]=REFRACT;fuel[i]=Math.max(0,f-1);
    }else{phase[i]=COLD;fuel[i]=Math.min(t.ceiling[i],f+1);}
  }
  return {phase,fuel};
}
export function measure(a,b){
  let lit=0,base=0,delta=0,visible=0;
  for(let i=0;i<N;i++){
    const p=a.phase[i],q=b.phase[i];
    if(p>0&&p<4)lit++;
    if(q>0&&q<4)base++;
    if(p!==q||a.fuel[i]!==b.fuel[i])delta++;
    if((p===4?0:p)!==(q===4?0:q))visible++;
  }
  return {lit,base,delta,visible};
}
export class Experiment{
  constructor(seed=0x50554c53){this.terrain=terrain(seed);this.reset();}
  reset(){
    this.baseline=[origin(this.terrain)];
    this.branch=[copy(this.baseline[0])];
    this.events=[];this.tick=0;
  }
  seek(tick){
    if(!Number.isInteger(tick)||tick<0||tick>CAP)throw new RangeError('Invalid generation');
    while(this.baseline.length<=tick)this.baseline.push(advance(this.baseline.at(-1),this.terrain));
    while(this.branch.length<=tick)this.branch.push(advance(this.branch.at(-1),this.terrain));
    this.tick=tick;return this.state();
  }
  intervene(i,magnitude=MAG){
    if(!Number.isInteger(i)||i<0||i>=N||!Number.isInteger(magnitude)||magnitude<4||magnitude>12)
      throw new RangeError('Invalid intervention');
    const events=this.events.filter(e=>e.tick<=this.tick);
    if(events.length>=MAX_EVENTS)return false;
    this.events=events;
    this.branch.length=this.tick+1;
    this.branch[this.tick]=inject(this.branch[this.tick],i,magnitude);
    this.events.push({tick:this.tick,i,magnitude});
    return true;
  }
  state(){return {current:this.branch[this.tick],reference:this.baseline[this.tick],tick:this.tick};}
  trace(){return {version:1,seed:this.terrain.seed,at:this.tick,events:this.events.map(e=>({...e}))};}
  static replay(trace){
    if(trace?.version!==1||!Number.isInteger(trace.seed)||trace.seed<0||trace.seed>0xffffffff||
       !Array.isArray(trace.events)||trace.events.length>MAX_EVENTS)
      throw new RangeError('Invalid trace');
    const ex=new Experiment(trace.seed);
    for(const e of trace.events){
      if(e.tick<ex.tick)throw new RangeError('Unordered trace');
      ex.seek(e.tick);ex.intervene(e.i,e.magnitude);
    }
    ex.seek(trace.at);return ex;
  }
}
