(async()=>{
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');const s=require('./read-chart-ui-source.cjs')();const { classicalContactsW: f }=await import('../www/app/calc/classical-core.mjs');const a=[0,40,80,120,90,60,180,0,0,0,0], stars={Regulus:0,Spica:200,Algol:40};let r=f(0,a,stars);assert.equal(r.aspects,0);assert.equal(r.nodes,4);assert.equal(r.fixed,6);assert.equal(r.contactsComplete,true);assert.equal(f(1,a,stars).fixed,-5);assert.equal(f(6,a,stars).nodes,-4);assert.equal(f(0,a,{}).contactsComplete,false);console.log('MED51W: 7 assertions OK');

})().catch(e=>{console.error(e);process.exitCode=1});
