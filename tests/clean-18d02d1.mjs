import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {performance} from 'node:perf_hooks';
import {r40Patterns}
 from '../www/app/calc/audit.mjs';

const path='www/app/calc/audit.mjs';
const source=fs.readFileSync(path,'utf8');

const start=source.indexOf(
 'function r40Patterns('
);

const end=source.indexOf(
 'function r29Patterns(',start
);

assert.ok(start>=0&&end>start);

// Eski uzaklik hesabini geri kur.
const current=source.slice(start,end);

const a=current.indexOf('distCache=new Map(),');
const b=current.indexOf('},match=',a);

assert.ok(a>=0&&b>a);

const original=current.slice(0,a)+
 'dist=(a,b)=>r29Dist(a.x,b.x),match='+
 current.slice(b+'},match='.length);

// Ayni modulun diger fonksiyonlari korunur.
const baseline=source.slice(0,start)+
 original+source.slice(end);

const temp='www/app/calc/.clean18-baseline.mjs';

let old;
try{
 fs.writeFileSync(temp,baseline);
 old=(await import(
  '../'+temp
 )).r40Patterns;
}finally{
 fs.rmSync(temp,{force:true});
}

let seed=123456789;
const random=()=>{
 seed=(Math.imul(seed,1664525)+1013904223)>>>0;
 return seed/4294967296;
};

let checks=0;
let before=0;
let after=0;

for(const n of [10,20,40,60,98]){
 for(let d=0;d<6;d++){
  const points=Array.from(
   {length:n},(_,i)=>({
    track:i%2,
    i,
    x:random()*360
   })
  );

  for(const mixed of [false,true]){
   const orb=d%2?3:1;
   const modern=d%3!==0;

   let t=performance.now();

   const expected=old(
    points,orb,modern,mixed
   );

   before+=performance.now()-t;

   t=performance.now();

   const actual=r40Patterns(
    points,orb,modern,mixed
   );

   after+=performance.now()-t;

   assert.deepEqual(actual,expected);
   checks++;
  }
 }
}

console.log(
 'CLEAN-18D-02D1 PASS:',checks
);

console.log(
 'Baseline ms:',before.toFixed(2)
);

console.log(
 'Optimized ms:',after.toFixed(2)
);

console.log(
 'Ratio:',(before/Math.max(after,0.001)).toFixed(3)
);
