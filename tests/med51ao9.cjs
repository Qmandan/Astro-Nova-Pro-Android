(async()=>{
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');const s=require('./read-chart-ui-source.cjs')();const { classicalRelationsY: f }=await import('../www/app/calc/classical-core.mjs');
const a=[0,30,80,120,10,200,350];const run=(x,y)=>f(0,a,1,z=>z===0?x:z===30?y:[null,null]);
assert.equal(run([1,null],[0,null]).reception,5);
assert.equal(run([null,1],[null,0]).reception,4);
assert.equal(run([1,null],[null,0]).reception,null);
assert.equal(run([1,1],[0,0]).reception,5);
assert.equal(run([null,null],[null,null]).reception,0);
assert.equal(run([1,null],[0,null]).enclosureCandidate,true);
assert.equal(run([1,null],[0,null]).enclosure,null);
assert.equal(f(2,a,1,()=>[null,null]).enclosure,0);
assert.equal(f(0,[0,30,80,120,0,200,350],1,()=>[null,null]).enclosureCandidate,null);
assert.equal(f(0,[0,30,80,120,10,200,NaN],1,()=>[null,null]).reception,null);
console.log('AO9: 10 assertions OK');

})().catch(e=>{console.error(e);process.exitCode=1});
