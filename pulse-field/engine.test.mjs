import test from 'node:test';
import assert from 'node:assert/strict';
import {Experiment,SIZE,CAP,MAX_EVENTS,FUEL_MAX,terrain,origin,advance,measure} from './engine.mjs';
test('equal origin is byte-identical but does not alias',()=>{
  const e=new Experiment(),{current,reference}=e.state();
  assert.deepEqual(current,reference);
  assert.notEqual(current.fuel,reference.fuel);
  assert.equal(measure(current,reference).lit,6);
  assert.equal(measure(e.seek(100).current,e.state().reference).delta,0);
});
test('sequential closed boundaries and synchronous neighborhood',()=>{
  const t=terrain(),s=origin(t);
  s.phase.fill(0);s.phase[0]=1;t.threshold.fill(4);
  const next=advance(s,t);
  assert.equal(next.phase[0],2);
  assert.equal(next.phase[1],1);
  assert.equal(next.phase[SIZE],1);
  assert.equal(next.phase[SIZE+1],0);
  assert.equal(next.phase[SIZE-1],0);
  assert.equal(next.phase[2],0);
});
test('center pulse grows and produces divergence while reference is untouched',()=>{
  const e=new Experiment(), control=new Experiment();
  e.intervene(300);
  assert.deepEqual(measure(e.state().current,e.state().reference),{lit:7,base:6,delta:1,visible:1});
  const {current,reference}=e.seek(32);
  assert.deepEqual(reference,control.seek(32).reference);
  assert.deepEqual(measure(current,reference),{lit:139,base:49,delta:394,visible:188});
});
test('some pulses fully dissipate; sparks consume fuel and cool',()=>{
  const e=new Experiment();e.intervene(575);
  assert.equal(e.state().current.phase[575],1);
  const start=e.state().current.fuel[575];
  assert.equal(e.seek(1).current.fuel[575],start-3);
  assert.equal(e.seek(2).current.phase[575],3);
  assert.equal(e.seek(3).current.phase[575],4);
  assert.equal(e.seek(4).current.phase[575],0);
  assert.equal(measure(e.seek(12).current,e.state().reference).delta,0);
});
test('ordered multiple pulses replay exactly, including a paused time before the last event',()=>{
  const e=new Experiment(81);e.intervene(293);e.intervene(240,6);
  e.seek(8);e.intervene(0);e.seek(55);
  assert.deepEqual(Experiment.replay(e.trace()).state(),e.state());
  e.seek(4);const resumed=Experiment.replay(e.trace());
  assert.deepEqual(resumed.state(),e.state());
  assert.deepEqual(resumed.seek(55),e.seek(55));
});
test('rewind without edits preserves future; editing rewound time discards future only in branch',()=>{
  const e=new Experiment();e.intervene(300);e.seek(5);e.intervene(236);
  const end=e.seek(20);e.seek(0);assert.deepEqual(e.seek(20),end);
  e.seek(2);e.intervene(100);assert.deepEqual(e.events.map(e=>e.tick),[0,2]);
  assert.notDeepEqual(e.seek(20).current,end.current);
  assert.deepEqual(e.state().reference,end.reference);
  e.reset();assert.equal(e.tick,0);assert.deepEqual(e.events,[]);
  assert.deepEqual(e.state().current,e.state().reference);
});
test('capacity and state bounds in maximum-length run; invalid operations rejected',()=>{
  const e=new Experiment();
  for(let i=0;i<MAX_EVENTS;i++) assert.equal(e.intervene((i*17)%(SIZE*SIZE)),true);
  assert.equal(e.intervene(9),false);
  e.seek(CAP);
  for(const timeline of [e.baseline,e.branch]){
    assert.equal(timeline.length,641);
    for(const state of timeline){
      assert.equal(state.fuel.length,SIZE*SIZE);
      assert.ok(state.fuel.every(x=>x<=FUEL_MAX));
      assert.ok(state.phase.every(x=>x<=4));
    }
  }
  assert.throws(()=>e.seek(CAP+1),RangeError);
  assert.throws(()=>e.intervene(-1),RangeError);
  assert.throws(()=>Experiment.replay({version:1,seed:0,at:0,events:[{tick:4,i:0},{tick:1,i:0}]}),RangeError);
});
