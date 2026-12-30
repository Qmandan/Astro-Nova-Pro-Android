import assert from 'node:assert/strict';
import {scanAspectPasses,aspectError,transitAspects,transitChartTypes} from '../src/api/multi-transit.mjs';

assert.equal(transitAspects.length,9);
assert.deepEqual(transitAspects.map(x=>x.angle),[0,180,90,120,60,150,45,135,30]);
assert.equal(transitChartTypes.length,5);
assert.equal(aspectError(91,90),1);

const stationary=()=>[0,0];
const direct=t=>[2*t,2];
const pass=scanAspectPasses({readMover:direct,readTarget:stationary,from:-1,to:1,angle:0,orb:1,step:.25});
assert.equal(pass.length,1);
assert.ok(Math.abs(pass[0].orbEntry+.5)<1e-6);
assert.ok(Math.abs(pass[0].orbExit-.5)<1e-6);
assert.equal(pass[0].exactTimes.length,1);
assert.ok(Math.abs(pass[0].exactTimes[0])<1e-6);
assert.equal(pass[0].exactDetails[0].phase,'Yaklaşan');
assert.equal(pass[0].exactDetails[0].motion,'Direkt');

const retrogradeLoop=t=>[2*(t-.5)*(t-.5)-.32,4*(t-.5)];
const repeats=scanAspectPasses({readMover:retrogradeLoop,readTarget:stationary,from:0,to:1,angle:0,orb:.5,step:.25});
assert.equal(repeats.length,1);
assert.equal(repeats[0].exactTimes.length,2);
assert.ok(Math.abs(repeats[0].exactTimes[0]-.1)<1e-5);
assert.ok(Math.abs(repeats[0].exactTimes[1]-.9)<1e-5);
assert.equal(repeats[0].exactDetails[0].motion,'Retrograd');
assert.equal(repeats[0].exactDetails[1].motion,'Direkt');

const square=scanAspectPasses({readMover:t=>[89+2*t,2],readTarget:stationary,from:0,to:2,angle:90,orb:1,step:.25});
assert.equal(square.length,1);
assert.ok(Math.abs(square[0].exactTimes[0]-.5)<1e-5);
assert.ok(Math.abs(square[0].orbEntry)<1e-5);
assert.ok(Math.abs(square[0].orbExit-1)<1e-5);

const zero=scanAspectPasses({readMover:direct,readTarget:stationary,from:-1,to:1,angle:0,orb:0,step:.25});
assert.equal(zero.length,1);
assert.equal(zero[0].orbEntry,zero[0].orbExit);
assert.ok(Math.abs(zero[0].exactTimes[0])<1e-6);
assert.throws(()=>scanAspectPasses({readMover:direct,readTarget:stationary,from:1,to:0,angle:90,orb:1}),/geçersiz/i);
assert.throws(()=>scanAspectPasses({readMover:direct,readTarget:stationary,from:0,to:1,angle:90,orb:20}),/geçersiz/i);
console.log('Multi-transit exact aspects PASS · 4 scenarios · retrograde repeat, orb ingress/egress, phase');
