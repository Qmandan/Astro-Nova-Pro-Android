import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {describeStructuredCombination as describe} from '../src/api/axis-combination-editorial.mjs';
import {listPriorityIndicators,describePriorityCombination,priorityReferenceSources} from '../src/api/priority-interpretations.mjs';
import {synthesizePictureRows} from '../src/api/picture-symbolic-synthesis.mjs';
import {uranianPictureId} from '../src/api/uranian-symbolism-identity.mjs';
import {liveAxisSymbolism} from '../src/api/live-axis-symbolism.mjs';
const ids=listPriorityIndicators().map(v=>v.id);
assert.equal(ids.length,98);
for(const locale of ['tr','en']){
 const texts=new Set();
 for(let i=0;i<ids.length;i++)for(let j=i+1;j<ids.length;j++){
  const a=ids[i],b=ids[j],x=describe({focusId:a,components:[b],locale}),y=describe({focusId:b,components:[a],locale});
  assert.ok(x?.text&&x.notice&&x.formula);assert.equal(x.text,y.text);assert.equal(x.sourceStatus,'original-editorial');
  assert.equal(x.roles.length,2);texts.add(x.text);
 }
 assert.equal(texts.size,4753);
 // Cover every distinct focus and every possible unordered midpoint pair.
 let count=0;
 for(const focusId of ids)for(let i=0;i<ids.length;i++)for(let j=i+1;j<ids.length;j++){
  if([ids[i],ids[j]].includes(focusId))continue;
  const x=describe({kind:3,focusId,components:[ids[i],ids[j]],locale});
  assert.equal(x.roles[2].id,focusId);assert.ok(x.text);count++;
 }
 assert.equal(count,456288);
}
const focusId='planet:sun',a='asteroid:1',b='asteroid:3',c='planet:moon';
const set=[a,b,c];
for(const kind of [0,1,2,3,4,5]){
 const components=[0,2].includes(kind)?set:[a,b];
 const x=describe({kind,focusId,components});
 const id=uranianPictureId(kind,focusId,components);
 const out=synthesizePictureRows([{symbolismId:id,delta:.2,n:'picture'},{symbolismId:id,delta:2,n:'outside'}],{kind,focusId,focusLongitude:20,orbLimit:1,personalEntries:{1:'kişisel not'}});
 assert.equal(out.length,1);assert.equal(out[0].structuredEditorial.formula,x.formula);assert.equal(out[0].structuredEditorial.text,x.text);assert.equal(out[0].combinedInterpretation,null);
 assert.deepEqual(out[0].personal[0].keywords,['kişisel not']);
 assert.equal(out[0].structuredEditorial.sourceStatus,'original-editorial');
 if(kind!==1){const swapped=describe({kind,focusId,components:[b,a,...components.slice(2)]});assert.equal(x.text,swapped.text);}
}
assert.notEqual(describe({kind:0,focusId,components:[a,b,c]}).text,describe({kind:0,focusId,components:[c,b,a]}).text);
assert.notEqual(describe({kind:1,focusId,components:[a,b]}).text,describe({kind:1,focusId,components:[b,a]}).text);
for(const input of [{kind:'3',focusId,components:[a,b]},{kind:3,focusId,components:[a,a]},{kind:3,focusId,components:[a,'unknown']},{focusId,components:[focusId]}])assert.equal(describe(input),null);
const points=[{symbolismId:focusId,n:'Güneş',x:20},{symbolismId:a,n:'Ceres',x:10},{symbolismId:b,n:'Juno',x:30},{symbolismId:c,n:'Ay',x:20}];
const live=liveAxisSymbolism({points,focusId,dial:90,orb:1,personalEntries:{1:'kişisel not'}});
assert.ok(live.rows.some(r=>r.symbolicSynthesis.structuredEditorial?.kind===3));
assert.ok(live.rows.some(r=>r.symbolicSynthesis.structuredEditorial?.kind==='pair'));
for(const path of ['src/web/runtime.html','www/runtime.html']){
 const s=fs.readFileSync(path,'utf8'),start=s.indexOf('function priorityLibraryResult('),end=s.indexOf('function bindPriorityLibrary(',start);
 const fn=vm.runInNewContext(s.slice(start,end)+'\npriorityLibraryResult',{describeStructuredCombination:describe,describePriorityCombination,priorityReferenceSources,readPersonalPictureEntries:()=>({}),esc:String,head:String,para:String,note:String,table:(h,r)=>r.join('\n')});
 const result=fn(listPriorityIndicators(),focusId,[a,b]);
 assert.ok(result.includes('Bileşik editoryal yorum')&&result.includes(describe({kind:3,focusId,components:[a,b]}).text));
 assert.ok(s.includes('row.symbolicSynthesis.structuredEditorial.text')&&s.includes('r.structuredEditorial.text'));
}
console.log('CLEAN-18D-04D7H5B18 PASS: 4753 unique pairs and 456288 focus-midpoint combinations per locale; all 6 picture kinds, live axis, personal notes, UI and source separation');
