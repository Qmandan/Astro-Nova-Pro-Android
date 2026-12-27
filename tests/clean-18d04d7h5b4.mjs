import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {liveAxisSymbolism,legacyPersonalSymbolismKey,selectLiveAxisFocus} from '../src/api/live-axis-symbolism.mjs';
import {analyzeAxisMidpoints} from '../src/api/axis-midpoints.mjs';
import {prepareAxisInterpretation} from '../src/api/axis-interpretation.mjs';
import {esc} from '../src/api/shared-helpers.mjs';
import {uranianSymbolismId,uranianMidpointId} from '../src/api/uranian-symbolism-identity.mjs';
const p=(n,x,symbolismId)=>({n,x,symbolismId});
const points=[p('Focus',0,'planet:sun'),p('Juno',0,'asteroid:3'),p('Moon',0,'planet:moon'),p('Cupido',0,'planet:cupido'),p('Unknown asteroid',0,'asteroid:99999'),p('Custom',0,'formula:00000000-0000-4000-8000-000000000001'),p('Missing',null,'asteroid:433')];
const personalEntries={'3':'Juno personal\nJuno personal','uranian:1':'Cupido personal','99999':'Own theme','433':'Do not include'};
const options={points,focusId:'planet:sun',dial:90,orb:1,personalEntries};
assert.equal(selectLiveAxisFocus(points,'asteroid:3','Focus'),points[1]);
assert.equal(selectLiveAxisFocus(points,null,'Juno'),points[1]);
assert.equal(selectLiveAxisFocus(points,'asteroid:123','Juno'),points[0]);
const sameName=points.map(p=>({...p,n:'Same label'}));
assert.equal(selectLiveAxisFocus(sameName,'asteroid:3','Same label').symbolismId,'asteroid:3');
const result=liveAxisSymbolism(options);
assert.equal(result.excluded.length,1);
assert.ok(result.rows.length);
assert.equal(result.combinedInterpretation,null);
assert.ok(result.rows.every(r=>r.componentSymbolism.combinedInterpretation===null));
const juno=result.rows.find(r=>r.mathematical.pointIds.includes('asteroid:3'));
assert.ok(juno.componentSymbolism.indicators.find(r=>r.pointId==='asteroid:3').meanings.some(m=>m.author==='Martha Lang-Wescott'));
assert.ok(juno.personal.some(r=>r.pointId==='asteroid:3'&&r.keywords.length===1));
assert.ok(result.rows.some(r=>r.personal.some(p=>p.pointId==='planet:cupido'&&p.keywords[0]==='Cupido personal')));
assert.ok(result.rows.some(r=>r.componentSymbolism.missing.includes('asteroid:99999')&&r.personal.some(p=>p.pointId==='asteroid:99999')));
assert.ok(result.rows.every(r=>!r.mathematical.pointIds.includes('asteroid:433')&&r.sourced.length===0));
for(const dial of [360,90,45,22.5]){
 const input={...options,dial};
 const actual=liveAxisSymbolism(input);
 const math=analyzeAxisMidpoints({points:points.filter(p=>Number.isFinite(p.x)).map(p=>({id:p.symbolismId,name:p.n,x:p.x})),focusId:input.focusId,dial,orb:1});
 const expected=prepareAxisInterpretation([math],{includeOutside:true});
 assert.deepEqual(actual.rows.map(r=>r.mathematical),expected.rows.map(r=>r.mathematical));
 const renamed=liveAxisSymbolism({...input,points:[...points].reverse().map(p=>({...p,n:'Same label'}))});
 assert.deepEqual(renamed.rows.map(r=>r.relationId),actual.rows.map(r=>r.relationId));
}
assert.throws(()=>liveAxisSymbolism({...options,points:[...points,points[1]]}),/Duplicate point ID/);
assert.throws(()=>liveAxisSymbolism({...options,points:[...points,p('bad',0,null)]}),/Missing live indicator identity/);
assert.throws(()=>liveAxisSymbolism({...options,focusId:'asteroid:433'}),/Unknown focus/);
assert.equal(legacyPersonalSymbolismKey('asteroid:433'),'433');
assert.equal(legacyPersonalSymbolismKey('planet:aries'),'uranian:0');
assert.equal(legacyPersonalSymbolismKey('asteroid:01'),null);
assert.equal(legacyPersonalSymbolismKey('planet:sun'),null);
assert.equal(legacyPersonalSymbolismKey('formula:custom'),null);
// Execute actual runtime rendering function with real source API and existing storage contract.
const source=fs.readFileSync('src/web/runtime.html','utf8');
const a=source.indexOf('function uranianAxisSymbolismPanel('),b=source.indexOf('function uranian(A2',a);
assert.ok(a>=0&&b>a);
const panel=vm.runInNewContext(source.slice(a,b)+'\nuranianAxisSymbolismPanel',{
 liveAxisSymbolism,esc,profileStorage:{getItem:()=>JSON.stringify({...personalEntries,'3':'<script>test</script>'})},
 note:s=>'<p>'+s+'</p>',table:(_headers,rows)=>rows.map(r=>r.join('|')).join('\n')
});
const html=panel(points,points[0],90,1);
assert.ok(html.includes('Martha Lang-Wescott'));
assert.ok(html.includes('&lt;script>test'));
assert.ok(!html.includes('<script>test'));
assert.ok(html.includes('Kişisel')||html.includes('Cupido personal'));
assert.ok(html.includes('birleşik kaynak yorumu'));
assert.ok(source.includes('if(cfg.uAxisSymbols===true)s2+=uranianAxisSymbolismPanel(list,q,d,orb);'));
assert.ok(source.includes('selectLiveAxisFocus(list,cfg.uFocusId,cfg.uFocus)'));
assert.ok(source.includes('cfg.uFocusId = list[i2].symbolismId;'));
const built=await import('../www/api/live-axis-symbolism.mjs');
assert.deepEqual(built.liveAxisSymbolism(options),result);
console.log('CLEAN-18D-04D7H5B4 PASS: live identity adapter, four dials, source/personal separation, runtime renderer and built API');
