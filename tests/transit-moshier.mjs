import assert from 'node:assert/strict';
import {openMultiTransit} from '../src/api/pro-transit.mjs';
import {createEngineLifecycle} from '../src/api/civil-engine.mjs';
import {swissProvider} from '../src/api/swiss-provider.mjs';
import {readCheckedEphemeris} from '../src/api/ephemeris-core.mjs';
// Alternative analytical ephemeris, not an independent software implementation.
const life=createEngineLifecycle(swissProvider);
const backend=await life.start();
const api=await openMultiTransit();
const wrap=x=>((x+540)%360)-180;
let maxLongitude=0,maxSpeed=0,count=0;
try{
 for(const jd of [2451545,2455197.5,2460000,2461041.5]){
  for(let id=0;id<10;id++){
   const actual=api.readPoint('planet:'+id,jd,{z:'Tropikal'});
   const ref=readCheckedEphemeris(backend,jd,id,1);
   const lon=Math.abs(wrap(actual[0]-ref[0])),speed=Math.abs(actual[1]-ref[3]);
   assert.ok(lon<0.02,'Moshier longitude '+id+' '+jd+' '+lon);
   assert.ok(speed<0.02,'Moshier speed '+id+' '+jd+' '+speed);
   if(Math.abs(ref[3])>0.02)assert.equal(Math.sign(actual[1]),Math.sign(ref[3]));
   maxLongitude=Math.max(maxLongitude,lon);maxSpeed=Math.max(maxSpeed,speed);count++;
  }
 }
 console.log(JSON.stringify({reference:'Moshier',count,maxLongitude,maxSpeed}));
}finally{api.close();life.close();}
