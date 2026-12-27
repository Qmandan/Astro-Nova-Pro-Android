import assert from 'node:assert/strict';
import {
 resolveContextIndicator
} from '../src/api/indicator-context.mjs';

const defs=[
 ['mean',10],
 ['true',11],
 ['apogee',12],
 ['osc',13]
];

let checks=0;

for(let x=0;x<360;x+=0.25){
 for(const [key,id] of defs){

  const actual=resolveContextIndicator(
   key,{
    ephemeris:i=>{
     assert.equal(i,id);
     return x;
    }
   }
  );

  assert.equal(actual,x);

  for(const missing of [
   null,undefined,NaN,Infinity
  ]){
   assert.equal(
    resolveContextIndicator(key,{
     ephemeris:()=>missing
    }),
    null
   );
   checks++;
  }

  assert.equal(
   resolveContextIndicator(key,{
    ephemeris:()=>x+360
   }),
   x
  );

  checks+=3;
 }
}

console.log(
 'CLEAN-18D-04D2C PASS:',checks
);
