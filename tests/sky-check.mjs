// Astronomy Engine 2.1.19, Ecliptic(GeoVector(body,UTC,true)).elon, Sun through Pluto.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {openMultiTransit} from '../src/api/pro-transit.mjs';
const api=await openMultiTransit();
try{
 const errors=[];
 for(const [jd,...expected] of JSON.parse(readFileSync(new URL('./sky-reference.json',import.meta.url)))){
  expected.forEach((x,i)=>errors.push(Math.abs((api.readPoint('planet:'+i,jd,{})[0]-x+540)%360-180)));
 }
 console.log(errors.length,Math.max(...errors));
 assert.equal(errors.length,40);assert.ok(Math.max(...errors)<0.02);
}finally{api.close()}
