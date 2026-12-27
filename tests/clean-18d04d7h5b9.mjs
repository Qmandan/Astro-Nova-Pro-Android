import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {synthesizeRelation} from '../src/api/axis-symbolic-synthesis.mjs';
import {synthesizePictureRows} from '../src/api/picture-symbolic-synthesis.mjs';
import {liveAxisSymbolism} from '../src/api/live-axis-symbolism.mjs';
import {publishedPictureInterpretations} from '../src/api/axis-source-catalog.mjs';
import {personalPictureInterpretations,pictureMemberIds} from '../src/api/personal-picture-symbolism.mjs';
import {uranianPictureId} from '../src/api/uranian-symbolism-identity.mjs';
import {uranianPictureRows} from '../src/web/app/calc/pictures.mjs';
import {esc} from '../src/api/shared-helpers.mjs';
import {uNorm,uValid} from '../src/web/app/calc/midpoints.mjs';

const pts=[['planet:sun','Sun'],['planet:moon','Moon'],['planet:venus','Venus'],['asteroid:3','Juno'],['asteroid:999999','Unknown'],['planet:mars','Mars']].map(([symbolismId,n])=>({symbolismId,n,x:20,y:20}));
const q=pts[2], data={3:'<script>MY NOTE</script>\nRepeat\nRepeat',999999:'UNKNOWN PERSONAL'};
const base={relationId:'example',focusId:'asteroid:999999',pointIds:['asteroid:999999','asteroid:999999'],personal:[{pointId:'asteroid:999999',keywords:['Unknown note','Unknown note']}]};
const unknown=synthesizeRelation(base);
assert.equal(unknown.coverage,'none');assert.equal(unknown.componentText,null);assert.equal(unknown.sourceStatus,'no-exact-source');
assert.deepEqual(unknown.personal[0].keywords,['Unknown note']);assert.equal(unknown.members.length,1);
assert.equal(unknown.combinedInterpretation,null);
assert.throws(()=>synthesizeRelation({...base,focusId:'not-present'}));
assert.throws(()=>synthesizeRelation({...base,locale:'xx'}));
let scenarios=0,relations=0;
for(const locale of ['tr','en'])for(const scope of ['natal','transit'])for(const d of [360,90,45,22.5])for(const kind of [0,1,2,3,4,5]){
 const raw=uranianPictureRows(pts,q,pts,d,1,kind,0,q.x,{identify:uranianPictureId});
 const snapshot=structuredClone(raw);
 const opts={kind,focusId:q.symbolismId,focusLongitude:q.x,orbLimit:1,points:pts,personalEntries:data,scope,locale};
 const result=synthesizePictureRows(raw.rows,opts);
 assert.ok(result.length);assert.equal(result.length,raw.rows.length);assert.deepEqual(raw,snapshot);
 const sources=publishedPictureInterpretations(raw.rows,opts);
 const personal=personalPictureInterpretations(raw.rows,opts);
 for(const r of result){
  assert.equal(r.type,'automated-symbolic-synthesis');assert.equal(r.scope,scope);
  assert.equal(r.members[0].pointId,q.symbolismId);assert.equal(r.members[0].role,'focus');
  assert.deepEqual(r.members.map(v=>v.pointId),pictureMemberIds(r.pictureId,kind,q.symbolismId));
  assert.equal(r.combinedInterpretation,null);assert.ok(r.componentText);
  assert.ok(!r.componentText.includes('MY NOTE')&&!r.componentText.includes('UNKNOWN PERSONAL'));
  assert.deepEqual(r.exactSources,sources.find(v=>v.pictureId===r.pictureId)?.sources??[]);
  assert.equal(r.sourceStatus,r.exactSources.length?'exact-source-available':'no-exact-source');
  assert.equal(r.coverage,r.missing.length?'partial':'complete');
  if(scope==='transit'||![3,4].includes(kind))assert.equal(r.exactSources.length,0);
  assert.deepEqual(r.personal,personal.find(v=>v.pictureId===r.pictureId)?.entries??[]);
  relations++;
 }
 assert.deepEqual(synthesizePictureRows(raw.rows.map(r=>({...r,delta:2})),opts),[]);
 assert.deepEqual(synthesizePictureRows([{...raw.rows[0],symbolismId:'invalid'}],opts),[]);
 assert.deepEqual(synthesizePictureRows(raw.rows, {...opts,orbLimit:NaN}),[]);
 scenarios++;
}
for(const d of [360,90,45,22.5])for(const locale of ['tr','en']){
 const result=liveAxisSymbolism({points:pts,focusId:q.symbolismId,dial:d,orb:1,personalEntries:data,locale});
 assert.ok(result.rows.length);assert.equal(result.combinedInterpretation,null);
 for(const row of result.rows){
  const r=row.symbolicSynthesis;assert.equal(r.relationId,row.relationId);assert.equal(r.scope,'natal');
  assert.deepEqual(r.exactSources,row.sourced);assert.deepEqual(r.missing,row.componentSymbolism.missing);
  assert.deepEqual(r.members.map(v=>v.pointId),row.mathematical.pointIds);
  assert.ok(!r.componentText?.includes('MY NOTE'));relations++;
 }
 scenarios++;
}
const note=s=>'<p>'+s+'</p>',table=(heads,rows)=>heads.join('|')+'\n'+rows.map(r=>r.join('|')).join('\n');
for(const path of ['src/web/runtime.html','www/runtime.html']){
 const src=fs.readFileSync(path,'utf8');
 const cut=(a,b)=>{const i=src.indexOf(a),j=src.indexOf(b,i+1);assert.ok(i>=0&&j>i);return src.slice(i,j);};
 const cfg={picType:3,picFilter:0,uAxisSymbols:true,picTransit:false};
 const panel=vm.runInNewContext(cut('function uranianAxisSymbolismPanel(','function uranian(A2')+'\nuranianAxisSymbolismPanel',{liveAxisSymbolism,esc,note,table,profileStorage:{getItem:()=>JSON.stringify(data)}});
 const axis=panel(pts,q,90,1);assert.ok(axis.includes('Otomatik sembolik sentez')&&axis.includes('Julian Venables')&&axis.includes('MY NOTE')&&!axis.includes('<script>'));
 const render=vm.runInNewContext(cut('function planetPictures(','\nlet calculatedZone')+'\nplanetPictures',{cfg,uranianPictureRows,publishedPictureInterpretations,personalPictureInterpretations,synthesizePictureRows,uranianPictureId,orb:1,esc,note,table,head:String,box:String,choose:()=>'',uNorm,uValid,pos:String,deg:String,scaleName:String,para:String,p:{transit:'',tt:''}});
 const html=render(pts,q,pts,90,null,data,true);
 assert.ok(html.includes('Otomatik sembolik sentez')&&html.includes('Julian Venables')&&html.includes('MY NOTE')&&!html.includes('<script>'));
 const synthesis=html.slice(html.indexOf('<summary>Otomatik sembolik sentez'));
 assert.ok(!synthesis.includes('MY NOTE')&&!synthesis.includes('Julian Venables')&&synthesis.includes('Kaynak kaydı var'));
 cfg.picTransit=true;const transit=render(pts,q,pts,90,null,data,true);
 assert.ok(transit.includes('Otomatik sembolik sentez')&&!transit.includes('Julian Venables')&&!transit.includes('Kaynak kaydı var'));
 cfg.uAxisSymbols=false;assert.ok(!render(pts,q,pts,90,null,data,true).includes('Otomatik sembolik sentez'));
 assert.ok(src.includes('cfg.uAxisSymbols===true?readPersonalPictureEntries():undefined,true'));
 scenarios+=4;
}
const built=await import('../www/api/picture-symbolic-synthesis.mjs');
const raw=uranianPictureRows(pts,q,pts,90,1,3,0,q.x,{identify:uranianPictureId});
const opts={kind:3,focusId:q.symbolismId,focusLongitude:q.x,orbLimit:1,points:pts,personalEntries:data};
assert.deepEqual(built.synthesizePictureRows(raw.rows,opts),synthesizePictureRows(raw.rows,opts));
console.log('CLEAN-18D-04D7H5B9 PASS: '+scenarios+' scenarios; '+relations+' relations; source/personal/automated separation; source and built runtime');
