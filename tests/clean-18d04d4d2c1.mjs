import assert from 'node:assert/strict';

import {
 asteroidProbeDates,
 probeAsteroidPosition
} from '../src/api/asteroid-ephemeris-probe.mjs';

const ids=[
 2575,7696,5361,2060,
 223,8648,818,523
];

let checks=0;

for(const id of ids){

 for(const preferred of [
  undefined,
  2445465.5,
  2451545,
  2460000.5,
  NaN
 ]){

  const dates=asteroidProbeDates(preferred);

  assert.equal(
   dates.length,
   new Set(dates).size
  );

  assert.ok(dates.every(Number.isFinite));

  checks+=2;

  for(const validDate of dates){

   const result=await probeAsteroidPosition({
    id,
    preferred,

    calculate(jd,body){
     assert.equal(body,id);

     return jd===validDate
      ?[id%360]
      :[NaN];
    }
   });

   assert.equal(result.available,true);
   assert.equal(result.id,id);
   assert.equal(result.jd,validDate);
   assert.equal(result.longitude,id%360);

   checks+=4;
  }

  for(const invalid of [
   null,undefined,[NaN],
   [Infinity],[-1],[360]
  ]){

   const result=await probeAsteroidPosition({
    id,
    preferred,
    calculate:()=>invalid
   });

   assert.equal(result.available,false);
   assert.equal(result.longitude,null);
   assert.equal(result.attempts.length,dates.length);

   checks+=3;
  }
 }
}

const failure=await probeAsteroidPosition({
 id:7696,
 calculate(){
  throw Error('Ephemeris unavailable');
 }
});

assert.equal(failure.available,false);
assert.equal(failure.longitude,null);

checks+=2;

await assert.rejects(
 probeAsteroidPosition({
  id:0,
  calculate:()=>[20]
 })
);

checks++;

console.log(
 'CLEAN-18D-04D4D2C1 PASS:',
 checks
);
