import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

import {
 birthTimeStatus,
 chartDisplayTimeFilter
} from '../src/web/app/calc/birth-time-policy.mjs';

const source=fs.readFileSync(
 'src/web/runtime.html','utf8'
);

const start=source.indexOf(
 'function r29PatternScreen('
);
const end=source.indexOf(
 'function timeLordScreen(',start
);

assert.ok(start>=0&&end>start);

let captured;
let calls=[];
let checks=0;

const sandbox={
 cfg:{pattern:3,patternFamily:2},
 p:{
  lat:38.46,lon:27.11,
  h:'Placidus',
  transit:'10.05.2026',
  place:'Izmir',
  birthTimeStatus:'Biliniyor'
 },
 birthTimeStatus,
 chartDisplayTimeFilter,
 range:n=>Array.from({length:n},(_,i)=>i),
 box:()=>'',
 choose:()=>'',
 inp:()=>'',
 para:()=>'',
 esc:x=>x,
 stampUTC:x=>String(x),
 L:a=>a.map(q=>q?.[0]??null),
 calc:(epoch,engine)=>{
  calls.push([epoch,engine]);
  return Array.from(
   {length:31},
   (_,i)=>[(epoch+i)%360,1]
  );
 },
 studioStack:(views)=>{
  captured=views;
  return '';
 }
};

vm.createContext(sandbox);
vm.runInContext(source.slice(start,end),sandbox);

for(let d=0;d<120;d++){
 for(const kind of [2,3,4]){
  for(const engine of [0,1]){
   for(const status of [
    'Biliniyor','Bilinmiyor'
   ]){
    sandbox.cfg.pattern=kind;
    sandbox.p.birthTimeStatus=status;

    const J=2445464+d;
    const T=2461000+d;
    const progress=J+43;
    const solar=T+10;
    const lunar=T+20;

    const retCalls=[];
    const ret=i=>{
     retCalls.push(i);
     return i===0?solar:lunar;
    };

    const expected=kind===2?
     progress:kind===3?solar:lunar;

    calls=[];
    captured=null;

    sandbox.r29PatternScreen(
     J,T,[],[],engine,ret,progress
    );

    assert.equal(captured.length,1);

    const layer=captured[0];

    assert.equal(layer.epoch,expected);
    assert.equal(layer.engine,engine);
    assert.equal(layer.lat,38.46);
    assert.equal(layer.lon,27.11);
    assert.equal(layer.house,'Placidus');
    assert.equal(layer.timeStatus,status);

    assert.deepEqual(calls,[
     [expected,engine]
    ]);

    assert.deepEqual(
     retCalls,kind===2?[]:[kind-3]
    );

    for(let i=0;i<31;i++){
     const x=status==='Bilinmiyor'&&i>=17?
      null:(expected+i)%360;

     assert.equal(layer.v[i],x);
     checks++;
    }

    checks+=9;
   }
  }
 }
}

console.log(
 'CLEAN-18D-02C3B PASS:',checks
);
