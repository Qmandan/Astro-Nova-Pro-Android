import assert from 'node:assert/strict';

import {
 createIndicatorPositionCache
} from '../src/api/indicator-position-cache.mjs';

const cache=createIndicatorPositionCache();

let calls=0;

function calculate(value){
 return ()=>{
  calls++;
  return value;
 };
}

assert.throws(()=>
 cache.get('minor:Juno',calculate(120))
);

cache.setContext('natal-A-swiss');

for(let i=0;i<100;i++){
 assert.equal(
  cache.get('minor:Juno',calculate(120.123456789)),
  120.123456789
 );
}

assert.equal(calls,1);
assert.equal(cache.stats().hits,99);

assert.equal(
 cache.get('minor:Vesta',calculate(90)),
 90
);

assert.equal(calls,2);

// Same calculation context preserves positions.
assert.equal(
 cache.setContext('natal-A-swiss'),
 false
);

assert.equal(
 cache.get('minor:Juno',calculate(999)),
 120.123456789
);

assert.equal(calls,2);

// Changed chart or engine invalidates all positions.
for(const context of [
 'natal-B-swiss',
 'natal-B-moshier',
 'natal-B-sidereal',
 'natal-B-other-house-system',
 'natal-B-changed-time',
 'natal-B-changed-location',
 'natal-B-changed-formula'
]){
 assert.equal(
  cache.setContext(context),
  true
 );

 assert.equal(cache.stats().size,0);

 assert.equal(
  cache.get('minor:Juno',calculate(42)),
  42
 );
}

// Missing data must be retried.
for(const value of [null,undefined,NaN,Infinity]){
 cache.invalidate();
 cache.setContext('missing-data');

 const before=calls;

 cache.get('missing',calculate(value));

 assert.equal(cache.stats().size,0);

 assert.equal(
  cache.get('missing',calculate(15)),
  15
 );

 assert.equal(calls,before+2);
}

// Failed calculation must not poison cache.
cache.invalidate();
cache.setContext('failed-calculation');

assert.throws(()=>
 cache.get('minor:Juno',()=>{
  throw new Error('Ephemeris unavailable');
 })
);

assert.equal(cache.stats().size,0);

assert.equal(
 cache.get('minor:Juno',calculate(55)),
 55
);

// Zero degrees is a valid position.
assert.equal(
 cache.get('aries',calculate(0)),
 0
);

assert.equal(
 cache.get('aries',calculate(999)),
 0
);

// Memory capacity and least-recently-used eviction.
const small=createIndicatorPositionCache({
 maxEntries:2
});

small.setContext('test');

small.get('A',()=>1);
small.get('B',()=>2);
small.get('A',()=>99);
small.get('C',()=>3);

assert.equal(small.stats().size,2);

assert.equal(small.get('A',()=>99),1);
assert.equal(small.get('B',()=>22),22);

small.invalidate();

assert.equal(small.stats().size,0);

assert.throws(()=>
 small.get('A',()=>1)
);

assert.throws(()=>
 createIndicatorPositionCache({maxEntries:0})
);

console.log(
 'ADV-ASPECT-08H-2B PASS: position cache'
);
