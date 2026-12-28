import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
for(const base of ['src','www']){
 const api=await import('../'+base+'/api/uranian-evidence.mjs');
 const view=await import('../'+base+'/api/uranian-evidence-view.mjs');
 const {liveAxisSymbolism}=await import('../'+base+'/api/live-axis-symbolism.mjs');
 const {synthesizePictureRows}=await import('../'+base+'/api/picture-symbolic-synthesis.mjs');
 const {uranianPictureId}=await import('../'+base+'/api/uranian-symbolism-identity.mjs');
 const {priorityReferenceSources}=await import('../'+base+'/api/priority-interpretations.mjs');
 for(const locale of ['tr','en']){
 const items=api.catalog(locale);
 assert.equal(new Set(items.map(v=>v.id)).size,106);
 assert.equal(api.search('',locale,'minor').length,88);
 assert.equal(api.search('',locale,'web').length,11);
 assert.equal(api.search('',locale,'uranian').length,8);
 assert.equal(api.search('',locale,'pending').length,0);
 let pairs=0;
 for(const [i,v] of items.entries()){
  const records=api.evidence(v.id,locale);
  assert.ok(records.length);
  for(const m of records)assert.ok(m.type==='sourced'&&m.text&&m.reference&&m.author&&new URL(m.source).protocol==='https:'&&!['mundane','natal-case-study'].includes(m.sourceScope));
  for(const w of items.slice(i+1)){
   const r=api.reading({focusId:v.id,components:[w.id],kind:'pair',locale});
   assert.equal(r.exact,false);assert.equal(r.type,'component-synthesis');
   const m=api.midpoint(v.id,w.id,locale);
   if(m){assert.deepEqual(api.midpoint(w.id,v.id,locale),m);pairs++;}
  }
 }
 assert.equal(pairs,45);
 }
 const focusId='planet:sun',ids=['asteroid:186','planet:zeus','planet:moon'];
 for(let kind=0;kind<6;kind++){
  const components=ids.slice(0,[3,2,3,2,2,2][kind]);
  const symbolismId=uranianPictureId(kind,focusId,components);
  const [r]=synthesizePictureRows([{symbolismId,delta:0}],{master:true,kind,focusId,focusLongitude:10,orbLimit:1});
  assert.ok(view.render(r.evidenceInput).includes('Kaynak temelli sentez'));
  assert.equal(api.reading({...r.evidenceInput,scope:'transit'}).text,null);
 }
 const live=liveAxisSymbolism({master:true,points:[focusId,...ids].map((symbolismId,i)=>({symbolismId,x:[20,10,30,20][i]})),focusId,dial:90,orb:1});
 assert.ok(live.rows.some(v=>view.render(v.symbolicSynthesis.evidenceInput).includes('Celuta')));
 assert.ok(!view.render({kind:'pair',focusId,components:['<script>']}).includes('<script>'));
 const html=fs.readFileSync(base+(base==='src'?'/web':'')+'/runtime.html','utf8');
 const fn=vm.runInNewContext(html.slice(html.indexOf('function priorityLibraryResult('),html.indexOf('function bindPriorityLibrary('))+'\npriorityLibraryResult',{masterView:view,masterEvidence:api,priorityReferenceSources,readPersonalPictureEntries:()=>({}),esc:String,para:String,head:String,note:String,table:(h,r)=>r.join(' ')});
 const rendered=fn(api.catalog(),focusId,['planet:venus','planet:mars']);
 assert.ok(rendered.includes('Kaynaklı birleşik referans')&&rendered.includes('Kaynak temelli sentez')&&!rendered.includes('Bileşik editoryal yorum'));
}
console.log('URANIAN-MASTER-01 source + built: 106 IDs, 45 midpoint references, 6 picture modes, scope, UI');
for(const base of ['src','www']){
 const {pictures,references}=await import('../'+base+'/api/uranian-evidence.mjs');
 const {matchPublishedAxisSource:match}=await import('../'+base+'/api/axis-source-catalog.mjs');
 const collection=pictures();
 assert.equal(collection.length,68);assert.equal(new Set(collection.map(v=>v.pictureId)).size,68);
 for(const v of collection.slice(33)){
  assert.equal(references(v.focusId,[...v.pair].reverse())[0].id,v.id);
  const x={master:true,pictureId:v.pictureId,focusLongitude:65,midpointLongitude:20,orbLimit:1,observedOrb:0};
  assert.equal(match(x)[0].text,v.tr);
  assert.equal(match({...x,scope:'transit'}).length,0);
  assert.equal(match({...x,focusLongitude:42.5}).length,0);
  assert.equal(match({...x,observedOrb:1.1}).length,0);
 }
}
