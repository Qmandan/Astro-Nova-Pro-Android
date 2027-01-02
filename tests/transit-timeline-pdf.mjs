import assert from 'node:assert/strict';
import {layout} from '../src/web/report-layout.mjs';
const item={timeline:{label:'Mercury',color:'0 0.537 0.475',axis:['A','B','C','D','E'],bar:[.1,.9],markers:[.2,.5,.8],left:true,right:true}};
const pages=layout(['Test 2027-01-02','UTC'],[{title:'Timeline'},...Array.from({length:40},()=>item)],s=>Buffer.from(s).toString('hex'));
assert.ok(pages.length>1);
assert.equal(pages.join('\n').match(/ l h f/g).length,120);
assert.equal(pages.join('\n').match(/0 0\.537 0\.475 rg/g).length,40);
console.log('Timeline PDF vector and pagination PASS');
