(async()=>{
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');const s=require('./read-chart-ui-source.cjs')();const { classicalAccidentalV: f }=await import('../www/app/calc/classical-core.mjs');const a=[120,200,119.9,115,70,170,300];const speeds=[1,13,1,1,-.2,.1,.02];assert.equal(f(2,a,speeds).solar,5);assert.equal(f(3,a,speeds).solar,-4);assert.equal(f(4,a,speeds).motion,-5);assert.equal(f(4,a,speeds).orientation,2);assert.equal(f(5,a,speeds).orientation,-2);assert.equal(f(6,a,[]).complete,false);assert.equal(f(0,a,speeds).solar,0);console.log('MED51V: 7 assertions OK');

})().catch(e=>{console.error(e);process.exitCode=1});
