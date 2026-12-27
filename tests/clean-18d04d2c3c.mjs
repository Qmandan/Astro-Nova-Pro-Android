import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

import {
 isAsteroidSelected,
 setAsteroidSelection
} from '../src/api/asteroid-selection.mjs';

import {
 uranianScanBodies
} from '../www/app/calc/exact-core.mjs';

const html=fs.readFileSync(
 'src/web/runtime.html','utf8'
);

const start=html.indexOf(
 'function stableAsteroidIds(){'
);

const end=html.indexOf(
 'function minorInfo(i2) {',start
);

assert.ok(start>=0&&end>start);

const source=html.slice(start,end);

const built=[1,2,3,4,2060,5145,433,16];

const custom=[
 2575,7696,5361,223,8648,818,523
];

let checks=0;

for(let mask=0;mask<128;mask++){

 const context=vm.createContext({
  cfg:{uh:false},
  minorIds:[433,16],
  userBodies:custom.map(id=>({id,n:String(id)})),
  isAsteroidSelected,
  setAsteroidSelection
 });

 vm.runInContext(source,context);

 const ids=[...built,...custom];

 ids.forEach((id,index)=>{
  context.stableAsteroidSet(
   index,
   index<8||Boolean(mask&(1<<(index-8)))
  );
  context.stableUranianSet(
   index,
   index<8||Boolean(mask&(1<<(index-8)))
  );
 });

 const expected=ids.filter(
  (id,index)=>index<8||
   Boolean(mask&(1<<(index-8)))
 ).sort((a,b)=>a-b);

 for(let shift=0;shift<custom.length;shift++){

  const rotated=[
   ...custom.slice(shift),
   ...custom.slice(0,shift)
  ];

  for(const order of [
   rotated,
   [...rotated].reverse()
  ]){

   context.userBodies=order.map(
    id=>({id,n:String(id)})
   );

   const current=[
    ...context.stableAsteroidIds()
   ];

   const selected=current.filter(
    (id,index)=>
     context.stableAsteroidSelected(index)
   ).sort((a,b)=>a-b);

   assert.deepEqual(selected,expected);

   const settings=
    context.stableAsteroidScanSettings();

   const labels=[
    ...Array.from(
     {length:11},
     (_,i)=>'Planet '+i
    ),
    ...current.map(String)
   ];

   const scan=uranianScanBodies(
    [],
    settings,
    labels,
    built,
    context.userBodies
   );

   const scanIds=scan
    .filter(v=>v.asteroid)
    .map(v=>current[v.i-11])
    .sort((a,b)=>a-b);

   assert.deepEqual(scanIds,expected);

   checks+=2;

   const restored=JSON.parse(
    JSON.stringify(context.cfg)
   );

   context.cfg=restored;

   assert.deepEqual(
    current.filter(
     (id,index)=>
      context.stableAsteroidSelected(index)
    ).sort((a,b)=>a-b),
    expected
   );

   checks++;
  }
 }
}

const legacy=vm.createContext({
 cfg:{
  ast0:false,
  ast1:true,
  ast8:true,
  ast9:true
 },
 minorIds:[433,16],
 userBodies:custom.map(id=>({id})),
 isAsteroidSelected,
 setAsteroidSelection
});

vm.runInContext(source,legacy);

assert.equal(
 legacy.stableAsteroidSelected(0),false
);

assert.equal(
 legacy.stableAsteroidSelected(1),true
);

assert.equal(
 legacy.stableAsteroidSelected(8),false
);

assert.equal(
 legacy.stableAsteroidSelected(9),false
);

checks+=4;

console.log(
 'CLEAN-18D-04D2C3C PASS:',
 checks
);
