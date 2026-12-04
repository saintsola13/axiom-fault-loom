'use strict';
(() => {
  const shell='<!doctype html>\n'+document.documentElement.outerHTML;
  const $=id=>document.getElementById(id);
  const fresh=seed=>({format:'fault-loom/1',seed,tick:0,edits:[]});
  let c=fresh(517), brush='+', timer=null;
  const labels={'.':'Clear','/':'Slash mirror','\\':'Back mirror','+':'Rotate','o':'Flip ink'};
  const arrows=['↑','→','↓','←'];
  function say(s){$('notice').textContent=s}
  try {const v=JSON.parse($('embedded').textContent);if(v!==null){c=Loom.canonical(v);say('Opened a sealed capsule.')}}catch{say('Embedded capsule rejected; opened a fresh plate.')}
  const boards=['original','variant'].map((id,side)=>Array.from({length:Loom.N},(_,i)=>{
    const el=document.createElement(side?'button':'span');
    el.className='cell';
    if(side){
      el.type='button';el.tabIndex=i===40?0:-1;
      el.addEventListener('click',()=>edit(i,brush));
      el.addEventListener('focus',()=>{boards[1].forEach((b,n)=>b.tabIndex=n===i?0:-1)});
      el.addEventListener('keydown',e=>{
        const delta={ArrowUp:-10,ArrowDown:10,ArrowLeft:-1,ArrowRight:1}[e.key];
        if(delta===undefined)return;
        e.preventDefault(); const next=i+delta;
        if(next>=0&&next<100&&!(delta===-1&&i%10===0)&&!(delta===1&&i%10===9))boards[1][next].focus();
      });
    }else el.setAttribute('aria-hidden','true');
    $(id).append(el);return el;
  }));
  const buttons=[...Loom.TILES].map(t=>{
    const b=document.createElement('button');b.textContent=(t==='.'?'·':t)+' '+labels[t];b.type='button';
    b.addEventListener('click',()=>{brush=t;paintBrush()});$('palette').append(b);return [t,b];
  });
  function paintBrush(){buttons.forEach(([t,b])=>b.setAttribute('aria-pressed',String(brush===t)))}
  function paintBoard(side,state,orig){
    boards[side].forEach((el,i)=>{
      const n=state.ink[i], head=state.p===i, t=state.grid[i];
      el.textContent=head?arrows[state.dir]:(t==='.'?'·':t);
      el.classList.toggle('head',head);el.classList.toggle('diff',side===1&&t!==orig.grid[i]);
      const level=Math.min(Math.abs(n),6);
      el.style.setProperty('--cell',!n?'#101318':n<0?'rgb('+(40+level*13)+', '+(24+level*3)+', '+(53+level*12)+')':'rgb('+(24+level*9)+', '+(45+level*13)+', '+(40+level*4)+')');
      if(side===1)el.setAttribute('aria-label','Row '+(Math.floor(i/10)+1)+', column '+(i%10+1)+': '+labels[t]+(head?', cursor':''));
    });
  }
  function paint(){
    const a=Loom.replay(c,false),b=Loom.replay(c),m=Loom.compare(a,b);
    paintBoard(0,a,a);paintBoard(1,b,a);
    $('first').textContent=m.first??'··';$('steps').textContent=m.changed;$('ink').textContent=m.ink;
    $('time').value=c.tick;$('clock').textContent=String(c.tick).padStart(3,'0')+' / '+Loom.LIMIT;
    $('stamp').textContent='CHECK '+Loom.fingerprint(c);
    $('step').disabled=c.tick===Loom.LIMIT;$('play').disabled=timer===null&&c.tick===Loom.LIMIT;
    $('variant').classList.toggle('at-end',c.tick===Loom.LIMIT);
  }
  function stop(){if(timer!==null){clearInterval(timer);timer=null}$('play').textContent='Play'}
  function step(){if(c.tick<Loom.LIMIT)c.tick++;if(c.tick===Loom.LIMIT)stop();paint()}
  function setTick(t){stop();c.tick=t;paint()}
  function edit(i,t){
    stop(); if(c.tick>=Loom.LIMIT){say('Rewind before making a new edit.');return}
    const old=c.edits.filter(e=>e[0]<=c.tick);if(old.length>=Loom.MAX){say('Journal full. Save the capsule and start new plates.');return}
    if(Loom.replay(c).grid[i]===t){paint();return}
    const dropped=c.edits.length-old.length;
    c.edits=[...old,[c.tick,i,t]];
    say(dropped?'Cut '+dropped+' later edit(s).':'Fault recorded at tick '+c.tick+'.');paint();
  }
  $('play').onclick=()=>{if(timer!==null){stop();paint();return}if(c.tick<Loom.LIMIT){timer=setInterval(step,95);$('play').textContent='Pause';paint()}};
  $('step').onclick=()=>{stop();step()};$('rewind').onclick=()=>setTick(0);
  $('time').oninput=e=>setTick(Number(e.target.value));
  $('reset').onclick=()=>{
    const seed=$('seed').valueAsNumber;if(!Number.isInteger(seed)||seed<0||seed>0xffffffff){say('Enter an integer seed from 0 to 4294967295.');return}
    stop();paint();if(c.edits.length&&!window.confirm('Replace this edit journal? Save a capsule first to keep it.'))return;
    stop();c=fresh(seed);say('New plates laid.');paint();
  };
  $('fault').onclick=()=>{stop();paint();if(c.edits.length&&!window.confirm('Replace this edit journal with the sample?'))return;c=fresh(c.seed);brush='+';edit(2+4*10,brush);paintBrush();setTick(24);say('Sample: a rotator at row 5, column 3. Rewind to see where the paths part.');};
  function download(name,body,type){
    const u=URL.createObjectURL(new Blob([body],{type}));
    const link=document.createElement('a');link.href=u;link.download=name;document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(u),2000);
  }
  $('export').onclick=()=>{download('fault-loom-'+Loom.fingerprint(c)+'.json',JSON.stringify(Loom.canonical(c),null,2)+'\n','application/json');say('Capsule export requested.')};
  $('seal').onclick=()=>{
    const escaped=JSON.stringify(Loom.canonical(c)).replace(/</g,'\\u003c');
    const html=shell.replace(/(<script id="embedded" type="application\/json">)[^<]*(<\/script>)/,(_,start,end)=>start+escaped+end);
    if(!html.includes('>'+escaped+'<')){say('Could not seal this capsule. Save the JSON instead.');return}
    download('fault-loom-sealed-'+Loom.fingerprint(c)+'.html',html,'text/html;charset=utf-8');say('Sealed HTML export requested.');
  };
  $('import').onclick=()=>{$('file').click()};
  $('file').onchange=async e=>{
    const f=e.target.files[0];e.target.value='';if(!f)return;stop();paint();
    try{
      if(f.size>24576)throw Error('Capsule exceeds 24 KiB.');
      const verified=Loom.canonical(JSON.parse(await f.text()));c=verified;$('seed').value=c.seed;paint();say('Capsule loaded.');
    }catch(err){say('Import rejected: '+(err instanceof SyntaxError?'not valid JSON.':err.message))}
  };
  $('seed').value=c.seed;paintBrush();paint();
})();
