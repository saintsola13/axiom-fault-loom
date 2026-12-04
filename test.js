'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const L=require('./engine.js');
const base={format:'fault-loom/1',seed:517,tick:24,edits:[]};
test('immutable reference ignores variant edits',()=>{
  const branch={...base,edits:[[0,42,'+']]};
  assert.deepEqual(L.replay(branch,false),L.replay(base,false));
  const m=L.compare(L.replay(branch,false),L.replay(branch));
  assert.deepEqual(m,{changed:21,first:4,ink:30});
});
test('same seed and same event stream replay after JSON round-trip',()=>{
  const a={...base,edits:[[0,42,'+'],[7,19,'/'],[10,19,'\\']]};
  const b=L.canonical(JSON.parse(JSON.stringify(a)));
  assert.deepEqual(L.replay(a),L.replay(b));assert.equal(L.fingerprint(a),L.fingerprint(b));
});
test('future edits do not alter a past frame',()=>{
  assert.deepEqual(L.replay({...base,tick:2}),L.replay({...base,tick:2,edits:[[4,42,'+']]}));
});
test('same-tick last edit wins and persists',()=>{
  const a={...base,tick:4,edits:[[4,42,'+'],[4,42,'o']]};
  assert.equal(L.replay(a).grid[42],'o');
  assert.equal(L.replay({...a,tick:5}).grid[42],'o');
});
test('tick zero applies edits but takes no movement',()=>{
  const t=L.replay({...base,tick:0,edits:[[0,40,'o']]});
  assert.equal(t.grid[40],'o');assert.equal(t.p,40);assert.deepEqual(t.trail,[]);assert.equal(t.phase,1);
});
test('rejects unknown keys, out-of-range and excessive journals',()=>{
  for(const v of [null,[],{...base,extra:1},{...base,seed:-1},{...base,tick:241},{...base,tick:1.5},{...base,edits:[[5,4,'+'],[4,5,'o']]},{...base,edits:[[240,0,'+']]},{...base,edits:[[0,100,'+']]},{...base,edits:[[0,40,'</script>']]},{...base,edits:Array.from({length:385},()=>[0,40,'o'])}])assert.throws(()=>L.canonical(v));
});
test('boundary seeds and bounded replay',()=>{
  for(const seed of [0,1,42,4294967295]){
    const r=L.replay({...base,seed,tick:240});
    assert.equal(r.grid.length,100);assert.equal(r.trail.length,240);assert.ok(r.trail.every(p=>Number.isInteger(p)&&p>=0&&p<100));assert.equal(r.ink.length,100);
  }
});
