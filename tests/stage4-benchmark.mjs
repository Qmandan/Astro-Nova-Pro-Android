import assert from 'node:assert/strict';
import {performance} from 'node:perf_hooks';
import {createHash} from 'node:crypto';
import {openMultiTransit} from '../src/api/pro-transit.mjs';
import {scanAspectPassesBatch} from '../src/api/multi-transit.mjs';
const chart={id:'benchmark',name:'Benchmark',natal:2451545,p:{date:'01.01.2000',time:'12:00:00',zone:'+00:00',lat:'38.4',lon:'27.1'}};
const aspects=[0,60,90,120,180].map(angle=>({id:String(angle),angle,orb:1}));
const expected=new Map([[1,"4af15a9c9bd7a9ffab76f7277085e0cbabc6f20ef49600a39be2aab0fc0e52a8"],[7,"a6660c3622bf8a82ce4e251e711289ceda0862081494dc7bb04e523f16cb0c02"],[30,"ef33f902ba8bf1e8d03d7f50d30217f1c2ab5e56bc0b892a21627f1f579f6e7a"],[90,"2cb4d8efebdca68680c10c87bd0bd06d1f97b1c279dabc8b9d1dfe111ad73afe"],[365,"e6d75494486555f1a15e9c27c23f5f17857a6a9e87a57437eeecc5f54f3ebd8e"]]);
const policy=process.env.CACHE_POLICY||'fifo';
const daysList=process.env.BENCH_DAYS?process.env.BENCH_DAYS.split(',').map(Number):[1,7,30,90,365];
for(const days of daysList){
 const api=await openMultiTransit({measure:true,cachePolicy:policy});
 try{
 const from=2460000,to=from+days,ctx=api.buildContexts(chart,'natal',from,to,['planet:0','planet:1'])[0];
 let moverReads=0,targetReads=0;const results=[],start=performance.now();
 for(const mover of ['planet:1','planet:6'])for(const target of ['planet:0','planet:1']){
 results.push(scanAspectPassesBatch({readMover:t=>{moverReads++;return api.readPoint(mover,t,chart.p)},readTarget:t=>{targetReads++;return ctx.readTarget(target,t)},from,to,aspects,step:.25}));
 }
 assert.equal(createHash('sha256').update(JSON.stringify(results)).digest('hex'),expected.get(days),'Baseline result mismatch '+days);
 console.log(JSON.stringify({policy,days,elapsedMs:Math.round(performance.now()-start),moverReads,targetReads,rssBytes:process.memoryUsage().rss,cache:api.metrics(),digest:createHash('sha256').update(JSON.stringify(results)).digest('hex')}));
 }finally{api.close()}
}
