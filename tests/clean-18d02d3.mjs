import assert from 'node:assert/strict';
import {performance} from 'node:perf_hooks';
import {r40Patterns}
 from '../www/app/calc/audit.mjs';

const norm=x=>((x%360)+360)%360;

function distance(a,b){
 const d=Math.abs(norm(a)-norm(b));
 return Math.min(d,360-d);
}

let seed=987654321;

const random=()=>{
 seed=(Math.imul(seed,1664525)+1013904223)>>>0;
 return seed/4294967296;
};

let scenarios=0;
let checks=0;
let totalPatterns=0;

for(const n of [10,30,60,98,196]){
 for(const layout of [
  'uniform','random','cluster'
 ]){
  const points=Array.from(
   {length:n},(_,i)=>({
    track:i%2,
    i,
    x:layout==='uniform'?
     i*360/n:
     layout==='random'?
      random()*360:
      i<12?45+i*0.08:random()*360
   })
  );

  for(const mixed of [false,true]){
   const orb=1;
   const start=performance.now();

   const rows=r40Patterns(
    points,orb,true,mixed
   );

   const elapsed=performance.now()-start;

   assert.equal(
    new Set(rows.map(q=>q.key)).size,
    rows.length
   );

   checks++;

   for(const row of rows){
    const count=row.points.length;

    assert.ok(count>=3);

    assert.equal(
     row.edges.length,
     count*(count-1)/2
    );

    const ids=row.points.map(
     q=>q.track+':'+q.i
    );

    assert.equal(
     new Set(ids).size,count
    );

    if(mixed){
     assert.equal(
      new Set(row.points.map(
       q=>q.track
      )).size,2
     );

     checks++;
    }

    checks+=3;

    for(const point of row.points){
     assert.ok(points.includes(point));
     checks++;
    }

    const pairs=new Set();

    for(const edge of row.edges){
     const i=row.points.indexOf(edge.a);
     const j=row.points.indexOf(edge.b);

     assert.ok(i>=0&&j>=0&&i!==j);

     const key=[
      Math.min(i,j),Math.max(i,j)
     ].join(':');

     assert.ok(!pairs.has(key));
     pairs.add(key);

     const actual=distance(
      edge.a.x,edge.b.x
     );

     const ideal=distance(
      row.ideal[i],row.ideal[j]
     );

     const error=Math.abs(actual-ideal);

     assert.ok(
      Math.abs(edge.actual-actual)<1e-9
     );

     assert.ok(
      Math.abs(edge.angle-ideal)<1e-9
     );

     assert.ok(
      Math.abs(edge.orb-error)<1e-9
     );

     assert.equal(edge.limit,orb);

     assert.ok(error<=orb+1e-9);

     checks+=7;
    }

    const maxError=Math.max(
     ...row.edges.map(q=>q.orb)
    );

    assert.equal(row.error,maxError);
    checks++;
   }

   totalPatterns+=rows.length;
   scenarios++;

   console.log(JSON.stringify({
    n,layout,mixed,
    patterns:rows.length,
    ms:Number(elapsed.toFixed(2))
   }));
  }
 }
}

assert.equal(scenarios,30);

console.log(
 'CLEAN-18D-02D4 PASS:',checks
);

console.log('Scenarios:',scenarios);
console.log('Patterns:',totalPatterns);
