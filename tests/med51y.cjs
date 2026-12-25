(async()=>{
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');const s=require('./read-chart-ui-source.cjs')();const { classicalRelationsY: f }=await import('../www/app/calc/classical-core.mjs');const d=x=>x===0?[1,null]:x===30?[0,null]:[null,null];let a=[0,30,80,120,10,200,350];assert.equal(f(0,a,1,d).enclosure,null);assert.equal(f(0,a,1,d).reception,5);assert.equal(f(2,a,1,d).enclosure,0);assert.equal(f(0,[0,30,80,120,0,200,350],1,d).enclosure,null);assert.equal(f(0,[0,30,80,120,10,200,NaN],1,d).reception,null);console.log('MED51Y: 5 assertions OK');

})().catch(e=>{console.error(e);process.exitCode=1});
