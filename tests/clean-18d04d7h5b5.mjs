import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createEngineLifecycle} from '../src/api/civil-engine.mjs';
import {swissProvider} from '../src/api/swiss-provider.mjs';

// Native Swiss reference: matched TT and UT1, not civil JD passed directly to Swiss.
// Time-scale fixtures are frozen B4 inputs, not independent IERS observations.
const ref=JSON.parse(fs.readFileSync(new URL('./fixtures/clean-18d04d7h5b5-native.json',import.meta.url),'utf8'));
const tolerance=ref.toleranceDeg;
assert.equal(ref.cases.length,4);
assert.equal(tolerance,1e-5);
assert.equal(ref.flags,260);
function angularDiff(a,b){return Math.abs(((a-b+180)%360+360)%360-180);}
let count=0,max=0;
function angle(a,b,label){
 assert.ok(Number.isFinite(a)&&Number.isFinite(b),label+' nonfinite');
 const error=angularDiff(a,b);max=Math.max(max,error);
 assert.ok(error<=tolerance,label+' error '+error+' degrees');
 count++;
}
async function run(lifecycle,cases){
 const engine=await lifecycle.start();
 try {
  for(const c of cases){
   const t=engine.timeScales(c.jd);
   assert.equal(t.eopStatus,c.eopStatus,c.name+' EOP status');
   assert.ok(Math.abs(t.tt-c.tt)<=1e-9,c.name+' TT');
   assert.ok(Math.abs(t.ut1-c.ut1)<=1e-9,c.name+' UT1');
   assert.ok(Math.abs(t.deltaT-c.deltaT)<=1e-4,c.name+' delta T');
   assert.equal(c.positions.length,22);
   const checkHouses=()=>{
    const h=engine.swe_houses_ex(c.jd,0,c.lat,c.lon,ref.houseSystem);
    assert.equal(h.cusps.length,13);assert.ok(h.ascmc.length>=8);
    c.cusps.forEach((x,i)=>angle(h.cusps[i+1],x,c.name+' cusp '+(i+1)));
    c.ascmc.forEach((x,i)=>angle(h.ascmc[i],x,c.name+' axis '+i));
   };
   checkHouses();
   for(const p of c.positions){
    const a=engine.swe_calc_ut(c.jd,p.id,ref.flags);
    assert.equal(a[6],p.flags,c.name+' flags '+p.id);
    angle(a[0],p.lon,c.name+' point '+p.id);
   }
   checkHouses();
  }
 }finally{lifecycle.close();}
}
// Reuse a single lifecycle across dates and repeat in reverse order with built API.
await run(createEngineLifecycle(swissProvider),ref.cases);
const builtCivil=await import('../www/api/civil-engine.mjs');
const builtProvider=await import('../www/api/swiss-provider.mjs');
await run(builtCivil.createEngineLifecycle(builtProvider.swissProvider),[...ref.cases].reverse());
assert.equal(count,496);
console.log('CLEAN-18D-04D7H5B5 PASS: '+count+' native-reference angular comparisons, max '+(max*3600).toFixed(8)+' arcsec; TT/UT1, flags and source/built lifecycle checks');
