const a=require('node:assert/strict');
(async()=>{
 for(const k of ['document','window','localStorage','navigator','HTMLElement'])Object.defineProperty(globalThis,k,{get(){throw Error(k)}});
 const {chartEngine:e}=await import('../src/api/chart-engine.mjs');
 const ids=e.studyCalculationIds(), contracts=e.studyContractIds();
 a.ok(ids.length>=51);a.ok(contracts.length>=21);a.ok(contracts.every(id=>ids.includes(id)));
 const call=(module,input)=>e.studyExecute(JSON.parse(JSON.stringify({module,input})));
 const run=(id,input)=>{const r=call(id,input);a.ok(r.success,JSON.stringify(r.errors));a.deepEqual(JSON.parse(JSON.stringify(r)),r);return r.data};
 const d={declinations:[24,-24,23],indices:[0,1,2],names:['A','B','C'],limit:23,orb:0};
 const data=run(4,d);a.equal(data.rows[2].outside,false);a.equal(data.pairs[0].type,'Kontra paralel');
 const m={left:[359,1,null],indices:[0,1,2],angles:[0,90],orb:2};
 const rows=run(59,m);a.equal(rows[0].cells[1].status,'hidden');a.equal(rows[1].cells[0].difference,-2);a.equal(rows[2].cells[0].status,'missing');
 a.equal(run(59,{...m,right:m.left})[0].cells[1].status,'hit');
 const A=Array.from({length:31},(_,i)=>i*10),B=A.map(x=>x+2);
 a.equal(run(50,{A,B}).positions[0],1);
 a.equal(run(44,{eq:[30,10],gst:20,lat:40,lon:29}).paths.length,6);
 for(const [id,input] of [[4,{...d,indices:[3]}],[59,{...m,angles:[]}],[59,{...m,left:[0,360,0]}],[44,{eq:[0,0],gst:0,lat:91,lon:0}],[50,{A,B:B.slice(1)}]])a.equal(call(id,input).errors[0].code,'INVALID_FIELD');
 console.log('R160 PASS');
})().catch(err=>{console.error(err);process.exitCode=1});
