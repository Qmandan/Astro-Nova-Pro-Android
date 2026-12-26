import assert from 'node:assert/strict';
import {scanProfile} from '../src/api/aspect-scanner.mjs';
import fs from 'node:fs';
import vm from 'node:vm';

import {
 selectedIndicatorAspects,
 selectedMatrixHit
} from '../src/api/ring-data.mjs';

import {
 inspectIndicatorAspects
} from '../src/api/aspect-inspector.mjs';

import {
 createProfileStore
} from '../src/api/aspect-profile.mjs';

const runtime=fs.readFileSync(
 'src/web/runtime.html','utf8'
);

const start=runtime.indexOf(
 'function applyActiveAspectPolicy(policy)'
);

const end=runtime.indexOf(
 'async function openAspectProfiles()',start
);

assert.ok(start>=0&&end>start);

const inspector={
 hidden:false,
 innerHTML:'Old aspect results'
};

const minorCard={
 open:true,
 close(){
  this.open=false;
 }
};

const sun={
 key:'base:0',
 name:'Güneş',
 x:0
};

const juno={
 key:'minor:Juno',
 name:'Juno',
 x:122,
 extra:true
};

const angles=[0,60,90,120,180];

let renders=0;
let chart=[];
let matrix=null;
let card=[];
let scanner=[];

const ctx=vm.createContext({
 activeAspectPolicy:{},
 charts:[{}],

 $:id=>({
  inspector,
  minorCard
 })[id],

 render(){
  renders++;

  const policy=ctx.activeAspectPolicy;
  scanner=scanProfile([sun],[juno],3,policy);

  chart=selectedIndicatorAspects(
   [sun],[juno],3,angles,policy
  );

  matrix=selectedMatrixHit(
   sun,juno,3,angles,policy
  );

  card=inspectIndicatorAspects({
   target:juno,
   base:[sun],
   extras:[juno],
   orb:3,
   angles,
   policy
  });
 }
});

vm.runInContext(
 runtime.slice(start,end),ctx
);

let storage=null;

const store=createProfileStore({
 read:async()=>storage,
 write:async value=>{
  storage=structuredClone(value);
 }
});

await store.save({
 id:'wide',
 name:'Geniş orb',
 policy:{
  defaultOrbMinutes:180
 },
 custom:[]
});

await store.save({
 id:'narrow',
 name:'Dar orb',
 policy:{
  defaultOrbMinutes:60
 },
 custom:[]
});

async function activate(id){
 const state=await store.activate(id);

 const profile=state.profiles.find(
  p=>p.id===state.active
 );

 ctx.applyActiveAspectPolicy(
  profile.policy
 );
}

await activate('wide');

assert.equal(chart.length,1);
assert.ok(matrix);
assert.equal(card.length,1);
assert.equal(scanner.length,1);

assert.equal(inspector.hidden,true);
assert.equal(inspector.innerHTML,'');
assert.equal(minorCard.open,false);

inspector.hidden=false;
inspector.innerHTML='Old wide results';
minorCard.open=true;

await activate('narrow');

assert.equal(chart.length,0);
assert.ok(!matrix);
assert.equal(card.length,0);
assert.equal(scanner.length,0);

assert.equal(inspector.hidden,true);
assert.equal(inspector.innerHTML,'');
assert.equal(minorCard.open,false);

await activate('wide');

assert.equal(chart.length,1);
assert.ok(matrix);
assert.equal(card.length,1);
assert.equal(scanner.length,1);

assert.equal(renders,3);

assert.throws(()=>
 ctx.applyActiveAspectPolicy(null)
);

assert.throws(()=>
 ctx.applyActiveAspectPolicy([])
);

ctx.charts=null;

ctx.applyActiveAspectPolicy({});

assert.equal(renders,3);

assert.ok(runtime.includes(
 'applyActiveAspectPolicy(active.policy)'
));

assert.ok(runtime.includes(
 'applyActiveAspectPolicy(policy);'
));

console.log(
 'ADV-ASPECT-08G-4 PASS: profile synchronization'
);
