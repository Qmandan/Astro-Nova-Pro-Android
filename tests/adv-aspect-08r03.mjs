import assert from 'node:assert/strict';
import {ASPECT_CATALOG} from '../src/api/aspect-catalog.mjs';
import {selectedNatalAspects,selectedMatrixHit} from '../src/api/ring-data.mjs';
import {scanProfile} from '../src/api/aspect-scanner.mjs';
import {inspectIndicatorAspects} from '../src/api/aspect-inspector.mjs';
const catalog=ASPECT_CATALOG.filter(a=>a.coordinate==='longitude');
assert.equal(catalog.length,20);
let count=0;
for(const aspect of catalog){
 const policy={enabledAspects:Object.fromEntries(catalog.map(a=>[a.id,a.id===aspect.id])),aspects:{[aspect.id]:60}};
 for(const key of ['base:0','base:1','base:2','minor:test'])for(const speed of [-1,0,1])for(const delta of [0,0.5,1,1.01]){
  const a={key,x:0,speed},b={key:'base:4',x:aspect.angle===180?180-delta:aspect.angle+delta,speed:0};
  const expected=delta<=1;
  for(const [x,y] of [[a,b],[b,a]]){
   const rows=selectedNatalAspects([x,y],[],5,[0,60,90,120,180],policy);
   const matrix=selectedMatrixHit(x,y,5,[0,60,90,120,180],policy);
   const scan=scanProfile([x,y],[],5,policy);
   const card=inspectIndicatorAspects({target:y,base:[x],orb:5,policy});
   for(const [name,hit] of [['list',rows[0]],['matrix',matrix],['scanner',scan[0]],['card',card[0]]]){
    assert.equal(Boolean(hit),expected,`${aspect.id} ${key} ${speed} ${delta} ${name}`);
    if(hit)assert.equal(hit.angle,aspect.angle);
    count++;
   }
  }
 }
}
console.log('08R-03 PASS',count,'module checks');
