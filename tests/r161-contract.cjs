const a=require('node:assert/strict');
(async()=>{
 for(const key of ['window','document','navigator','localStorage','HTMLElement'])Object.defineProperty(globalThis,key,{get(){throw Error(key)}});
 const {chartEngine:e}=await import('../src/api/chart-engine.mjs');
 const ids=e.studyCalculationIds(),contracts=e.studyContractIds();
 a.ok(new Set(ids).size>=54);a.ok(new Set(contracts).size>=26);
 const run=(module,input)=>{
  const request={module,input},before=JSON.stringify(request);
  const result=e.studyExecute(request);
  a.equal(JSON.stringify(request),before);
  a.ok(result.success,JSON.stringify(result.errors));
  a.deepEqual(result,JSON.parse(JSON.stringify(result)));
  return result.data;
 };
 for(let k=0;k<8;k++)a.equal(run(5,{sun:350,moon:(350+45*k)%360}).phaseIndex,k);
 a.deepEqual(run(5,{sun:359,moon:1,illumination:0}),{elongation:2,phaseIndex:0,illuminationPercent:0});
 const names=Array.from({length:31},(_,i)=>String(i)),positions=names.map(Number);
 positions[29]=100;
 for(const sect of [1,0,null]){
  const lots=run(6,{names,positions,sect});
  a.equal(lots.positions[31],sect===1?101:sect===0?99:null);
  a.equal(lots.indices.length,7);
 }
 const s=run(16,{positions:[0,30],asc:60});
 a.equal(s.winners.length,9);a.ok(s.winners.every(w=>w.shadow===(w.sign+6)%12));
 a.deepEqual(run(16,{positions:Array(7).fill(0),asc:0,model:1}).winners,[{sign:0,shadow:6,score:16}]);
 a.deepEqual(run(36,{rahu:350,asc:0}).map(x=>[x.longitude,x.house]),[[350,12],[170,6]]);
 a.ok(run(36,{rahu:null}).every(x=>x.longitude===null&&x.house===null));
 a.equal(run(36,{rahu:180})[1].longitude,0);
 const med={aspect:1,midpoint:1};
 a.equal(run(75,{positions,known:true,med}).ix.length,13);
 a.equal(run(75,{positions,known:false,med}).ix.length,11);
 for(const [module,input] of [[5,{sun:0,moon:360}],[6,{names,positions:[],sect:0}],[16,{positions:[0,1],model:1,asc:0}],[36,{rahu:-1}],[75,{positions,known:true,med:{...med,aspect:6}}]])a.equal(e.studyExecute({module,input}).errors[0].code,'INVALID_FIELD');
 console.log('R161 PASS');
})().catch(err=>{console.error(err);process.exitCode=1});
