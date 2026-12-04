import assert from 'node:assert/strict';
import test from 'node:test';
import {Experiment} from './engine.mjs';
import {SIGNAL_RGB,planSignals} from './signals.mjs';

test('latest current-generation pulse gets blue; rewind and replay retain the exact map',()=>{
  const ex=new Experiment();
  ex.intervene(300,8);
  ex.intervene(315,10);
  let signals=planSignals(ex.state(),ex.events);
  assert.deepEqual(signals[0],{i:315,kind:'pulse',strength:10/12});
  ex.seek(1);
  assert.ok(!planSignals(ex.state(),ex.events).some(x=>x.kind==='pulse'));
  ex.seek(0);
  const replay=Experiment.replay(ex.trace());
  assert.deepEqual(planSignals(replay.state(),replay.events),signals);
});

test('every highlight represents a genuine condition; layers are sparse and reference is uncolored',()=>{
  const ex=new Experiment();ex.intervene(300);
  const seen=new Set();
  for(let t=0;t<50;t++){
    const state=ex.seek(t);
    for(const view of ['field','diff','base']){
      const s=planSignals(state,ex.events,view);
      assert.ok(s.length<=4);
      assert.equal(new Set(s.map(x=>x.i)).size,s.length);
      if(view==='base')assert.equal(s.length,0);
      if(view==='diff')assert.ok(s.every(x=>x.kind==='divergence'));
      for(const {i,kind,strength} of s){
        seen.add(kind);
        assert.equal(state.current.phase[i],1);
        assert.ok(strength>0&&strength<=1);
        assert.ok(kind in SIGNAL_RGB);
        if(kind==='pulse')assert.ok(ex.events.some(e=>e.i===i&&e.tick===t));
        if(kind==='divergence')assert.notEqual(state.reference.phase[i],1);
        if(kind==='charge')assert.ok(state.current.fuel[i]>=9);
      }
    }
  }
  assert.deepEqual([...seen].sort(),['charge','divergence','pulse']);
});

test('read-only presentation does not edit either timeline or the trace',()=>{
  const e=new Experiment();e.intervene(300);e.seek(32);
  const before=structuredClone({state:e.state(),trace:e.trace()});
  for(const view of ['field','base','diff'])planSignals(e.state(),e.events,view);
  assert.deepEqual({state:e.state(),trace:e.trace()},before);
  assert.deepEqual(e.state().reference,new Experiment().seek(32).reference);
});
