import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {r29AspectState} from '../www/app/calc/audit.mjs';
import {selectedNatalAspects} from '../src/api/ring-data.mjs';
import {formatNatalAngle,natalPolicy} from '../src/api/natal-aspects.mjs';
const runtime=readFileSync('src/web/runtime.html','utf8');
const source=runtime.slice(runtime.indexOf('    selectedAspects:()=>'),runtime.indexOf('    // Read only the original natal chart'));
const read=Function('r29AspectState','selectedNatalAspects','formatNatalAngle','natalPolicy',`
 const mode=0,natalReady=true,requireReady=()=>{},names=['A','B'],layerKeys=[];
 const drawOptions={orb:3},range=n=>Array.from({length:n},(_,i)=>i);
 return (points,all=[],activeAspectPolicy={})=>{
  const active=()=>points,collectNatalIndicators=()=>({all});
  return ({${source}}).selectedAspects();
 };
`)(r29AspectState,selectedNatalAspects,formatNatalAngle,natalPolicy);

// Solar Fire 9 User Guide, p. 413, single-chart motion.
// Synthetic speeds and orbs here are test inputs, not vendor defaults.
for(const key of ['ax29','ax30','vertex','east']){
 for(const [speed,phase] of [[1,'Yaklaşan'],[-1,'Uzaklaşan'],[0,'Bağıl durağan'],[null,'Hız yok']]){
  for(const supplied of [undefined,8]){
   const row=read([[0,speed]],[{key,name:key,x:91,speed:supplied}])[0];
   assert.equal(row[4],phase,key+' '+speed+': '+row[4]);
  }
 }
}
assert.equal(read([[0,1]],[{key:'minor:Juno',name:'Juno',x:91}])[0][4],'Hız yok');
assert.equal(read([[0,1]],[{key:'ax29',name:'ASC',x:90}])[0][4],'Kesin');
assert.equal(read([[359,1]],[{key:'ax30',name:'MC',x:0}])[0][4],'Yaklaşan');
assert.equal(read([[0,1],[91,2]])[0][4],'Uzaklaşan');
console.log('08R-01 single-chart phase 36 checks PASS');
