import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {createPersonalCommentLibrary,personalPairId,personalCommentTargets,validPersonalCommentId,parsePersonalCommentBackup,mergePersonalCommentBackups,PERSONAL_COMMENT_KEY} from '../src/api/personal-comment-library.mjs';
import {personalCommentButton,personalCommentSelection,mountPersonalCommentViews} from '../src/api/personal-comment-ui.mjs';
import {uranianMidpointId,uranianPictureId,uranianLotId} from '../src/api/uranian-symbolism-identity.mjs';
import {listPriorityIndicators,describePriorityCombination,priorityReferenceSources} from '../src/api/priority-interpretations.mjs';
import {getIndicatorSymbolism} from '../src/api/indicator-symbolism.mjs';
import {esc} from '../src/api/shared-helpers.mjs';
import {createMemoryStoragePort} from '../src/api/storage-core.mjs';
import {prepareMidpointRows} from '../src/web/app/calc/midpoints.mjs';
import {uranianPictureRows} from '../src/web/app/calc/pictures.mjs';
const storage=createMemoryStoragePort({anMinorPersonalV1:JSON.stringify({1:'legacy',763:'Cupido asteroid','uranian:1':'hypothetical Cupido'})});
const store=createPersonalCommentLibrary(storage),targets=personalCommentTargets();
assert.equal(targets.length,162);assert.equal(new Set(targets.map(r=>r.id)).size,162);
const before=getIndicatorSymbolism('asteroid:1');
for(const t of targets){assert.ok(validPersonalCommentId(t.id));store.save(t.id,t.label,'Özgün yorum '+t.id);}
assert.equal(store.list().length,162);
const reloaded=createPersonalCommentLibrary(storage);
assert.equal(reloaded.get('asteroid:1').text,'Özgün yorum asteroid:1');
assert.deepEqual(getIndicatorSymbolism('asteroid:1'),before);
assert.equal(JSON.parse(storage.getItem('anMinorPersonalV1'))[1],'legacy');
assert.notEqual(reloaded.get('asteroid:763').id,reloaded.get('planet:cupido').id);
const a='planet:sun',b='asteroid:1',c='planet:moon',d='planet:mars';
const ids=[personalPairId(a,b),uranianMidpointId(a,b),uranianLotId(8,'b3192e59-4866-4bbb-9471-780e8f31f33a'),...Array.from({length:6},(_,i)=>uranianPictureId(i,a,[0,2].includes(i)?[b,c,d]:[b,c]))];
for(const id of ids){assert.ok(validPersonalCommentId(id));store.save(id,id,'Ayrı yorum');assert.equal(store.get(id).text,'Ayrı yorum');}
assert.equal(ids[0],personalPairId(b,a));assert.equal(ids[1],uranianMidpointId(b,a));assert.equal(ids[6],ids[7]);
assert.notEqual(ids[0],ids[1]);
assert.equal(personalCommentSelection(a,b,c,'picture'),uranianPictureId(3,a,[b,c]));
assert.equal(personalCommentSelection(a,a,c,'picture'),null);
for(const bad of ['__proto__','planet:bogus','asteroid:0','asteroid:0001','asteroid:99999999999999999999','point:unknown','formula:x','pair:["planet:sun","planet:sun"]','midpoint:["planet:sun","planet:moon"]','picture:midpoint-family:["planet:sun","planet:sun","planet:moon"]']){
 assert.ok(!validPersonalCommentId(bad));assert.throws(()=>store.save(bad,'invalid','x'));
}
assert.throws(()=>store.save(a,'Sun','   '));assert.throws(()=>store.save(a,'Sun','x'.repeat(8001)));
store.save(a,'Güneş','<script>alert(1)</script>\nİkinci satır');
assert.equal(store.get(a).text,'<script>alert(1)</script>\nİkinci satır');
assert.ok(!personalCommentButton(a,'"><img src=x>').includes('<img'));
assert.equal(personalCommentButton('invalid','test'),'');
const backup=store.export(),snapshot=store.list();assert.deepEqual(parsePersonalCommentBackup(backup).entries,snapshot);
const other=createPersonalCommentLibrary(createMemoryStoragePort());
other.save(a,'Güneş','Korunacak');
const receipt=other.import(backup);assert.equal(receipt.skipped,1);assert.equal(other.get(a).text,'Korunacak');
assert.deepEqual(other.import(backup,{replace:true}).updated,snapshot.length);
assert.equal(other.get(a).text,store.get(a).text);
assert.equal(other.remove(a),true);assert.equal(other.remove(a),false);assert.equal(other.get(a),null);
const old=other.export();
assert.throws(()=>other.import(JSON.stringify({format:'AstroNovaPersonalComments',version:1,entries:[{id:a,label:'A',text:'x'},{id:a,label:'A',text:'y'}]})));
assert.equal(other.export(),old);
const badStorage=createMemoryStoragePort({[PERSONAL_COMMENT_KEY]:'corrupt'});
assert.throws(()=>createPersonalCommentLibrary(badStorage).save(a,'A','x'));
assert.equal(badStorage.getItem(PERSONAL_COMMENT_KEY),'corrupt');
assert.throws(()=>createPersonalCommentLibrary({getItem:()=>null,setItem(){throw Error('quota');}}).save(a,'A','x'));
assert.equal(mergePersonalCommentBackups(old,backup).added,1);
// Test actual existing live calculation adapters, not reconstructed aspect math.
const points=[{symbolismId:a,n:'Sun',x:20},{symbolismId:b,n:'Ceres',x:10},{symbolismId:c,n:'Moon',x:30},{symbolismId:d,n:'Mars',x:40}];
for(const dial of [360,90,45,22.5]){
 const mids=prepareMidpointRows(points,[],20,dial,1,uranianMidpointId);
 assert.ok(mids.length&&mids.every(r=>validPersonalCommentId(r.symbolismId)));
 for(let kind=0;kind<6;kind++){
  const rows=uranianPictureRows(points,points[0],[],dial,1,kind,1,20,{identify:uranianPictureId}).rows;
  assert.ok(rows.every(r=>validPersonalCommentId(r.symbolismId)));
 }
}
// Test runtime library functions in actual source and generated runtime.
for(const path of ['src/web/runtime.html','www/runtime.html']){
 const src=fs.readFileSync(path,'utf8'),start=src.indexOf('function priorityLibraryPanel('),end=src.indexOf('function uranianAxisSymbolismPanel(',start);
 const ui=vm.runInNewContext(src.slice(start,end)+'\n({priorityLibraryPanel,priorityLibraryResult})',{listPriorityIndicators,priorityCatalogStats:()=>({indicatorCount:98}),describePriorityCombination,priorityReferenceSources,personalCommentButton,personalPairId,uranianMidpointId,uranianPictureId,readPersonalPictureEntries:()=>({}),head:String,para:String,note:String,table:(h,r)=>r.map(v=>v.join('|')).join('\n'),esc});
 const result=ui.priorityLibraryResult(listPriorityIndicators(),a,[b,c]);
 assert.ok(result.includes('Kişisel yorumlar')&&result.includes('data-personal-comment-id')&&result.includes('picture:midpoint-family'));
 assert.ok(ui.priorityLibraryPanel(a).includes('Kişisel yorumlarım'));
 assert.ok(src.includes('if (t2 === 40) {\n      s2 +=')&&src.includes('personalCommentButton(r2.symbolismId')&&src.includes('personalCommentButton(r.symbolismId')&&src.includes('data-personal-comment-manager')&&src.includes('mergePersonalCommentBackups(existing,incoming)'));
}
// Exercise real UI save/edit/delete/manager handlers using a small injected DOM test port.
// Full browser projection and physical Android interaction are separate acceptance checks.
const elements=new Map();
const fakeElement=id=>({id,disabled:false,value:'',textContent:'',dataset:{},querySelectorAll:()=>[],set innerHTML(markup){this.markup=markup;for(const m of markup.matchAll(/id="([^"]+)"/g))elements.set(m[1],fakeElement(m[1]));},get innerHTML(){return this.markup??'';}});
const dialog=fakeElement('dialog');dialog.open=false;dialog.showModal=()=>{dialog.open=true;};dialog.close=()=>{dialog.open=false;};dialog.querySelector=key=>elements.get(key.slice(1));
const viewStore=createPersonalCommentLibrary(createMemoryStoragePort());let exported='',confirmed=true,backCount=0;
const views=mountPersonalCommentViews({dialog,store:viewStore,download:text=>{exported=text;},confirm:()=>confirmed,back:()=>{backCount++;}});
views.editor(a,'Güneş');
assert.equal(dialog.open,true);assert.equal(elements.get('pcDelete').disabled,true);
elements.get('pcText').value='İlk yorum';elements.get('pcSave').onclick();
assert.equal(viewStore.get(a).text,'İlk yorum');assert.equal(elements.get('pcDelete').disabled,false);
views.editor(a,'Güneş');assert.equal(elements.get('pcText').value,'İlk yorum');elements.get('pcText').value='Düzeltilen yorum';elements.get('pcSave').onclick();assert.equal(viewStore.get(a).text,'Düzeltilen yorum');
confirmed=false;elements.get('pcDelete').onclick();assert.ok(viewStore.get(a));confirmed=true;
elements.get('pcDelete').onclick();assert.equal(viewStore.get(a),null);assert.ok(elements.get('pcStatus').textContent.includes('silindi'));
views.manager();elements.get('pcExport').onclick();assert.equal(parsePersonalCommentBackup(exported).entries.length,0);
elements.get('pcDictionary').onclick();assert.equal(backCount,1);
const built=await import('../www/api/personal-comment-library.mjs');
assert.deepEqual(built.personalCommentTargets(),targets);
console.log('CLEAN-18D-04D7H5B13 PASS: 162 selectable targets; stable pair/midpoint/picture IDs; CRUD; persistence; backup merge; malformed data; source isolation; runtime and built API');
