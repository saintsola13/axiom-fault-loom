'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const local=fs.readFileSync(require('node:path').join(__dirname,'fault-loom.html'),'utf8');
const schema=/<script id="embedded" type="application\/json">([^<]*)<\/script>/;
function open(html){
  const els=new Map(), downloads=new Map(), made=[], calls=[], urls=new Map();
  function element(tag='div'){
    return {tag,textContent:'',children:[],style:{setProperty(){}},classList:{toggle(){}},attrs:{},
      setAttribute(k,v){this.attrs[k]=v},
      addEventListener(k,f){this['on'+k]=f},
      append(b){this.children.push(b)},
      remove(){},click(){if(this.download)downloads.set(this.download,urls.get(this.href));else return this.onclick?.()},
      focus(){this.onfocus?.()}};
  }
  const doc={documentElement:{outerHTML:html.replace(/^<!doctype html>\s*/i,'')},body:element(),
    getElementById(k){if(!els.has(k)){const e=element();if(k==='embedded')e.textContent=html.match(schema)[1];els.set(k,e)}return els.get(k)},
    createElement(tag){const e=element(tag);made.push(e);return e}};
  const env=vm.createContext({document:doc,window:{confirm:()=>false},Blob,
    URL:{createObjectURL(b){const u='blob:'+urls.size;urls.set(u,b);return u},revokeObjectURL(){}},
    setTimeout(){},setInterval(f){calls.push(f);return calls.length},clearInterval(){}});
  for(const m of html.matchAll(/<script>([\s\S]*?)<\/script>/g))vm.runInContext(m[1],env);
  return {get:k=>doc.getElementById(k),click:k=>doc.getElementById(k).click(),downloads,calls};
}
test('generated UI boots, edits, compares, plays and scrubs',()=>{
  const app=open(local);assert.equal(app.get('variant').children.length,100);
  app.click('fault');assert.equal(app.get('first').textContent,4);assert.equal(app.get('steps').textContent,21);
  app.click('rewind');assert.match(app.get('clock').textContent,/^000/);
  app.click('play');app.calls[0](); assert.match(app.get('clock').textContent,/^001/);
  app.click('play');assert.equal(app.get('play').textContent,'Play');
});
test('sealed HTML reloads the exact state in a fresh DOM harness',async()=>{
  const app=open(local);app.click('fault');app.click('seal');
  const sealed=await Array.from(app.downloads.values())[0].text();
  const reopened=open(sealed);assert.equal(reopened.get('stamp').textContent,app.get('stamp').textContent);
  assert.equal(reopened.get('first').textContent,4);reopened.click('seal');
  assert.equal(await Array.from(reopened.downloads.values())[0].text(),sealed);
});
test('bad files do not replace valid state; good JSON transfers',async()=>{
  const app=open(local);app.click('fault');app.click('export');
  const file=Array.from(app.downloads.values())[0];
  const other=open(local);const inp=other.get('file');
  await inp.onchange({target:{files:[file]}});
  assert.equal(other.get('stamp').textContent,app.get('stamp').textContent);
  await inp.onchange({target:{files:[new Blob(['{"format":"bad"}'])]}});
  assert.match(other.get('notice').textContent,/Import rejected/);
  assert.equal(other.get('stamp').textContent,app.get('stamp').textContent);
});
