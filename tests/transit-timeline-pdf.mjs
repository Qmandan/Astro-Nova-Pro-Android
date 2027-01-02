import assert from 'node:assert/strict';
import {layout} from '../src/web/report-layout.mjs';
const item={timeline:{label:'Mercury',color:'0 0.537 0.475',axis:['A','B','C','D','E'],bar:[.1,.9],markers:[.2,.5,.8],left:true,right:true,details:['Giriş: 2027-01-02 00:00:00','Kesin: 2027-01-03 00:00:00']}};
const pages=layout(['Test 2027-01-02','UTC'],[{title:'Timeline'},...Array.from({length:40},()=>item)],s=>Buffer.from(s).toString('hex'));
assert.ok(pages.length>1 && pages.length<=5);
assert.equal(pages.join('\n').match(/<41> Tj/g).length,pages.length);
assert.equal(pages.join('\n').match(/<4b6573696e3a20323032372d30312d30332030303a30303a3030> Tj/g).length,40);
assert.equal(pages.join('\n').match(/ l h f/g).length,120);
assert.equal(pages.join('\n').match(/0 0\.537 0\.475 rg [\d.]+ [\d.]+ [\d.]+ 8 re f/g).length,40);
assert.equal(pages.join('\n').match(/0\.8 w .* l S Q/g).length,80);
assert.ok(!/e28690|e28692/.test(pages.join('\n')));
for(const page of pages){
 const ticks=[...page.matchAll(/7\.5 Tf .*? ([\d.]+) [\d.]+ Td <(4[1-5])> Tj/g)];
 assert.equal(ticks.length,5);
 const widths=[0,1,2,3,4].map(()=>7.5*.76);
 ticks.forEach((m,i)=>assert.ok(Math.abs(Number(m[1])-Math.max(39,Math.min(556-widths[i],39+517*i/4-widths[i]/2)))<1e-7));
}
console.log('Timeline PDF vector and pagination PASS');
