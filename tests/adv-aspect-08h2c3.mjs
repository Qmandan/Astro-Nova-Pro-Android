import assert from 'node:assert/strict';

import {
 createEngineLifecycle
} from '../src/api/civil-engine.mjs';

import {
 swissProvider
} from '../src/api/swiss-provider.mjs';

import {
 ephemerisCore
} from '../src/api/ephemeris-core.mjs';

import {
 createIndicatorPositionCache
} from '../src/api/indicator-position-cache.mjs';

const lifecycle=createEngineLifecycle(
 swissProvider,null
);

const backend=await lifecycle.start();

const cache=createIndicatorPositionCache();

let scenarios=0;
let calls=0;
let asteroidCases=0;
let unavailable=0;

try{
 for(const j of [
  2378496.5,
  2415020.5,
  2451545,
  2460000,
  2488069.5
 ]){
  for(const z of [
   'Tropikal',
   'Lahiri',
   'Raman',
   'Krishnamurti'
  ]){
   backend.swe_set_sid_mode(
    ephemerisCore.ayanamsa(z),0,0
   );

   for(const engine of [0,1]){
    cache.setContext(JSON.stringify([
     j,z,engine
    ]));

    for(let index=0;index<17;index++){
     const settings={
      z,node:'Gerçek'
     };

     const expected=ephemerisCore.point(
      backend,j,index,engine,settings
     );

     const calculate=()=>{
      calls++;

      return ephemerisCore.point(
       backend,j,index,engine,settings
      )?.[0];
     };

     const before=calls;

     if(expected===null){
      assert.equal(
       cache.get('body:'+index,calculate),
       undefined
      );

      unavailable++;
      continue;
     }

     assert.ok(
      Number.isFinite(expected[0])
     );

     for(let repeat=0;repeat<10;repeat++){
      assert.equal(
       cache.get('body:'+index,calculate),
       expected[0]
      );
     }

     assert.equal(calls-before,1);

     scenarios++;

     if(index>=11)asteroidCases++;
    }
   }
  }
 }

 // A real calculation must succeed for both engines.
 backend.swe_set_sid_mode(0,0,0);

 for(const engine of [0,1]){
  const result=ephemerisCore.point(
   backend,2451545,0,engine,
   {z:'Tropikal',node:'Gerçek'}
  );

  assert.ok(
   result&&Number.isFinite(result[0]),
   'Real engine unavailable: '+engine
  );
 }

 assert.ok(scenarios>0);

 console.log(
  'ADV-ASPECT-08H-2C-3 PASS'
 );

 console.log(
  'Real WASM position scenarios:',scenarios
 );

 console.log(
  'Built-in asteroid scenarios:',asteroidCases
 );

 console.log(
  'Unavailable positions:',unavailable
 );

 console.log(
  'Cache statistics:',cache.stats()
 );

}finally{
 lifecycle.close();
}
