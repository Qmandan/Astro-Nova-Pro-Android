import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {b15IndicatorReferences,getB15IndicatorReferences} from '../src/api/indicator-reference-b15.mjs';
import {getCurrentIndicatorSymbolism,getExpandedIndicatorSymbolism,describeRelationIndicators} from '../src/api/indicator-symbolism.mjs';
import {listCurrentPriorityIndicators,currentPrioritySourceCoverage,searchCurrentPriorityIndicators} from '../src/api/priority-source-audit.mjs';
import {listPriorityIndicators,searchPriorityIndicators,prioritySourceCoverage,priorityCatalogStats,describePriorityCombination,priorityReferenceSources} from '../src/api/priority-interpretations.mjs';
import {synthesizeRelation} from '../src/api/axis-symbolic-synthesis.mjs';
import {esc} from '../src/api/shared-helpers.mjs';
assert.equal(b15IndicatorReferences.length,22);
assert.equal(new Set(b15IndicatorReferences.map(r=>r.id)).size,22);
assert.equal(prioritySourceCoverage().sourcedMinorBodies,61);
const pending=['Amphitrite','Cybele','Maja','Io','Gerda','Koronis','Celuta','Athamantis','Myrrha'];
for(const locale of ['tr','en']){
 const list=listCurrentPriorityIndicators(locale),c=currentPrioritySourceCoverage(locale);
 assert.equal(list.length,98);
 assert.equal(c.sourcedMinorBodies,79);assert.equal(c.pendingMinorBodies,9);assert.equal(c.sourcedIndividualRecords,91);
 assert.equal(c.communityMinorBodies,3);assert.equal(c.communityRecords,3);
 assert.deepEqual(c.pendingNames,pending);
 assert.equal(searchCurrentPriorityIndicators('',locale,'pending').length,9);
 assert.equal(searchCurrentPriorityIndicators('',locale,'sourced').length,89);
 assert.equal(searchCurrentPriorityIndicators('',locale,'community').length,3);
 for(const r of b15IndicatorReferences){
  assert.ok(r.author&&r.reference&&r.source.startsWith('https://')&&r[locale]);
  const current=getCurrentIndicatorSymbolism(r.pointId,locale);
  assert.ok(current.some(v=>v.id===r.id&&v.text===r[locale]&&v.type===r.type));
  assert.ok(!getExpandedIndicatorSymbolism(r.pointId,locale).some(v=>v.id===r.id));
  assert.ok(searchCurrentPriorityIndicators(r.author,locale).some(v=>v.id===r.pointId));
  const relation={relationId:'test',mathematical:{pointIds:['planet:sun',r.pointId]}};
  assert.ok(describeRelationIndicators(relation,locale).indicators[1].meanings.some(v=>v.id===r.id));
  const live=synthesizeRelation({relationId:'test',focusId:'planet:sun',pointIds:['planet:sun',r.pointId],locale});
  assert.ok(live.members[1].meanings.some(v=>v.id===r.id));assert.equal(live.combinedInterpretation,null);
  assert.ok(live.componentText.includes(r[locale]));
  if(r.type==='community-reference')assert.ok(live.componentText.includes(locale==='tr'?'Topluluk derlemesi':'Community compilation'));
 }
}
assert.equal(getB15IndicatorReferences('planet:cupido').length,0);
assert.equal(getB15IndicatorReferences('asteroid:763').length,1);
assert.throws(()=>searchCurrentPriorityIndicators('','tr','unknown'));
const copy=getB15IndicatorReferences('asteroid:24');copy[0].tr='other';assert.notEqual(getB15IndicatorReferences('asteroid:24')[0].tr,'other');
for(const path of ['src/web/runtime.html','www/runtime.html']){
 const s=fs.readFileSync(path,'utf8'),a=s.indexOf('function priorityLibraryPanel('),b=s.indexOf('function uranianAxisSymbolismPanel(',a);
 const el=(value='')=>({value,disabled:false,options:[],replaceChildren(){this.options=[];this.value='';},append(v){this.options.push(v);if(!this.value)this.value=v.value;}});
 const focus=el('asteroid:24'),other=el('planet:sun'),third=el('planet:moon'),query=el(),filter=el('all'),out=el();
 const root={addEventListener(type,fn){this[type]=fn;}};
 const elements={uInterpretationLibrary:root,uLibraryFocus:focus,uLibraryOther:other,uLibraryThird:third,uLibraryQuery:query,uLibrarySourceFilter:filter,uLibraryResult:out};
 const ui=vm.runInNewContext(s.slice(a,b)+'\n({priorityLibraryPanel,priorityLibraryResult,bindPriorityLibrary})',{listPriorityIndicators,searchPriorityIndicators,prioritySourceCoverage,priorityCatalogStats,describePriorityCombination,priorityReferenceSources,listCurrentPriorityIndicators,currentPrioritySourceCoverage,searchCurrentPriorityIndicators,readPersonalPictureEntries:()=>({}),$:id=>elements[id],document:{createElement:()=>el()},esc,head:String,para:String,note:String,table:(h,r)=>r.map(v=>v.join('|')).join('\n')});
 const html=ui.priorityLibraryPanel('asteroid:24');
 assert.ok(html.includes('79/88')&&html.includes('uLibrarySourceFilter')&&html.includes('Yok · tekil yorum'));
 const view=ui.priorityLibraryResult(listCurrentPriorityIndicators(),'asteroid:29',[]);
 assert.ok(view.includes('Topluluk derlemesi (bağımsız doğrulama bekliyor)')&&!view.includes('Farklı göstergeler seçin.'));
 ui.bindPriorityLibrary();
 const event=target=>({target,stopPropagation(){}});
 filter.value='pending';filter.onchange(event(filter));assert.equal(focus.options.length,9);
 filter.value='community';filter.onchange(event(filter));assert.equal(focus.options.length,3);
 query.value='Maja';query.oninput(event(query));assert.equal(focus.options.length,1);assert.equal(focus.value,'asteroid:66');
 other.value='';root.change(event(other));assert.equal(third.disabled,true);assert.equal(third.value,'');
 assert.ok(out.innerHTML.includes('Maja')&&!out.innerHTML.includes('Farklı göstergeler seçin.'));
 query.value='not-a-known-indicator';query.oninput(event(query));assert.equal(out.textContent,'Gösterge bulunamadı.');
}
const built=await import('../www/api/priority-source-audit.mjs');
assert.deepEqual(built.currentPrioritySourceCoverage(),currentPrioritySourceCoverage());
console.log('CLEAN-18D-04D7H5B15 PASS: 19 sourced + 3 community records; 79/88 sourced; 9 pending; bilingual source filters; live synthesis and single-indicator library');
