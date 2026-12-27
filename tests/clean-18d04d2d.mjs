import assert from 'node:assert/strict';
import {
 resolveContextIndicator
} from '../src/api/indicator-context.mjs';

const norm=x=>((x%360)+360)%360;

function midpoint(a,b){
 return norm(a+(norm(b-a+180)-180)/2);
}

const ids=[
 ...Array.from({length:11},(_,i)=>i),
 29,30
];

let checks=0;

for(let x=0;x<360;x+=0.5){

 const positions=Array.from(
  {length:31},
  (_,i)=>norm(x+i*13.25)
 );

 for(let i=0;i<12;i++){
  assert.equal(
   resolveContextIndicator(
    'cusp'+i,{positions}
   ),
   positions[17+i]
  );
  checks++;
 }

 for(let a=0;a<ids.length;a++){
  for(let b=a+1;b<ids.length;b++){

   const i=ids[a];
   const j=ids[b];

   const key=i===29&&j===30?
    'midACMC':'mid'+i+'-'+j;

   const actual=resolveContextIndicator(
    key,{positions,midpoint}
   );

   assert.equal(
    actual,
    midpoint(positions[i],positions[j])
   );

   assert.ok(actual>=0&&actual<360);

   const missing=positions.slice();
   missing[i]=null;

   assert.equal(
    resolveContextIndicator(
     key,{
      positions:missing,
      midpoint
     }
    ),
    null
   );

   checks+=3;
  }
 }
}

console.log(
 'CLEAN-18D-04D2D PASS:',checks
);
