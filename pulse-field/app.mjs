import {Experiment,SIZE,CAP,MAX_EVENTS,measure,sample} from './engine.mjs';
import {SIGNAL_RGB,planSignals} from './signals.mjs';
const $=id=>document.getElementById(id), field=$('field'), cinema=$('cinema');
const motion=matchMedia('(prefers-reduced-motion: reduce)');
let manuallyReduced=false;
const reduce=()=>motion.matches||manuallyReduced;
const snapshot=JSON.parse($('snapshot').textContent);
const bundledScript=document.currentScript.textContent;
let run=snapshot?Experiment.replay(snapshot):new Experiment();
let running=false, view='field', focus=SIZE*12+12, keyboard=false;
let ever=run.events.length>0, frontier=Math.max(run.tick,run.events.at(-1)?.tick||0);
let last=0, frame=0, introQueued=false, arrive=1, skipped=false;
let signalFrame=0, shownSignals=[], signalKey='', signalSince=0;
const chapters=[...document.querySelectorAll('.chapter')];
const shots=(()=>{
  const demo=new Experiment(), result=[];
  for(const t of [0,4,10,17,26]){if(t===10){demo.seek(4);demo.intervene(300);}
    result.push(demo.seek(t));}
  return result;
})();
const clamp=(x,min=0,max=1)=>Math.max(min,Math.min(max,x));
const pad=x=>String(x).padStart(3,'0');
function surface(canvas){
  const r=canvas.getBoundingClientRect(), dpr=Math.min(2,window.devicePixelRatio||1);
  const w=Math.max(1,Math.round(r.width*dpr)),h=Math.max(1,Math.round(r.height*dpr));
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
  const ctx=canvas.getContext('2d');ctx.setTransform(dpr,0,0,dpr,0,0);
  return [ctx,r.width,r.height];
}
function block(ctx,x,y,s,ink,glow=0){
  ctx.shadowColor=glow?'#fff8':'transparent';ctx.shadowBlur=glow;
  ctx.fillStyle=ink;ctx.fillRect(x,y,s,s);ctx.shadowBlur=0;
}
function drawField(){
  const [ctx,w,h]=surface(field), cell=w/SIZE;
  ctx.fillStyle='#000';ctx.fillRect(0,0,w,h);
  const {current:a,reference:b}=run.state(), s=view==='base'?b:a;
  const colors=['#171719','#fafaf5','#bdbdbd','#626266','#262629'];
  const gap=Math.max(1.5,cell*.16), side=cell-gap;
  for(let i=0;i<SIZE*SIZE;i++){
    const x=(i%SIZE)*cell+gap/2,y=Math.floor(i/SIZE)*cell+gap/2;
    const p=s.phase[i], delta=a.phase[i]!==b.phase[i]||a.fuel[i]!==b.fuel[i];
    if(view==='diff'){
      block(ctx,x,y,side,delta?'#28282b':'#131315');
      if(delta){
        const glow=[0,4,3,2,0], diff=glow[a.phase[i]]-glow[b.phase[i]];
        if(diff>0)block(ctx,x,y,side,colors[a.phase[i]],p===1?5:0);
        else{
          ctx.strokeStyle=diff<0?'#f5f5f2':'#777';
          ctx.setLineDash(diff<0?[Math.max(2,side/4),2]:[1,2]);
          ctx.strokeRect(x+.5,y+.5,side-1,side-1);ctx.setLineDash([]);
        }
      }
    }else if(arrive===1||!reduce()&&p>0){
      const q=1-arrive, ox=((sample(919,i)%91)-45)*cell*.05*q;
      const oy=(((sample(919,i)>>>9)%93)-46)*cell*.05*q;
      ctx.globalAlpha=p>0?Math.max(.4,arrive):1;
      block(ctx,x+ox,y+oy,side*(1-q*.34),colors[p],p===1&&!reduce()?Math.min(8,side/2):0);
      ctx.globalAlpha=1;
    }
    if(keyboard&&focus===i){ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.strokeRect(x-1,y-1,side+2,side+2);ctx.lineWidth=1;}
  }
  updateSignals();
}
function updateSignals(){
  const next=arrive===1?planSignals(run.state(),run.events,view):[];
  const key=JSON.stringify(next);
  if(key!==signalKey){signalKey=key;shownSignals=next;signalSince=performance.now();}
  cancelAnimationFrame(signalFrame);
  paintSignals(performance.now());
}
function paintSignals(now){
  const [ctx,w,h]=surface($('signals')), cell=w/SIZE;
  ctx.clearRect(0,0,w,h);
  const age=Math.max(0,now-signalSince), still=reduce(), fade=still?1:clamp(age/130);
  const gap=Math.max(1.5,cell*.16), side=cell-gap;
  for(const {i,kind,strength} of shownSignals){
    const x=i%SIZE*cell+gap/2,y=(i/SIZE|0)*cell+gap/2;
    const opacity=(.57+.43*fade)*(.54+.39*strength);
    const rgb=SIGNAL_RGB[kind];
    ctx.shadowColor='rgba('+rgb+',.40)';
    ctx.shadowBlur=still?0:Math.min(6,side*.34)*fade;
    ctx.fillStyle='rgba('+rgb+','+opacity+')';ctx.fillRect(x,y,side,side);
    ctx.shadowBlur=0;
    ctx.fillStyle='#fff';
    ctx.globalAlpha=.86;
    const q=Math.max(1,Math.round(side*.12)), mid=side*.5;
    if(kind==='pulse')ctx.fillRect(x+mid-q/2,y+mid-q/2,q,q);
    else if(kind==='charge')ctx.fillRect(x+mid-q,y+mid-q/2,2*q,q);
    else{
      ctx.fillRect(x+q,y+q,2*q,q);
      ctx.fillRect(x+side-3*q,y+side-2*q,2*q,q);
    }
    ctx.globalAlpha=1;
  }
  if(shownSignals.length&&!still&&fade<1)signalFrame=requestAnimationFrame(paintSignals);
}
function drawCinema(){
  const [ctx,w,h]=surface(cinema);
  const center=h*.52;
  let n=0, best=Infinity;
  const offsets=chapters.map((c,i)=>{
    const b=c.getBoundingClientRect(), y=b.top+b.height/2, d=Math.abs(y-center);
    if(d<best){n=i;best=d;}
    c.style.setProperty('--fade',reduce()?1:1-clamp((-b.bottom+h*.55)/(h*.3))*.92);
    return (center-y)/h;
  });
  $('shot').textContent='0'+(n+1);
  const enter=reduce()||skipped||ever?1:clamp((h-field.getBoundingClientRect().top)/(h*.53));
  if(enter!==arrive){arrive=enter;drawField();}
  if(chapters.at(-1).getBoundingClientRect().bottom < 0)return;
  const spread=reduce()?0:clamp((offsets[4]+.16)/.58);
  const mobile=w<641, midX=n===4?w/2:(mobile?w*.56:w*.74), midY=n===4?h*.34:(mobile?h*.32:h*.50);
  const side=Math.min(w*(mobile?.76:.43),h*(mobile?.43:.72));
  ctx.clearRect(0,0,w,h);
  const c=side/SIZE, scale=1-spread*.72;
  const shot=shots[n], different=n===2, second=n===4;
  const t=reduce()?0:offsets[n];
  const grid=ctx.createRadialGradient(midX,midY,0,midX,midY,side*.66);
  grid.addColorStop(0,'#202022');grid.addColorStop(1,'#00000000');
  ctx.fillStyle=grid;ctx.fillRect(0,0,w,h);
  const s=second?shots[0].current:shot.current;
  // Editorial accent cues (not live), fixed to existing montage markers/sparks.
  const introAccents=n===0?new Map([[173,'pulse']]):n===2?
    new Map(planSignals(shot,[],'field').map(({i,kind})=>[i,kind])):
    n===3?new Map(planSignals(shot,[],'field').filter(s=>s.kind==='charge').map(({i,kind})=>[i,kind])):new Map();
  const accentFade=reduce()?1:clamp(1-Math.abs(t)*1.8);
  for(let i=0;i<SIZE*SIZE;i++){
    const p=s.phase[i], fuel=sample(919,i);
    if(!p&&fuel%19>2&&!second)continue;
    const ix=(i%SIZE-11.5)*c, iy=(Math.floor(i/SIZE)-11.5)*c;
    const dx=((fuel%91)-45)*c*.9, dy=(((fuel>>>9)%93)-46)*c*.8;
    const x=midX+ix*(second?1+(1-spread)*.55:1)+(second?dx*(1-spread):iy*t*.12);
    const y=midY+iy+(second?dy*(1-spread):ix*t*.22);
    const marker=n===0&&[151,173,174,176,294,295,318,342,376,401].includes(i);
    const contrast=different&&s.phase[i]!==shot.reference.phase[i];
    const alpha=(marker?.94:p===1?.92:p===2?.68:p===3?.32:contrast?.32:second?.11:.13)*(n===4?1-spread*.1:1);
    const size=c*(marker?.88:p?(.55+(fuel%9)/30):second?.64:.22)*Math.max(.53,scale+.24);
    block(ctx,x-size/2,y-size/2,size,'rgba(255,255,251,'+alpha+')',(p===1||marker)&&!reduce()?13:0);
    const tone=introAccents.get(i);
    if(tone)block(ctx,x-size/2,y-size/2,size,'rgba('+SIGNAL_RGB[tone]+','+(accentFade*.88)+')');
  }
  const mask=ctx.createLinearGradient(0,0,w,0);
  if(!mobile&&n<4){mask.addColorStop(0,'#000');mask.addColorStop(.4,'#000000eb');mask.addColorStop(.64,'#00000000');}
  else{const m=ctx.createLinearGradient(0,h*.36,0,h*.83);m.addColorStop(0,'#00000000');m.addColorStop(1,'#000000f2');ctx.fillStyle=m;ctx.fillRect(0,0,w,h);return;}
  ctx.fillStyle=mask;ctx.fillRect(0,0,w,h);
}
function scheduleIntro(){
  if(introQueued)return;
  introQueued=true;requestAnimationFrame(()=>{introQueued=false;drawCinema();});
}
function render(){
  drawField();
  const {current,reference,tick}=run.state(), counts=measure(current,reference);
  $('gen').textContent=pad(tick);$('lit').textContent=pad(view==='base'?counts.base:view==='diff'?counts.delta:counts.lit);
  $('count-label').firstChild.nodeValue=view==='diff'?'DIFFERENT CELLS ':'LIT CELLS ';
  $('stat-base').textContent=counts.base;$('stat-delta').textContent=counts.delta;$('stat-events').textContent=run.events.length;
  $('time').max=frontier;$('time').value=tick;$('time').disabled=!frontier;
  $('back').disabled=tick===0;$('play').disabled=tick===CAP;
  $('play').firstChild.nodeValue=running?'Ⅱ ':'▷ ';$('play').querySelector('span').textContent=running?'Pause':'Play';
  $('mode').textContent={field:'YOUR TIMELINE',base:'UNTOUCHED REFERENCE',diff:'DIFFERENCE MAP'}[view];
  $('legend').hidden=view!=='diff';
  for(const b of document.querySelectorAll('[data-mode]')) b.setAttribute('aria-pressed',String(b.dataset.mode===view));
  field.style.cursor=view==='field'?'crosshair':'default';
  $('hint').textContent=tick===CAP?'Run complete. Rewind or reset to keep experimenting.':
    run.events.length>=MAX_EVENTS?'Pulse limit reached. Reset or rewind before earlier pulses to branch again.':
    view!=='field'?'Comparison view. Switch to Your field to send a pulse.':
    !ever?'Touch any square to send a pulse.':'Touch again to change the pattern, or rewind to replay.';
}
function animate(now){
  if(!running)return;
  if(!last)last=now;
  if(now-last>=(reduce()?520:360)){
    last=now;run.seek(run.tick+1);frontier=Math.max(frontier,run.tick);
    if(run.tick===CAP){running=false;$('announce').textContent='End of run at generation '+CAP+'.';}
    render();
  }
  if(running)frame=requestAnimationFrame(animate);
}
function setPlaying(on){
  cancelAnimationFrame(frame);
  running=on&&run.tick<CAP;last=0;
  if(running)frame=requestAnimationFrame(animate);
  render();
}
function pulse(i){
  if(view!=='field'||run.tick===CAP)return;
  arrive=1;const isFirst=!ever, later=run.events.some(e=>e.tick>run.tick);
  if(!run.intervene(i)){render();return;}
  if(later)frontier=run.tick;
  ever=true;
  $('announce').textContent='Pulse '+run.events.length+' at row '+(Math.floor(i/SIZE)+1)+', column '+(i%SIZE+1)+', generation '+run.tick+'.'+(later?' Later pulses discarded.':'');
  if(isFirst&&!reduce()&&!running)setPlaying(true);else render();
}
field.addEventListener('click',e=>{
  if(e.detail===0)return;
  const r=field.getBoundingClientRect();
  focus=clamp(Math.floor((e.clientY-r.top)/r.height*SIZE),0,SIZE-1)*SIZE+
    clamp(Math.floor((e.clientX-r.left)/r.width*SIZE),0,SIZE-1);
  keyboard=false;pulse(focus);
});
field.addEventListener('focus',()=>{keyboard=field.matches(':focus-visible');drawField();});
field.addEventListener('blur',()=>{keyboard=false;drawField();});
field.addEventListener('keydown',e=>{
  const directions={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]};
  if(directions[e.key]){
    e.preventDefault();keyboard=true;
    const [x,y]=directions[e.key];
    focus=clamp((focus%SIZE)+x,0,SIZE-1)+clamp(Math.floor(focus/SIZE)+y,0,SIZE-1)*SIZE;
    $('announce').textContent='Row '+(Math.floor(focus/SIZE)+1)+', column '+(focus%SIZE+1)+'.';
    drawField();
  }else if(e.key===' '||e.key==='Enter'){e.preventDefault();pulse(focus);}
});
$('play').onclick=()=>setPlaying(!running);
$('back').onclick=()=>{run.seek(Math.max(0,run.tick-8));setPlaying(false);};
$('reset').onclick=()=>{run.reset();frontier=0;ever=false;view='field';setPlaying(false);$('announce').textContent='Field reset. Both timelines are identical.';};
$('time').oninput=e=>{run.seek(Number(e.target.value));setPlaying(false);};
for(const b of document.querySelectorAll('[data-mode]'))b.onclick=()=>{view=b.dataset.mode;render();};
function navigate(e,target,id){
  e.preventDefault();
  skipped=id==='experiment';
  if(skipped){arrive=1;drawField();}
  history.replaceState(null,'','#'+id);
  document.querySelector(target).scrollIntoView({behavior:reduce()?'instant':'smooth'});
  const heading=id==='top'?document.querySelector('h1'):$('field-heading');
  heading.tabIndex=-1;heading.focus({preventScroll:true});
}
for(const a of document.querySelectorAll('a[href="#experiment"]'))a.addEventListener('click',e=>navigate(e,'#experiment','experiment'));
$('replay').onclick=e=>{setPlaying(false);navigate(e,'#top','top');};
$('save').onclick=()=>{
  const trace=JSON.stringify(run.trace()).replaceAll('<','\\u003c');
  const offline=packagedMarkup.replace('id="snapshot">null','id="snapshot">'+trace)
    .replace('/*APP*/',()=>bundledScript);
  const url=URL.createObjectURL(new Blob([offline],{type:'text/html'}));
  const a=document.createElement('a');a.href=url;a.download='pulse-field-g'+pad(run.tick)+'.html';a.click();
  setTimeout(()=>URL.revokeObjectURL(url),30000);
};
addEventListener('scroll',scheduleIntro,{passive:true});
new ResizeObserver(()=>{drawField();scheduleIntro();}).observe(field);
function syncMotion(){
  document.documentElement.toggleAttribute('data-reduce',reduce());
  $('reduce').setAttribute('aria-pressed',String(reduce()));
  $('reduce').disabled=motion.matches;
  $('reduce').textContent=motion.matches?'Reduced motion (device setting)':'Reduce motion';
  setPlaying(false);scheduleIntro();
}
$('reduce').onclick=()=>{manuallyReduced=!manuallyReduced;syncMotion();};
motion.addEventListener('change',syncMotion);
if(snapshot&&!location.hash)requestAnimationFrame(()=>$('experiment').scrollIntoView({behavior:'instant'}));
syncMotion();drawCinema();
