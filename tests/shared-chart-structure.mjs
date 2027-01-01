import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const s=readFileSync(new URL('../src/web/pro-view.mjs',import.meta.url),'utf8');
assert.equal((s.match(/id="sharedCharts"/g)||[]).length,1);
assert.ok(s.includes('x!==sharedCharts&&x!==dateBlock'));
assert.ok(s.indexOf("get('scanChartCount').textContent=selectedIds.length")<s.indexOf('const plan=getPlan(),tasks=buildScanTasks(plan)'));
console.log('Shared chart structure checks passed');

assert.equal((s.match(/id="sharedDates"/g)||[]).length,1);
assert.ok(s.includes("dateBlock=get('sharedDates')"));
assert.ok(s.includes("Date.parse(value+'Z')"));
assert.ok(s.includes("to:fromInput(get('to').value)+1/86400"));
assert.ok(s.includes("dateBlock.querySelector('p:last-of-type')"));
console.log('Shared UTC date structure checks passed');

assert.ok(s.includes('id="dialTitle">Kadran tercihleri'));
assert.ok(!s.includes('2 · Tarama modülleri'));
assert.ok(!s.includes('Tarama başlamadan önce haritaları'));
assert.ok(s.includes("methods:selectedValues('[data-method]')"));
assert.ok(s.includes("targetIds:selectedValues('[data-target]')"));
console.log('Technique-specific labels checked');

assert.ok(s.includes('id="personalTab"'));
assert.ok(s.includes("mode('personal')"));
assert.ok(s.includes("multiTransitUi.personalElement.hidden=tab!=='personal'"));
const ui=readFileSync(new URL('../src/web/pro-transit-ui.mjs',import.meta.url),'utf8');
assert.ok(ui.includes('panel.after(personal.element)'));
assert.ok(ui.includes('if(include.checked)personal.start()'));
assert.ok(ui.includes('personal.restore(p.personal)'));
console.log('Personal tab structure checked');

assert.ok(s.includes('multiTransitUi.personalElement.contains(e.target)'));
assert.ok(s.includes('refreshSelection:()=>{resetJob();planCheck()}'));
assert.ok(s.includes("applyPlan(profile);resetJob();planCheck();get('from').dispatchEvent"));
console.log('Profile invalidation structure checked');

const book=readFileSync(new URL('../src/web/book-panel.mjs',import.meta.url),'utf8');
assert.ok(book.includes('plan=currentPlan()'));
assert.ok(book.includes('JSON.stringify(plan)!==JSON.stringify(currentPlan())'));
assert.ok(ui.includes("personal.element.id='personalMidpointPanel'"));
console.log('Personal report scope guard checked');

const {personalPlan}=await import('../src/web/book-panel.mjs');
const scope={charts:[{id:'a'}],from:1,to:2,methods:['transit'],dials:[90],bodyIds:['a'],targetIds:['b']};
const prefs={personalDials:[90],mode:'all',minute:720,orb:30};
assert.deepEqual(personalPlan(scope,prefs),personalPlan({...scope,dials:[45],methods:['other'],bodyIds:['c'],targetIds:['d']},prefs));
assert.notDeepEqual(personalPlan(scope,prefs),personalPlan({...scope,to:3},prefs));
assert.notDeepEqual(personalPlan(scope,prefs),personalPlan(scope,{...prefs,orb:40}));
console.log('Personal plan isolation checked');
