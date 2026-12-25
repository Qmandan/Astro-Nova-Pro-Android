import assert from 'node:assert/strict';

import {
 createCalculationMetrics
} from '../src/api/calculation-metrics.mjs';

let time=0;
let calls=0;

const metrics=createCalculationMetrics(
 ()=>time
);

const result={longitude:123.456789};

function calculate(){
 calls++;
 time+=10;
 return result;
}

assert.equal(
 metrics.measure('indicator',calculate),
 result
);

assert.equal(
 metrics.snapshot().length,0
);

metrics.enable();

for(let i=0;i<100;i++){
 assert.equal(
  metrics.measure('indicator',calculate),
  result
 );
}

let row=metrics.snapshot()[0];

assert.equal(row.calls,100);
assert.equal(row.totalMs,1000);
assert.equal(row.averageMs,10);
assert.equal(row.maxMs,10);
assert.equal(row.failures,0);

const failure=new Error('Test failure');

assert.throws(
 ()=>metrics.measure('indicator',()=>{
  time+=25;
  throw failure;
 }),
 error=>error===failure
);

row=metrics.snapshot()[0];

assert.equal(row.calls,101);
assert.equal(row.failures,1);
assert.equal(row.maxMs,25);

row.calls=999;

assert.equal(
 metrics.snapshot()[0].calls,101
);

metrics.disable();

metrics.measure('indicator',calculate);

assert.equal(
 metrics.snapshot()[0].calls,101
);

assert.equal(calls,102);

metrics.reset();

assert.deepEqual(
 metrics.snapshot(),[]
);

console.log(
 'ADV-ASPECT-08H-2A PASS'
);
