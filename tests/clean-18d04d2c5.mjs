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

const ids=[...built,...custom];

let checks=0;

function createContext(){
 const context=vm.createContext({
  cfg:{ua:true,uh:false},
  minorIds:[433,16],
  userBodies:custom.map(
   id=>({id,n:String(id)})
  ),
  isAsteroidSelected,
  setAsteroidSelection
 });

 vm.runInContext(source,context);

 return context;
}

function sorted(values){
 return Array.from(values).sort((a,b)=>a-b);
}

function currentIds(c){
 return Array.from(c.stableAsteroidIds());
}

function normal(c){
 return sorted(
  currentIds(c).filter(
   (id,i)=>c.stableAsteroidSelected(i)
  )
 );
}

function uranian(c){
 const current=currentIds(c);

 return sorted(
  Array.from(
   c.stableUranianSelection(current.length),
   i=>current[i]
  )
 );
}

function scan(c){
 const current=currentIds(c);

 const labels=[
  ...Array.from(
   {length:11},(_,i)=>'Planet '+i
  ),
  ...current.map(String)
 ];

 return sorted(
  uranianScanBodies(
   [],
   c.stableAsteroidScanSettings(),
   labels,
   built,
   c.userBodies
  ).filter(v=>v.asteroid)
   .map(v=>current[v.i-11])
 );
}

for(let a=0;a<128;a++){
 for(let u=0;u<128;u++){

  const c=createContext();

  ids.forEach((id,i)=>{
   c.stableAsteroidSet(
    i,i<8||Boolean(a&(1<<(i-8)))
   );

   c.stableUranianSet(
    i,i<8||Boolean(u&(1<<(i-8)))
   );
  });

  const expectedA=sorted(
   ids.filter(
    (id,i)=>i<8||
     Boolean(a&(1<<(i-8)))
   )
  );

  const expectedU=sorted(
   ids.filter(
    (id,i)=>i<8||
     Boolean(u&(1<<(i-8)))
   )
  );

  assert.deepEqual(normal(c),expectedA);
  assert.deepEqual(uranian(c),expectedU);
  assert.deepEqual(scan(c),expectedU);

  checks+=3;

  c.userBodies.reverse();

  c.cfg=JSON.parse(JSON.stringify(c.cfg));

  assert.deepEqual(normal(c),expectedA);
  assert.deepEqual(uranian(c),expectedU);
  assert.deepEqual(scan(c),expectedU);

  checks+=3;

  for(const mode of ['none','all','default']){

   c.stableUranianSelection(ids.length,mode);

   const expected=mode==='none'
    ?[]
    :mode==='all'
     ?sorted(ids)
     :sorted(built);

   assert.deepEqual(normal(c),expectedA);
   assert.deepEqual(uranian(c),expected);
   assert.deepEqual(scan(c),expected);

   checks+=3;
  }
 }
}

const c=createContext();

c.stableUranianSet(9,true);
c.stableAsteroidSet(9,false);

assert.equal(c.stableUranianSelected(9),true);
assert.equal(c.stableAsteroidSelected(9),false);

c.userBodies=c.userBodies.filter(
 v=>v.id!==7696
);

c.stableUranianSelection(
 currentIds(c).length,'none'
);

c.userBodies.push({id:7696,n:'Liebe'});

assert.equal(
 c.stableUranianSelected(
  currentIds(c).indexOf(7696)
 ),false
);

checks+=3;

console.log(
 'CLEAN-18D-04D4D2C5 PASS:',
 checks
);
