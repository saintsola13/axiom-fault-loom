'use strict';
(()=>{
 const M=Meadow,$=id=>document.getElementById(id), canvas=$('field'),ctx=canvas.getContext('2d',{alpha:false});
 const shell='<!doctype html>\n'+document.documentElement.outerHTML;
 const media=matchMedia('(prefers-reduced-motion: reduce)');
 const terrain=document.createElement('canvas'),tctx=terrain.getContext('2d');
 const native=[null,['#b3a2cc','#e9d5ee'],['#e8a6a4','#ffcead'],['#b0ccb2','#e1ecc6'],['#ffc16b','#fff1ac']];
 let seed=M.SEED,base=M.run(seed),branch=null,plant=null,day=0,view=true,timer=0,pulse=0,raf=0,w=1,h=1;
 const center=18*M.W+27;
 function rand(i,j){return M.unit(seed,i,j)}
 function resize(){
  const bounds=canvas.getBoundingClientRect(),dpr=Math.min(2,window.devicePixelRatio||1);
  w=bounds.width;h=bounds.height;if(w<1||h<1)return;
  canvas.width=terrain.width=Math.round(w*dpr);canvas.height=terrain.height=Math.round(h*dpr);
  ctx.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);tctx.setTransform(terrain.width/w,0,0,terrain.height/h,0,0);
  paintTerrain();render();
 }
 function pos(i){const cx=i%M.W,cy=Math.floor(i/M.W);return [(cx+.48+(rand(i,9)-.5)*.56)*w/M.W,(cy+.56+(rand(i,10)-.5)*.55)*h/M.H]}
 function paintTerrain(){
  const bg=tctx.createLinearGradient(0,0,w*.75,h);
  bg.addColorStop(0,'#4b6045');bg.addColorStop(.47,'#34503d');bg.addColorStop(1,'#233b30');
  tctx.fillStyle=bg;tctx.fillRect(0,0,w,h);
  const sun=tctx.createRadialGradient(w*.2,h*.06,0,w*.2,h*.06,h*.95);sun.addColorStop(0,'#c9b96b7c');sun.addColorStop(1,'#c9b96b00');tctx.fillStyle=sun;tctx.fillRect(0,0,w,h);
  tctx.strokeStyle='#d1d9a427';tctx.lineWidth=.7;
  for(let i=0;i<25;i++){const y=i/24*h*1.38-h*.25;tctx.beginPath();tctx.moveTo(-6,y);
    tctx.bezierCurveTo(w*.26,y+h*.18,w*.68,y-h*.36,w+12,y+h*.06+Math.sin(i*.32)*h*.06);tctx.stroke()}
  for(let i=0;i<4700;i++){
    const x=rand(i,51)*w,y=rand(i,52)*h,r=rand(i,54);
    tctx.fillStyle=r<.3?'#d5e3a64b':r<.63?'#101e1666':'#8caa685b';
    if(i%3===0){tctx.fillRect(x,y,1+rand(i,53)*2,1+rand(i,55)*3)}else{tctx.fillRect(x,y,1,1)}
  }
  for(let i=0;i<460;i++){
    const x=rand(i,61)*w,y=rand(i,62)*h,stem=3+rand(i,63)*9;
    tctx.strokeStyle=i%3===0?'#c0c9845b':'#142d2268';tctx.beginPath();
    tctx.moveTo(x,y);tctx.quadraticCurveTo(x-3,y-stem*.72,x-1,y-stem);
    tctx.moveTo(x,y);tctx.quadraticCurveTo(x+4,y-stem*.7,x+3,y-stem*1.3);tctx.stroke();
  }
  tctx.strokeStyle='#f3e9ba50';tctx.strokeRect(7,7,w-14,h-14);
 }
 function petal(x,y,r,k,age,i){
  const pal=native[k],phase=rand(i,15)*6.283,large=k===4, n=k===3?3:k===2?4:5;
  ctx.strokeStyle=large?'#ecd18379':'#152b24a3';ctx.lineWidth=.7;ctx.beginPath();ctx.moveTo(x-1,y+r*2.1);ctx.lineTo(x,y);ctx.stroke();
  ctx.fillStyle=pal[0];
  for(let j=0;j<n;j++){const a=phase+j*6.283/n;ctx.beginPath();ctx.ellipse(x+Math.cos(a)*r*.77,y+Math.sin(a)*r*.77,r*.76,r*.44,a,0,6.283);ctx.fill()}
  ctx.fillStyle=pal[1];ctx.beginPath();ctx.arc(x,y,large?r*.44:r*.31,0,6.283);ctx.fill();
  if(large&&i===plant){ctx.strokeStyle='#ffe0a4d0';ctx.beginPath();ctx.arc(x,y,r*2.6,0,6.283);ctx.stroke()}
 }
 function render(){
  if(!terrain.width||w<=1||h<=1)return;
  ctx.drawImage(terrain,0,0,w,h);
  const a=branch&&view?branch[day]:base[day], scale=Math.min(w/M.W,h/M.H);
  for(let i=0;i<M.N;i++)if(a.a[i]){
    const [x,y]=pos(i),k=a.a[i],g=a.age[i],r=Math.max(.9,scale*(k===4?.40:.29)*(.65+rand(i,11)*.51)*(.68+Math.min(g,4)*.08));
    ctx.globalAlpha=k===4?1:g>9?.55:.82;petal(x,y,r,k,g,i);
  }
  ctx.globalAlpha=1;
  if(branch&&view){
   const[x,y]=pos(plant),age=Math.max(0,performance.now()-pulse),center=Math.min(w,h);
   ctx.strokeStyle='#ffcf818e';ctx.lineWidth=1;ctx.beginPath();ctx.arc(x,y,Math.max(6,scale*.92),0,6.283);ctx.stroke();
   if(!media.matches&&age<1050){
    ctx.strokeStyle='rgba(255,211,133,'+(1-age/1050)+')';ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y,7+age/1050*Math.min(60,center/5),0,6.283);ctx.stroke();
    if(!raf)raf=requestAnimationFrame(()=>{raf=0;render()});
   }
  }
 }
 let headlineText='',meaningText='';
 function copy(rewrite=true){ 
  $('clock').textContent=day+' / '+M.DAYS;
  $('time').value=day;$('tag').textContent='Day '+day+' · '+(!branch?'The clearing':view?'With your seed':'Without your seed');
  if(!branch){headlineText='A bare patch is waiting.';meaningText='Tap anywhere in the meadow, or use the button to plant in the clearing.';}
  else {const {gold,changed}=M.compare(branch[day],base[day]);
    if(!view){headlineText='Here’s the meadow without you.';meaningText='Same day, same weather. Your seed was never planted here.';}
    else if(day===0){headlineText='You planted it.';meaningText='That first gold flower is yours. Follow what grows around it.';}
    else if(gold===0){headlineText='Your flowers have faded.';meaningText=changed?'The meadow is still different. Compare it with the other future.':'By this day, the two meadows match again.';}
    else {headlineText=gold+' gold '+(gold===1?'flower':'flowers')+' from your seed.';meaningText='Switch to “Without it” to see the same day in the other meadow.';}
    $('detail').textContent=changed+' of '+M.N+' patches hold a different kind of flower, or are empty in only one future. Gold flowers descend from your seed.';
  }
  $('headline').textContent=headlineText;
  if(rewrite&&$('meaning').textContent!==meaningText)$('meaning').textContent=meaningText;
  $('with').setAttribute('aria-pressed',String(view));$('without').setAttribute('aria-pressed',String(!view));
  $('pause').textContent=timer?'Pause':day>=M.DAYS?'Replay':'Play';
 }
 function stop(){if(timer){clearInterval(timer);timer=0}}
 function display(announce=true){copy(announce);render()}
 function play(){
  if(day>=M.DAYS)day=0;
  if(media.matches){day=M.DAYS;display();return}
  timer=setInterval(()=>{day++;if(day>=M.DAYS)stop();display(day===M.DAYS||day===1)},135);copy(false);
 }
 function begin(i,animate=true){
  if(branch)return;plant=i;branch=M.run(seed,i);day=0;view=true;pulse=performance.now();
  $('prompt').hidden=true;$('after').hidden=false;$('reset').hidden=false;
  canvas.removeAttribute('role');canvas.removeAttribute('tabindex');canvas.setAttribute('aria-label','Illustrated meadow. Compare the two futures below.');canvas.style.cursor='default';
  display();if(animate&&!media.matches)play();
 }
 $('plant').onclick=()=>{begin(center);$('with').focus({preventScroll:true})};
 canvas.addEventListener('click', e=>{if(branch)return;const r=canvas.getBoundingClientRect(),x=Math.max(0,Math.min(M.W-1,Math.floor((e.clientX-r.left)*M.W/r.width))),y=Math.max(0,Math.min(M.H-1,Math.floor((e.clientY-r.top)*M.H/r.height)));begin(y*M.W+x)});
 canvas.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&!branch){e.preventDefault();begin(center);$('with').focus({preventScroll:true})}});
 $('reset').onclick=()=>{stop();branch=null;plant=null;day=0;view=true;$('prompt').hidden=false;$('after').hidden=true;$('reset').hidden=true;canvas.setAttribute('role','button');canvas.tabIndex=0;canvas.setAttribute('aria-label','Plant one seed in the meadow. Press Enter to plant in the clearing.');canvas.style.cursor='crosshair';display();$('plant').focus({preventScroll:true})};
 $('with').onclick=()=>{view=true;display()};$('without').onclick=()=>{view=false;display()};
 $('pause').onclick=()=>{if(timer){stop();display()}else play()};
 $('time').oninput=e=>{stop();day=Number(e.target.value);display()};
 $('save').onclick=()=>{
  const payload=JSON.stringify({version:1,seed,plant,day,view});
  const html=shell.replace(/(<script id="state" type="application\/json">)[^<]*(<\/script>)/,(_,a,b)=>a+payload+b);
  if(!html.includes('>'+payload+'<')){$('download').textContent='Download unavailable.';return}
  const u=URL.createObjectURL(new Blob([html],{type:'text/html;charset=utf-8'})),a=document.createElement('a');a.href=u;a.download='the-meadow-after.html';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),3000);$('download').textContent='Download requested.';
 };
 try{const s=JSON.parse($('state').textContent);if(s&&s.version===1&&Number.isInteger(s.seed)&&s.seed>=0&&s.seed<=0xffffffff&&Number.isInteger(s.plant)&&s.plant>=0&&s.plant<M.N&&Number.isInteger(s.day)&&s.day>=0&&s.day<=M.DAYS&&typeof s.view==='boolean'){seed=s.seed;base=M.run(seed);begin(s.plant,false);day=s.day;view=s.view}}catch{}
 copy();resize();new ResizeObserver(resize).observe(canvas);
})();
