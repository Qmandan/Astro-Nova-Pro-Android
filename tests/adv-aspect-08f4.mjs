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
 'function planetNatalInspectorHTML(index)'
);

const end=runtime.indexOf(
 'function inspectPoint(i2)',start
);

assert.ok(start>=0&&end>start);

let calls=0;

const natal=Array.from(
 {length:11},(_,i)=>[i*30]
);

const ctx=vm.createContext({
 charts:[{test:natal}],
 E2:'test',
 mode:0,
 stacked:()=>false,
 p:{birthTimeStatus:'Biliniyor'},
 chartDisplayTimeFilter:x=>x,
 names:['Güneş','Ay'],
 natalInspectorHTML:target=>{
  calls++;
  assert.equal(target.key,'base:0');
  assert.equal(target.x,0);
  return '<table>Ortak açılar</table>';
 }
});

vm.runInContext(
 runtime.slice(start,end),ctx
);

assert.ok(
 ctx.planetNatalInspectorHTML(0)
 .includes('Ortak açılar')
);

assert.equal(calls,1);

for(const mode of [1,2,3]){
 ctx.mode=mode;

 assert.equal(
  ctx.planetNatalInspectorHTML(0),''
 );
}

ctx.mode=0;
ctx.stacked=()=>true;

assert.equal(
 ctx.planetNatalInspectorHTML(0),''
);

ctx.stacked=()=>false;

for(const index of [-1,11,17,1.5]){
 assert.equal(
  ctx.planetNatalInspectorHTML(index),''
 );
}

natal[0]=[null];

assert.equal(
 ctx.planetNatalInspectorHTML(0),''
);

assert.equal(calls,1);

const sun={
 key:'base:0',
 name:'Güneş',
 x:0
};

const moon={
 key:'base:1',
 name:'Ay',
 x:90
};

const juno={
 key:'minor:Juno',
 name:'Juno',
 x:122
};

const star={
 key:'star:Regulus',
 name:'Regulus',
 x:0.5
};

const input={
 target:sun,
 base:[sun,moon],
 extras:[juno,star],
 orb:3
};

let rows=inspectIndicatorAspects(input);

assert.equal(rows.length,3);

assert.ok(rows.some(r=>
 r.id===moon.key&&r.angle===90
));

assert.ok(rows.some(r=>
 r.id===juno.key&&r.angle===120
));

assert.ok(rows.some(r=>
 r.id===star.key&&r.orbMinutes===60
));

rows=inspectIndicatorAspects({
 ...input,
 policy:{
  bodies:{
   'minor:Juno':{orbMinutes:60}
  }
 }
});

assert.equal(rows.length,2);

assert.ok(
 !rows.some(r=>r.id===juno.key)
);

assert.ok(
 runtime.includes(
  'box2.innerHTML+=planetNatalInspectorHTML(i2)'
 )
);

console.log('ADV-ASPECT-08F-4 PASS');
