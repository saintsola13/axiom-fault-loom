'use strict';
const test=require('node:test'),a=require('node:assert/strict'),M=require('./engine');
const seed=M.SEED,center=18*M.W+27,control=M.run(seed),variant=M.run(seed,center);
test('same inputs reproduce every frame and horizon',()=>{a.deepEqual(M.run(seed),control);a.deepEqual(M.run(seed,center),variant);a.equal(variant.length,M.DAYS+1)});
test('one initial intervention changes one patch; baseline stays unchanged',()=>{a.deepEqual(M.compare(variant[0],control[0]),{gold:1,changed:1});a.equal(control[0].a[center],0);a.equal(variant[0].a[center],4);a.equal(control.every(f=>!f.a.includes(4)),true)});
test('counterfactual remains observable after a full season',()=>{const c=M.compare(variant[M.DAYS],control[M.DAYS]);a.ok(c.gold>10);a.ok(c.changed>=c.gold);a.ok(c.changed<M.N)});
test('starting closer to the edge produces another outcome',()=>{const corner=M.run(seed,0);a.notDeepEqual(corner[20].a,variant[20].a);a.equal(corner[0].a[0],4)});
test('frames stay separate and cells stay within the finite state',()=>{for(let d=0;d<variant.length;d++){const f=variant[d];a.equal(f.a.length,M.N);a.equal(f.age.length,M.N);a.ok(f.a.every(k=>k<=4));a.ok(f.age.every(x=>x<=16));if(d)a.notEqual(f.a,variant[d-1].a)}});
test('reject out-of-range, nonnumeric, fractional and negative inputs',()=>{for(const args of [[-1],[2**32],[1,M.N],[1,-1],[1,0.1],[1,'1'],[NaN]])a.throws(()=>M.run(...args))});

