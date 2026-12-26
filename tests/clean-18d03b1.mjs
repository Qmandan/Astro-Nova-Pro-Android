import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const source=fs.readFileSync(
 'src/web/runtime.html','utf8'
);

const start=source.indexOf(
 'technicalData:kind=>{'
);

const end=source.indexOf(
 'const degrees=',start
);

assert.ok(start>=0&&end>start);

const block=source.slice(start,end)
 .replace('technicalData:kind=>{','');

let calls=0;

const sandbox={
 requireReady:()=>{},
 chartDisplayTimeFilter:a=>a,
 charts:[[[[10,1]]]],
 E2:0,
 p:{birthTimeStatus:'Biliniyor'},
 dates:[2451545],
 glyph:[],
 names:[],
 layerKeys:['minor:Juno','hyp0'],
 natalReady:true,
 collectNatalIndicators:keys=>{
  calls++;

  assert.equal(keys.has('minor:Juno'),true);
  assert.equal(keys.has('hyp0'),true);

  return {all:[
   {key:'minor:Juno',name:'Juno',x:25},
   {key:'hyp0',name:'Cupido',x:45}
  ]};
 }
};

vm.createContext(sandbox);

const run=vm.runInContext(
 '(function(){'+block+'return extras;})',
 sandbox
);

let checks=0;

for(const mode of [0,1,2]){
 for(const visible of [true,false]){
  for(const ready of [true,false]){
   sandbox.mode=mode;
   sandbox.drawOptions={extras:visible};
   sandbox.natalReady=ready;

   calls=0;

   const result=run();

   assert.equal(result.length,ready?2:0);
   assert.equal(calls,ready?1:0);

   checks+=2;

   if(ready){
    assert.equal(result[0].x,25);
    assert.equal(result[1].x,45);
    checks+=2;
   }
  }
 }
}

console.log(
 'CLEAN-18D-03B1 PASS:',checks
);
