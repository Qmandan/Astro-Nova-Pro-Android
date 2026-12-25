import assert from 'node:assert/strict';

import {
 ephemerisCore
} from '../src/api/ephemeris-core.mjs';

import {
 createIndicatorPositionCache
} from '../src/api/indicator-position-cache.mjs';

const cache=createIndicatorPositionCache();

let calls=0;
let scenarios=0;
let savedCalls=0;

for(const j of [
 2378496.5,
 2415020.5,
 2451545,
 2460000,
 2488069.5
]){
 for(const z of ['Tropikal','Lahiri']){
  for(const id of [
   1,2,3,4,433,2060,5145,136199
  ]){
   for(const longitude of [
    0,0.000001,22.5,90,
    180,270,359.999999
   ]){
    for(const speed of [-0.25,0,0.25]){
     const sid=z==='Tropikal'?0:65536;

     const provider={
      swe_calc_ut(t,i,f){
       calls++;

       assert.equal(t,j);
       assert.equal(i,id<5?16+id:10000+id);
       assert.equal(f,258+sid);

       return [
        longitude,0,0,
        speed,0,0,
        258+sid
       ];
      }
     };

     const calculate=()=>(
      id<5
       ?ephemerisCore.point(
         provider,j,10+id,0,
         {z,node:'Gerçek'}
        )
       :ephemerisCore.minorPoint(
         provider,j,id,{z}
        )
     )?.[0];

     const expected=calculate();

     assert.equal(expected,longitude);

     cache.setContext(JSON.stringify([
      j,z,id,longitude,speed
     ]));

     const before=calls;

     for(let repeat=0;repeat<10;repeat++){
      assert.equal(
       cache.get('minor:'+id,calculate),
       expected
      );
     }

     assert.equal(calls-before,1);

     savedCalls+=9;
     scenarios++;
    }
   }
  }
 }
}

// Missing asteroid data and incorrect provider flags.
for(const kind of [
 'missing',
 'invalid-longitude',
 'invalid-speed',
 'wrong-engine',
 'wrong-zodiac',
 'throw'
]){
 cache.setContext('failure:'+kind);

 let valid=false;

 const provider={
  swe_calc_ut(){
   if(valid)
    return [123.456789,0,0,0.1,0,0,258];

   switch(kind){
    case 'missing':return null;
    case 'invalid-longitude':
     return [NaN,0,0,0.1,0,0,258];
    case 'invalid-speed':
     return [120,0,0,NaN,0,0,258];
    case 'wrong-engine':
     return [120,0,0,0.1,0,0,260];
    case 'wrong-zodiac':
     return [120,0,0,0.1,0,0,65794];
    case 'throw':
     throw new Error('Missing ephemeris');
   }
  }
 };

 const calculate=()=>
  ephemerisCore.minorPoint(
   provider,2451545,433,
   {z:'Tropikal'}
  )?.[0];

 assert.equal(
  cache.get('minor:433',calculate),
  undefined
 );

 assert.equal(cache.stats().size,0);

 valid=true;

 assert.equal(
  cache.get('minor:433',calculate),
  123.456789
 );

 assert.equal(cache.stats().size,1);
}

assert.equal(scenarios,1680);
assert.equal(savedCalls,15120);

console.log(
 'ADV-ASPECT-08H-2C-2 PASS:',
 scenarios,'provider/cache scenarios,',
 savedCalls,'avoided simulated calls'
);
