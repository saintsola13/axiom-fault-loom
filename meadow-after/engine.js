'use strict';
const Meadow=(()=>{
 const W=56,H=38,N=W*H,DAYS=38,SEED=31917;
 function hash(a,b,c){let h=(Math.imul(a^0x9e3779b9,0x85ebca6b)^Math.imul(b+1,0xc2b2ae35)^Math.imul(c+7,0x27d4eb2d))>>>0;h=Math.imul(h^(h>>>15),0x85ebca6b);return (h^(h>>>16))>>>0}
 const unit=(a,b,c)=>hash(a,b,c)/4294967296;
 const xy=i=>[i%W,Math.floor(i/W)];
 function soil(seed,i){const [x,y]=xy(i);return .52+.17*Math.sin(x*.17+y*.11)+.13*Math.cos(y*.31-x*.08)+.15*unit(seed,i,6)}
 function bed(seed){const a=new Uint8Array(N),age=new Uint8Array(N);for(let i=0;i<N;i++){const [x,y]=xy(i),q=(x-27)**2/296+(y-18)**2/105;if(q>1&&unit(seed,i,1)<.15){a[i]=1+hash(seed,i,4)%3;age[i]=1+hash(seed,i,5)%5}}return {a,age}}
 function tick(seed,prev,day,wet,neighbors){
  const a=new Uint8Array(N),age=new Uint8Array(N),score=new Float32Array(N);
  for(let i=0;i<N;i++)if(prev.a[i]){const k=prev.a[i],g=prev.age[i];if(g<6||g<(k===4?16:14)&&unit(seed,i,day+301)>.12){a[i]=k;age[i]=g+1}}
  for(let i=0;i<N;i++)if(prev.a[i]&&prev.age[i]>=2){const k=prev.a[i];for(let d=0;d<6;d++){
   const j=neighbors[i][d];if(j<0||a[j]&&age[j]>0)continue;
   const chance=(d<2?.78:d<4?.59:.43)*wet[j]*(k===4?1.19:1);
   const draw=unit(seed,i*7+d,day+2201);
   if(draw<chance&&chance-draw>score[j]){score[j]=chance-draw;a[j]=k;age[j]=0}
  }}
  for(let i=0;i<N;i++)if(a[i]&&age[i]===0)age[i]=1;
  return {a,age};
 }
 function run(seed,plant=null){
  if(!Number.isInteger(seed)||seed<0||seed>0xffffffff||plant!==null&&(!Number.isInteger(plant)||plant<0||plant>=N))throw Error('Invalid meadow.');
  const offsets=[[1,0],[1,1],[0,1],[0,-1],[-1,0],[-1,-1]];
  const wet=Array.from({length:N},(_,i)=>soil(seed,i));
  const neighbors=Array.from({length:N},(_,i)=>{let[x,y]=xy(i);return offsets.map(([dx,dy])=>x+dx<0||x+dx>=W||y+dy<0||y+dy>=H?-1:(y+dy)*W+x+dx)});
  const base=bed(seed);if(plant!==null){base.a[plant]=4;base.age[plant]=1}
  const frames=[base];for(let d=1;d<=DAYS;d++)frames.push(tick(seed,frames[d-1],d,wet,neighbors));return frames;
 }
 function compare(a,b){let gold=0,changed=0;for(let i=0;i<N;i++){if(a.a[i]===4)gold++;if(a.a[i]!==b.a[i])changed++}return{gold,changed}}
 return {W,H,N,DAYS,SEED,hash,unit,soil,run,compare};
})();
if(typeof module==='object')module.exports=Meadow;
