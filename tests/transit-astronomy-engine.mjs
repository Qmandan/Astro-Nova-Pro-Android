import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {openMultiTransit} from '../src/api/pro-transit.mjs';
const A=createRequire(import.meta.url)('astronomy-engine');
const names=['Sun','Moon','Mercury','Venus','Mars','Jupiter','Saturn','Uranus','Neptune','Pluto'];
const wrap=x=>((x+540)%360)-180;
const longitude=(name,jd)=>A.Ecliptic(A.GeoVector(A.Body[name],new Date((jd-2440587.5)*86400000),true)).elon;
const api=await openMultiTransit();
let maxLongitude=0,maxSpeed=0,count=0;
try{
 for(const jd of [2451545,2455197.5,2460000,2461041.5]){
  for(const [id,name] of names.entries()){
   const actual=api.readPoint('planet:'+id,jd,{z:'Tropikal'});
   const ref=longitude(name,jd),velocity=wrap(longitude(name,jd+0.01)-longitude(name,jd-0.01))/0.02;
   const lon=Math.abs(wrap(actual[0]-ref)),speed=Math.abs(actual[1]-velocity);
   assert.ok(lon<0.02,name+' longitude '+jd+' '+lon);
   assert.ok(speed<0.02,name+' speed '+jd+' '+speed);
   if(Math.abs(velocity)>0.02)assert.equal(Math.sign(actual[1]),Math.sign(velocity));
   maxLongitude=Math.max(maxLongitude,lon);maxSpeed=Math.max(maxSpeed,speed);count++;
  }
 }
 console.log(JSON.stringify({reference:'Astronomy Engine 2.1.19',count,maxLongitude,maxSpeed}));
}finally{api.close();}
