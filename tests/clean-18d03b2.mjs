import assert from 'node:assert/strict';

import {positionalPairs}
 from '../src/api/ring-data.mjs';

import {shortArcMidpoint}
 from '../www/app/calc/indicator-engine.mjs';

const norm=x=>((x%360)+360)%360;

function distance(a,b){
 const d=Math.abs(norm(a)-norm(b));
 return Math.min(d,360-d);
}

let checks=0;
let totalPairs=0;

for(const n of [2,10,30,60,98,196]){
 for(let shift=0;shift<360;shift+=15){
  const points=Array.from(
   {length:n},(_,i)=>({
    key:'point:'+i,
    name:i%2?'Juno':'Test',
    x:i%13===12?
     null:norm(i*17.35+shift)
   })
  );

  const rows=positionalPairs(points);

  assert.equal(rows.length,n*(n-1)/2);
  checks++;

  const seen=new Set();

  for(const row of rows){
   const {a,b,distance:d}=row;

   assert.notEqual(a.key,b.key);

   const key=[a.key,b.key]
    .sort().join('|');

   assert.ok(!seen.has(key));
   seen.add(key);

   checks+=2;

   if(!Number.isFinite(a.x)||
      !Number.isFinite(b.x)){
    assert.equal(d,null);
    assert.equal(
     shortArcMidpoint(a.x,b.x),null
    );

    checks+=2;
    continue;
   }

   const expected=distance(a.x,b.x);

   assert.ok(
    Math.abs(d-expected)<1e-9
   );

   const m=shortArcMidpoint(a.x,b.x);

   if(Math.abs(expected-180)<=1e-10){
    assert.equal(m,null);
    checks++;
   }else{
    assert.ok(Number.isFinite(m));
    assert.ok(m>=0&&m<360);

    assert.ok(
     Math.abs(
      distance(a.x,m)-expected/2
     )<1e-9
    );

    assert.ok(
     Math.abs(
      distance(b.x,m)-expected/2
     )<1e-9
    );

    const opposite=norm(m+180);

    assert.ok(
     Math.abs(distance(m,opposite)-180)
      <1e-9
    );

    checks+=5;
   }

   checks++;
  }

  totalPairs+=rows.length;
 }
}

for(let d=0;d<360;d++){
 assert.equal(
  shortArcMidpoint(d,norm(d+180)),
  null
 );

 assert.equal(
  shortArcMidpoint(d,d),d
 );

 assert.equal(
  shortArcMidpoint(
   norm(d-10),norm(d+10)
  ),d
 );

 checks+=3;
}

for(const x of [null,undefined,NaN,Infinity]){
 assert.equal(shortArcMidpoint(x,10),null);
 assert.equal(shortArcMidpoint(10,x),null);
 checks+=2;
}

console.log(
 'CLEAN-18D-03B2 PASS:',checks
);

console.log('Pairs:',totalPairs);
