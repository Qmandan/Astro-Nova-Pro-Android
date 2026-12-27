import assert from 'node:assert/strict';
import {performance} from 'node:perf_hooks';

import {
 analyzeAxisPictures
} from '../src/api/axis-pictures.mjs';

import {
 collectAxisRelations
} from '../src/api/axis-relations.mjs';

import {
 prepareAxisPriority
} from '../src/api/axis-priority.mjs';

import {
 prepareAxisInterpretation
} from '../src/api/axis-interpretation.mjs';

let checks=0;
let scenarios=0;

function check(value){
 assert.ok(value);
 checks++;
}

function makePoints(count,seed){
 let state=seed>>>0;

 function random(){
  state=(
   Math.imul(state,1664525)+1013904223
  )>>>0;

  return state/4294967296;
 }

 return Array.from(
  {length:count},(_,i)=>({
   id:i===0?'focus':'point:'+i,
   name:i===0?'Focus':'Point '+i,
   category:i<12?'planet':'asteroid',
   x:random()*360
  })
 );
}

function run(points,orb){
 const analyses=[360,90,45,22.5]
  .map(dial=>analyzeAxisPictures({
   points,
   focusId:'focus',
   dial,
   orb
  }));

 const relations=collectAxisRelations(
  analyses
 );

 const priority=prepareAxisPriority(
  analyses
 );

 const output=prepareAxisInterpretation(
  analyses
 );

 check(output.total===priority.included);

 check(
  relations.length===priority.total
 );

 check(output.sourcedCount===0);
 check(output.personalCount===0);

 check(
  new Set(
   output.rows.map(r=>r.relationId)
  ).size===output.total
 );

 const known=new Set(
  points.map(p=>p.id)
 );

 for(let i=0;i<output.rows.length;i++){
  const row=output.rows[i];

  check(row.rank===i+1);

  check(
   row.mathematical.bestOrb<=orb+1e-10
  );

  check(row.status==='uninterpreted');

  check(
   row.mathematical.pointIds.every(
    id=>known.has(id)
   )
  );

  check(row.sourced.length===0);
  check(row.personal.length===0);

  const observations=
   row.mathematical.observations;

  check(observations.length>0);

  check(
   row.mathematical.bestOrb===
   Math.min(...observations.map(
    o=>o.orb
   ))
  );

  if(i>0)
   check(
    output.rows[i-1]
     .mathematical.bestOrb<=
    row.mathematical.bestOrb
   );
 }

 return {
  analyses,
  output
 };
}

console.log('INTEGRATION TEST');

for(const count of [12,24]){
 for(const seed of [1,17,83,1983]){
  for(const orb of [0.1,0.5,1]){
   const points=makePoints(
    count,seed
   );

   const result=run(points,orb);

   const repeated=
    prepareAxisInterpretation([
     ...result.analyses,
     ...result.analyses
    ]);

   assert.deepEqual(
    repeated,result.output
   );

   checks++;
   scenarios++;
  }
 }
}

console.log('PERFORMANCE TEST');

for(const count of [12,24,48,96]){
 const points=makePoints(
  count,1983
 );

 if(global.gc)global.gc();

 const before=process.memoryUsage()
  .heapUsed;

 const start=performance.now();

 const result=run(points,0.1);

 const elapsed=performance.now()-start;

 const after=process.memoryUsage()
  .heapUsed;

 const raw=result.analyses.reduce(
  (sum,a)=>sum+
   a.contacts.length+
   a.midpoints.length+
   a.pictures.length,
  0
 );

 console.log(JSON.stringify({
  points:count,
  dialCount:4,
  orb:0.1,
  rawRelations:raw,
  uniqueRelations:result.output.total,
  elapsedMs:Math.round(elapsed),
  heapDeltaMB:Number(
   ((after-before)/1048576)
    .toFixed(2)
  )
 }));

 scenarios++;
}

console.log('SCENARIOS:',scenarios);
console.log('CHECKS:',checks);
console.log('CLEAN-18D-04D6H PASS');
