const a=require('node:assert/strict'), fs=require('node:fs'),vm=require('node:vm');
(async()=>{
 for(const key of ['document','window','localStorage','HTMLElement'])Object.defineProperty(globalThis,key,{get(){throw Error(key)}});
 const {createStudyRuntime}=await import('../src/api/study-runtime.mjs');
 const {chartEngine:e}=await import('../src/api/chart-engine.mjs');
 const runtime=await createStudyRuntime();
 a.ok(new Set(e.studyCalculationIds()).size>=62);
 a.ok(new Set(runtime.ids()).size>=35);
 // Frozen outputs from the R163 report loop, including both progressed methods.
 for(const {module,input,expected} of require('./fixtures/r164-contacts.json')){
   const r=runtime.execute({module,input});
   a.deepEqual(r.warnings,[]);a.deepEqual(r.data.events,expected);
 }
 const input={start:2451545,days:1,movers:[1,17],minorIds:[433],engine:0,node:'Gerçek',z:'Tropikal',rate:4,scale:90};
 const graph=runtime.execute({module:48,input});
 a.deepEqual(graph.warnings,[]);
 a.equal(graph.data.series[1].samples.length,5);
 a.deepEqual(graph,JSON.parse(JSON.stringify(graph)));
 const daily=runtime.execute({module:39,input:{start:input.start,count:2,ids:[1],engine:0,node:input.node,z:input.z}});
 for(const k of [0,1])a.equal(graph.data.series[0].samples[4*k].longitude,daily.data[k].points[0].x);
 const fake={point(t){const d=t-input.start;return d===.5?null:[89+d*8,8]}};
 const g=e.studyExecute({module:48,input:{...input,movers:[1]}},fake);
 a.deepEqual(g.data.series[0].samples.map(v=>v?.segmentStart??null),[true,true,null,true,false]);
 a.ok(g.warnings.some(w=>w.code==='SAMPLE_MISSING'));
 const turning=e.studyExecute({module:48,input:{...input,movers:[1]}},{point(t){const d=t-input.start-.5;return [100-d*d,-2*d]}});
 a.equal(turning.data.series[0].stations[0].t,input.start+.5);
 a.equal(turning.data.series[0].stations[0].retro,true);
 for(const patch of [{rate:0},{movers:[18]},{scale:32}])a.equal(runtime.execute({module:48,input:{...input,...patch}}).errors[0].code,'INVALID_FIELD');
 const src=fs.readFileSync(__dirname+'/../src/ui/app-study.js','utf8');
 const block=src.slice(src.indexOf('if (t2 === 48) {'),src.indexOf('if(t2===49)'));
 const range=n=>Array.from({length:n},(_,i)=>i),noop=()=>'',str=String;
 const ctx={range,t2:48,T:input.start,span:1,E2:0,cfg:{track:4,graphBody:1,rate:1,modulo:1},ten:range(10),skyNames:['Sun','Moon'],colors:[],element:['','','',''],minorIds:[],userBodies:[],p:input,sw:{},s2:'',period:'',startInfo:'',box:noop,choose:noop,para:noop,head:noop,note:noop,esc:str,eventButton:str,pos:str,stampUTC:str,table:(_,rows)=>JSON.stringify(rows),studyExecute:e.studyExecute,createEphemerisService:()=>fake};
 vm.runInNewContext(block,ctx);
 a.ok(ctx.s2.includes('<svg'));a.ok(ctx.s2.includes('Eksik'));a.ok(ctx.s2.includes('2451546'));
 console.log('R164 PASS');
})().catch(err=>{console.error(err);process.exitCode=1});
