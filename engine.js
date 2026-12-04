'use strict';
const Loom = (() => {
  const W=10, N=W*W, LIMIT=240, MAX=384, TILES='./\\+o';
  const west=[0,1,0,-1], south=[-1,0,1,0];
  const exact=(o,k)=>o!==null&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).length===k.length&&k.every(x=>Object.hasOwn(o,x));
  function canonical(raw){
    if(!exact(raw,['format','seed','tick','edits'])|| raw.format!=='fault-loom/1'||
      !Number.isInteger(raw.seed)||raw.seed<0||raw.seed>0xffffffff||
      !Number.isInteger(raw.tick)||raw.tick<0||raw.tick>LIMIT||
      !Array.isArray(raw.edits)||raw.edits.length>MAX) throw Error('Invalid Fault Loom capsule.');
    let last=-1;
    const edits=raw.edits.map(e=>{
      if(!Array.isArray(e)||e.length!==3||!Number.isInteger(e[0])||e[0]<last||e[0]>=LIMIT||e[0]<0||
          !Number.isInteger(e[1])||e[1]<0||e[1]>=N||typeof e[2]!=='string'||e[2].length!==1||!TILES.includes(e[2]))
        throw Error('Invalid edit journal.');
      last=e[0]; return [e[0],e[1],e[2]];
    });
    return {format:'fault-loom/1',seed:raw.seed,tick:raw.tick,edits};
  }
  function grid(seed){
    let s=seed>>>0;
    const rand=()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s>>>24};
    const g=Array.from({length:N},()=>{const v=rand();return v<28?'/':v<54?'\\':v<69?'+':v<86?'o':'.'});
    for(let x=0;x<5;x++)g[4*W+x]='.';
    g[4*W+5]='/';g[2*W+5]='o';g[1*W+5]='\\';g[1*W+2]='+';
    return g;
  }
  function replay(raw,branch=true){
    const c=canonical(raw), g=grid(c.seed), ink=new Int16Array(N);
    const trail=[]; let p=4*W, dir=1, phase=1, j=0;
    const events=branch?c.edits:[];
    for(let tick=0;tick<=c.tick;tick++){
      while(j<events.length&&events[j][0]===tick){g[events[j][1]]=events[j][2];j++}
      if(tick===c.tick)break;
      const tile=g[p];
      if(tile==='/')dir=[1,0,3,2][dir];
      if(tile==='\\')dir=[3,2,1,0][dir];
      if(tile==='+')dir=(dir+1)%4;
      if(tile==='o')phase=-phase;
      ink[p]+=phase;trail.push(p);
      const x=(p%W+west[dir]+W)%W, y=(Math.floor(p/W)+south[dir]+W)%W;
      p=y*W+x;
    }
    return {grid:g,ink:Array.from(ink),trail,p,dir,phase};
  }
  function compare(a,b){
    let changed=0,first=null,ink=0;
    a.trail.forEach((p,i)=>{if(p!==b.trail[i]){changed++;if(first===null)first=i+1}});
    a.ink.forEach((n,i)=>{if(n!==b.ink[i])ink++});
    return {changed,first,ink};
  }
  function fingerprint(c){
    let h=0x811c9dc5; for(const ch of JSON.stringify(canonical(c)))h=Math.imul(h^ch.charCodeAt(0),0x01000193)>>>0;
    return h.toString(16).padStart(8,'0');
  }
  return {W,N,LIMIT,MAX,TILES,canonical,grid,replay,compare,fingerprint};
})();
if(typeof module==='object')module.exports=Loom;
