import assert from 'node:assert/strict';

import {
 analyzeAxisPictures
} from '../src/api/axis-pictures.mjs';

import {
 uranianPictureRows
} from '../src/web/app/calc/pictures.mjs';

let checks=0;
let scenarios=0;

for(const dial of [360,90,45,22.5]){
 for(const anchor of [0,30,90,179,359]){
  for(const orb of [0,0.1,0.5,1]){
   const points=[
    {id:'focus',name:'Focus',x:anchor}
   ];

   for(let i=0;i<12;i++)
    points.push({
     id:'p'+i,
     name:'Same name',
     x:(anchor+i*22.5)%360
    });

   const kinds=[0,1,2,3,4,5];

   const result=analyzeAxisPictures({
    points,focusId:'focus',dial,orb
   },{kinds});

   const list=points.map((p,i)=>({
    n:'P'+i,x:p.x
   }));

   for(const kind of kinds){
    const expected=uranianPictureRows(
     list,list[0],[],dial,orb,kind,0
    );

    const actual=result.pictures.filter(
     p=>p.kind===kind
    );

    assert.equal(
     actual.length,expected.count
    );
    checks++;

    assert.equal(
     result.counts[kind],expected.count
    );
    checks++;

    for(const row of expected.rows){
     assert.ok(actual.some(p=>
      p.rawFormula===row.n&&
      p.orb===Math.abs(row.delta)
     ));
     checks++;
    }
   }

   for(const row of result.pictures){
    assert.ok(row.orb<=orb+1e-10);
    assert.ok(row.components.every(Boolean));
    checks+=2;
   }

   scenarios++;
  }
 }
}

const dense=Array.from(
 {length:20},(_,i)=>({
  id:'dense:'+i,
  name:'Dense '+i,
  x:0
 })
);

const result=analyzeAxisPictures({
 points:dense,
 focusId:'dense:0',
 dial:90,
 orb:0
},{kinds:[0]});

assert.equal(
 result.pictures.length,2907
);

assert.equal(result.counts[0],2907);

const legacy=uranianPictureRows(
 dense.map(p=>({n:p.id,x:p.x})),
 {n:'dense:0',x:0},
 [],90,0,0,0
);

assert.equal(legacy.rows.length,200);
assert.equal(legacy.count,2907);

console.log('SCENARIOS:',scenarios);
console.log('CHECKS:',checks+4);
console.log('UNCAPPED PICTURES:',2907);
console.log('LEGACY DISPLAY LIMIT:',200);
console.log('CLEAN-18D-04D6D PASS');
