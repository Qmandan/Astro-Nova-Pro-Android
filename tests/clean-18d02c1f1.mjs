import assert from 'node:assert/strict';
import {createEngineLifecycle}
 from '../src/api/civil-engine.mjs';
import {swissProvider}
 from '../src/api/swiss-provider.mjs';
import {ephemerisCore}
 from '../src/api/ephemeris-core.mjs';
import {resolveContextIndicator as r}
 from '../src/api/indicator-context.mjs';

const lifecycle=createEngineLifecycle(
 swissProvider,null
);
const backend=await lifecycle.start();

const norm=x=>((x%360)+360)%360;

let passed=0;
let unavailable=0;
let asteroidCases=0;
let chartCases=0;
let fallbackCases=0;
const validEngines=new Set();

function check(actual,expected){
 if(!Number.isFinite(expected)){
  assert.equal(actual,null);
  unavailable++;
  return;
 }
 assert.ok(Number.isFinite(actual));
 const error=Math.abs(
  norm(actual-expected+180)-180
 );
 assert.ok(error<1e-9,
  'Longitude mismatch: '+error);
 passed++;
}

try{
 for(const j of [
  2378496.5,2415020.5,2451545,
  2460000,2488069.5
 ]){
  for(const z of [
   'Tropikal','Lahiri',
   'Raman','Krishnamurti'
  ]){
   backend.swe_set_sid_mode(
    ephemerisCore.ayanamsa(z),0,0
   );

   for(const engine of [0,1]){
    for(const node of ['Gerçek','Ortalama']){
     for(const [lat,lon] of [
      [51.4779,0],
      [38.46,27.11],
      [-33.87,151.21]
     ]){
      const settings={
       z,node,lat,lon,h:'Placidus'
      };

      const chart=ephemerisCore.calculate(
       backend,j,engine,settings
      );

      const positions=chart.map(
       x=>x?.[0]??null
      );

      const frame=backend.swe_houses_ex(
       j,ephemerisCore.sid(z),
       lat,lon,'P'
      );

      const ctx={
       positions,
       axis:i=>frame.ascmc[i],
       minor:key=>{
        const index=Number(key.split(':')[1]);
        return ephemerisCore.point(
         backend,j,index,engine,settings
        )?.[0];
       }
      };

      if(!Number.isFinite(positions[0])){
 const requested=engine?4:2;
 const flags=requested+256+ephemerisCore.sid(z);
 const raw=backend.swe_calc_ut(j,0,flags);

 assert.ok(Number.isFinite(raw?.[0]));
 assert.equal(requested,2);
 assert.equal(raw[6]&7,4);
 assert.equal(chart[0],null);

 fallbackCases++;
 console.log('Fallback correctly rejected:',j,z);
 continue;
}
validEngines.add(engine);
      assert.ok(Number.isFinite(positions[29]));

      chartCases++;

      const n=positions[10];
      check(r('south',ctx),
       Number.isFinite(n)?n+180:null);

      for(let i=0;i<11;i++){
       const x=positions[i];

       check(r('mirror0-'+i,ctx),
        Number.isFinite(x)?180-x:null);

       check(r('mirror1-'+i,ctx),
        Number.isFinite(x)?-x:null);
      }

      for(let i=0;i<12;i++){
       check(r('cusp'+i,ctx),
        frame.cusps[i+1]);
      }

      for(const i of [29,30]){
       const x=positions[i];
       check(r('ax'+i,ctx),x);
       check(r('opp'+i,ctx),x+180);
      }

      check(r('vertex',ctx),frame.ascmc[3]);
      check(r('antiV',ctx),frame.ascmc[3]+180);
      check(r('east',ctx),frame.ascmc[4]);

      for(let i=11;i<17;i++){
       const expected=positions[i];

       check(r('minor:'+i,ctx),expected);

       if(Number.isFinite(expected))
        asteroidCases++;
      }
     }
    }
   }
  }
 }

 assert.equal(chartCases+fallbackCases,240);
 assert.equal(validEngines.size,2);
 console.log('Rejected fallback contexts:',fallbackCases);
 assert.ok(asteroidCases>0);

 console.log('CLEAN-18D-02C1F1 PASS');
 console.log('Real chart contexts:',chartCases);
 console.log('Longitude checks:',passed);
 console.log('Asteroid checks:',asteroidCases);
 console.log('Unavailable:',unavailable);

}finally{
 lifecycle.close();
}
