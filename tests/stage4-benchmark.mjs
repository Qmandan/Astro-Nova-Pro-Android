import {performance} from 'node:perf_hooks';
import {createHash} from 'node:crypto';
import {openMultiTransit} from '../src/api/pro-transit.mjs';
import {scanAspectPassesBatch} from '../src/api/multi-transit.mjs';
const chart={id:'benchmark',name:'Benchmark',natal:2451545,p:{date:'01.01.2000',time:'12:00:00',zone:'+00:00',lat:'38.4',lon:'27.1'}};
const aspects=[0,60,90,120,180].map(angle=>({id:String(angle),angle,orb:1}));
for(const days of [1,7,30,90,365]){
 const api=await openMultiTransit({measure:true});
 try{
 const from=2460000,to=from+days,ctx=api.buildContexts(chart,'natal',from,to,['planet:0','planet:1'])[0];
 let moverReads=0,targetReads=0;const results=[],start=performance.now();
 for(const mover of ['planet:1','planet:6'])for(const target of ['planet:0','planet:1']){
 results.push(scanAspectPassesBatch({readMover:t=>{moverReads++;return api.readPoint(mover,t,chart.p)},readTarget:t=>{targetReads++;return ctx.readTarget(target,t)},from,to,aspects,step:.25}));
 }
 console.log(JSON.stringify({days,elapsedMs:Math.round(performance.now()-start),moverReads,targetReads,rssBytes:process.memoryUsage().rss,cache:api.metrics(),digest:createHash('sha256').update(JSON.stringify(results)).digest('hex')}));
 }finally{api.close()}
}
