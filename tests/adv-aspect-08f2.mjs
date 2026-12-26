import {natalPolicy} from '../src/api/natal-aspects.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

import {
 inspectIndicatorAspects
} from '../src/api/aspect-inspector.mjs';

const runtime=fs.readFileSync(
 'src/web/runtime.html','utf8'
);

const start=runtime.indexOf(
 'function formatInspectorOrb(minutes)'
);

const end=runtime.indexOf(
 'function showLayerPoint(i2)',
 start
);

assert.ok(start>=0&&end>start);

const natal=Array.from(
 {length:11},()=>[null]
);

natal[0]=[0];
natal[1]=[62];

const extras=Array.from(
 {length:88},
 (_,i)=>({
  key:'minor:'+i,
  name:'Asteroid '+i,
  x:120
 })
);

const ctx=vm.createContext({
 charts:[{test:natal}],
 E2:'test',
 p:{birthTimeStatus:'Biliniyor'},
 chartDisplayTimeFilter:x=>x,
 range:n=>Array.from(
  {length:n},(_,i)=>i
 ),
 names:['Güneş','Ay'],
 natalPolicy,layerKeys:[],
 drawOptions:{extras:true},
 orb:3,
 activeAspectPolicy:{},
 collectNatalIndicators:()=>({
  all:extras
 }),
 inspectIndicatorAspects,
 esc:x=>String(x)
});

vm.runInContext(
 runtime.slice(start,end),ctx
);

const target={
 key:'minor:target',
 name:'Juno',
 x:120
};

let rows=ctx.natalInspectorRows(target);

assert.equal(rows.length,90);

assert.ok(
 rows.some(r=>r.id==='minor:87')
);

ctx.layerKeys=['hide0'];

rows=ctx.natalInspectorRows(target);

assert.equal(rows.length,89);

assert.ok(
 !rows.some(r=>r.id==='base:0')
);

ctx.drawOptions.extras=false;

assert.equal(
 ctx.natalInspectorRows(target).length,1
);

ctx.activeAspectPolicy={
 defaultOrbMinutes:60
};

assert.equal(
 ctx.natalInspectorRows(target).length,0
);

assert.equal(
 ctx.formatInspectorOrb(90),"1°30′"
);

assert.equal(
 ctx.formatInspectorOrb(0),"0°00′"
);

assert.ok(
 ctx.natalInspectorHTML({
  ...target,x:null
 }).includes('Konum verisi')
);

assert.ok(
 runtime.includes('natalInspectorHTML(v)')
);

assert.ok(
 runtime.includes(
  'minorNatalInspectorHTML(i2,v,n2?.[0],n2?.[1])'
 )
);

console.log('ADV-ASPECT-08F-2 PASS');

let captured;
ctx.minorIndicatorAt=()=> 'minor:test';
ctx.minorIdentityNames=()=> [];
ctx.natalInspectorHTML=point=>{captured=point;return '';};
for(const speed of [1,-1,0,undefined,NaN]){
 ctx.minorNatalInspectorHTML(17,{name:'Juno'},120,speed);
 assert.equal(captured.x,120);
 assert.equal(captured.speed,Number.isFinite(speed)?speed:undefined);
}
console.log('08R-04 SPEED TRANSFER PASS');
