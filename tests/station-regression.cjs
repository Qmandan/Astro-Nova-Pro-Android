const assert=require('node:assert/strict');
(async()=>{
for(const k of ['window','document','localStorage'])Object.defineProperty(globalThis,k,{get(){throw Error(k)}});
const {chartEngine:{motionStations}}=await import('../src/api/chart-engine.mjs');
const cases=[['single',t=>t-.5,[.5],false],['left',t=>t,[0],false],['right',t=>t-1,[],false],['tangent',t=>(t-.5)**2,[],false],['missing',t=>Math.abs(t-.5)<.01?null:t-.5,[],true],['closePair',t=>(t-.001)*(t-.002),[.001,.002],false],['closePairShifted',t=>(t-.0014)*(t-.0024),[.0014,.0024],false],['8.64sec',t=>(t-.0011)*(t-.0012),[.0011,.0012],false],['jump',t=>t<.5001?-.1:.1,[],true],['jumpPair',t=>t>.5001&&t<.502?-.1:.1,[],true],['missingMidpoint',t=>t===.25/512?null:1,[],true]];
const rows=[];for(const [name,read,expected,missing] of cases){const r=motionStations(read,0,1,.25);assert.equal(r.events.length,expected.length,name);assert.equal(r.missing,missing,name);assert.equal(r.completenessCertified,false);r.events.forEach((e,i)=>assert.ok(Math.abs(e.t-expected[i])<1e-8,name));rows.push({name,...r});}console.log(JSON.stringify({pass:rows.length,rows},null,2));

})().catch(e=>{console.error(e);process.exitCode=1});
