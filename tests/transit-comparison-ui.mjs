import assert from 'node:assert/strict';
import {comparisonTable} from '../src/web/pro-transit-ui.mjs';
import {readFileSync} from 'node:fs';

class Element {
 children=[];dataset={};style={setProperty(){}};
 append(child){this.children.push(child);return child}
 createTHead(){return this.append(new Element())}
 createTBody(){return this.append(new Element())}
 insertRow(){return this.append(new Element())}
 insertCell(){return this.append(new Element())}
}
const plan={charts:[{id:'A',name:'İzmir'}],chartTypes:['natal','solar-return','lunar-return','solar-arc','profection'],to:104.5};
const row={chartId:'A',chartType:'natal',chartKey:'A:natal',moverId:'m',moverName:'Ay',targetId:'t',targetName:'Merkür',aspectId:'square',angle:90,aspectName:'Kare',orbEntry:100.5,orbExit:104.5,exactCount:2};
const rows=[{...row,exactTime:101,exactIndex:1},{...row,exactTime:101.25,exactIndex:2},
 {...row,chartType:'solar-arc',chartKey:'A:solar-arc',exactTime:102,exactCount:1}];
const stamp=t=>new Date((t-100.5)*86400000).toISOString();
const original=globalThis.document;
try{
 globalThis.document={createElement:()=>new Element()};
 const view=(day=null,overlap=false)=>comparisonTable(plan,[...rows].reverse(),day,overlap,500,stamp);
 const {table,total}=view();
 assert.equal(total,2);
 const cells=table.children[1].children[0].children;
 assert.equal(cells.length,7);
 assert.equal(cells[2].dataset.label,'İzmir · Natal');
 assert.match(cells[2].textContent,/12:00:00 · 1\/2\n.*2\/2/);
 assert.equal(cells[3].dataset.empty,'');
 const active=view(102.5).table.children[1].children[0].children;
 assert.equal(active[2].textContent,'Merkür · Kare (90°) · orb içinde');
 assert.equal(view(null,true).total,1);
 const css=readFileSync(new URL('../src/web/pro-view.mjs',import.meta.url),'utf8');
 assert.match(css,/@media\(max-width:650px\)\{[^@]*\.transitCompare td\[data-empty\]\{display:none\}/);
 assert.match(css,/\.transitCompare td:nth-child\(n\+3\):before\{[^}]*attr\(data-label\)/);
}finally{
 if(original===undefined)delete globalThis.document;else globalThis.document=original;
}

const {overlapMessage}=await import('../src/web/pro-transit-ui.mjs');
const zeroPlan={...plan,moverIds:['planet:2'],aspectIds:['square'],orbs:{square:0}};
assert.match(overlapMessage({...zeroPlan,chartTypes:['natal']}),/iki harita/);
assert.match(overlapMessage(zeroPlan),/0°/);
assert.match(overlapMessage({...zeroPlan,moverOrbs:{'planet:2':{square:1}}}),/eş zamanlı/);
const {buildTransitComparison,periodContacts}=await import('../src/api/multi-transit.mjs');
for(const day of [100.5,101.5,102.5,104.5]){
 assert.deepEqual(buildTransitComparison(periodContacts(rows,day,day+1),day,undefined,true),buildTransitComparison(rows,day));
}
