import assert from 'node:assert/strict';

import {
 analyzeAxisMidpoints
} from '../src/api/axis-midpoints.mjs';

import {
 prepareMidpointRows,
 uranianFocusFilter
} from '../src/web/app/calc/midpoints.mjs';

let checks=0;
let scenarios=0;

function check(v){
 assert.ok(v);
 checks++;
}

for(const dial of [360,90,45,22.5]){
 for(let anchor=0;anchor<360;anchor+=10){
  for(const orb of [0,0.1,0.5,1]){

   const points=[
    {id:'focus',x:anchor}
   ];

   for(let i=0;i<12;i++){
    points.push({
     id:'p'+i,
     name:'Same display name',
     x:(anchor+i*17.5)%360
    });
   }

   const result=analyzeAxisMidpoints({
    points,focusId:'focus',dial,orb
   });

   const expected=uranianFocusFilter(
    prepareMidpointRows(
     points.slice(1).map(p=>({
      n:p.id,x:p.x
     })),
     [],anchor,dial,orb
    ),0,orb
   );

   const key=(ids,branch)=>
    JSON.stringify([
     [...ids].sort(),branch
    ]);

   const actualKeys=result.midpoints.map(
    r=>key(
     r.components.map(p=>p.id),
     r.branch
    )
   ).sort();

   const expectedKeys=expected.map(
    r=>key(r.components,r.branch)
   ).sort();

   assert.deepEqual(actualKeys,expectedKeys);
   checks++;

   check(result.arms.length===4);

   for(const row of result.midpoints){
    check(row.orb<=orb+1e-10);

    check(row.components.length===2);

    check(row.components.every(
     p=>p.id!=='focus'
    ));

    const ref=expected.find(r=>
     key(r.components,r.branch)===
     key(
      row.components.map(p=>p.id),
      row.branch
     )
    );

    check(!!ref);

    check(Math.abs(
     row.orb-Math.abs(ref.gap)
    )<1e-9);

    check(row.kind===ref.focusKind);

    check(row.midpoint===ref.mid);
   }

   for(let i=1;i<result.midpoints.length;i++)
    check(
     result.midpoints[i-1].orb<=
     result.midpoints[i].orb
    );

   scenarios++;
  }
 }
}

const wrap=analyzeAxisMidpoints({
 points:[
  {id:'focus',x:0},
  {id:'a',x:359},
  {id:'b',x:1},
  {id:'invalid',x:NaN}
 ],
 focusId:'focus',
 dial:360,
 orb:0
});

check(wrap.midpoints.length===1);
check(wrap.midpoints[0].midpoint===0);
check(wrap.midpoints[0].orb===0);

const equal=analyzeAxisMidpoints({
 points:[
  {id:'a',x:0},
  {id:'b',x:180}
 ],
 anchor:90,
 dial:360,
 orb:0
});

check(equal.midpoints.length===1);
check(equal.midpoints[0].equal===true);

console.log('SCENARIOS:',scenarios);
console.log('CHECKS:',checks);
console.log('CLEAN-18D-04D6C PASS');
