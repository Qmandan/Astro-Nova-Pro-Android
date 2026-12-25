const a=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
(async()=>{
 delete globalThis.navigator;
 for(const key of ['document','window','localStorage','HTMLElement'])Object.defineProperty(globalThis,key,{get(){throw Error(key)}});
 const {chartEngine:e}=await import('../src/api/chart-engine.mjs');
 const {createStudyRuntime}=await import('../src/api/study-runtime.mjs');
 const r=await createStudyRuntime();
 a.ok(new Set(e.studyCalculationIds()).size>=64);a.ok(new Set(r.ids()).size>=37);
 const {input,expected}=require('./fixtures/r165-scores.json');
 const run=(module,input)=>{
   const before=JSON.stringify(input),res=r.execute({module,input});
   a.deepEqual(res.errors,[]);a.equal(JSON.stringify(input),before);
   a.deepEqual(JSON.parse(JSON.stringify(res)),res);return res.data;
 };
 for(let method=0;method<=7;method++){
   const data=run(69,{...input,method});
   a.deepEqual(data.candidates.map(row=>row.score),expected[method]);
   a.equal(data.reliability.held.length,3);a.equal(data.chance.trials,24);
   a.equal(data.ranking.length,5);
 }
 const {J,engine,h,node,z,lat,lon}=input;
 const base={J,engine,h,node,z,lat,lon};
 const query={...base,birthTimeStatus:'Biliniyor',body:1,widthMinutes:15,stepMinutes:5};
 const rows=run(63,query);
 a.deepEqual(rows.map(r=>r.offset),[-15,-10,-5,0,5,10,15]);
 a.deepEqual(rows[3].changes,[]);a.equal(rows[3].ascDiff,0);
 for(const row of rows){
   const comparison=run(8,{...base,J:row.j,birthTimeStatus:'Biliniyor'});
   a.equal(row.asc,comparison.rows[12].values[0]);a.equal(row.mc,comparison.rows[13].values[0]);
 }
 a.ok(run(63,{...query,birthTimeStatus:'Bilinmiyor'}).every(row=>row.changes===null&&row.ascDiff===null));
 const rule={m:0,i:1,other:null,ax:29,a:0};
 const preview=run(69,{...base,preview:{start:J+1,end:J+2,rule}});
 a.equal(preview.samples,97);a.ok(Number.isFinite(preview.gap));
 const fixed=run(69,{...input,events:[{j:J+1,w:1,rule}]});
 a.equal(fixed.reliability.unique,1);a.equal(fixed.chance,null);
 const iterator=r.steps({module:69,input:{...input,stepSeconds:15}});
 a.equal(iterator.next().value,0);a.equal(iterator.next().done,false);
 a.equal(iterator.return().done,true);a.equal(iterator.next().value,undefined);
 for(const patch of [{stepSeconds:0},{events:[]},{events:[{j:J,w:1,clock:''}]},{events:[{j:J,w:1,eligible:false}]},{preview:{start:J,end:J,rule}}]){
    a.equal(r.execute({module:69,input:{...input,...patch}}).success,false);
 }
 // Exercise the web adapter with isolated rendering helpers and the actual calculation service.
 const src=fs.readFileSync(__dirname+'/../src/ui/app-part-3873.js','utf8');
 const code=src.slice(src.indexOf('async function rectScanRun'),src.indexOf('function kernelScreen'));
 const elements={ranked:{querySelectorAll:()=>[]},rectScan:{},rectProgress:{},rectProgressText:{},rectStop:{}};
 const out={},empty=()=>'',ctx={setTimeout,ev:input.events.map(e=>({...e,clock:'12:00'})),cfg:{radius:0,stride:4},dates:[J],p:base,orb:4,E2:0,sw:{},jd:()=>J,
 rectEligible:()=>true,$:id=>elements[id],html:(k,v)=>out[k]=v,note:String,esc:String,para:String,head:String,table:empty,rectLocal:empty,rectReliabilityView:empty,rectChanceView:empty,bar:empty,pos:empty,calculatedZone:'',studySteps:r.steps,createEphemerisService:empty};
 await vm.runInNewContext(code+';rectScanRun(ev)',ctx);
 a.match(out.ranked,/Aday saatler · 5/);a.equal(elements.rectScan.disabled,false);
 console.log('R165 PASS');
})().catch(err=>{console.error(err);process.exitCode=1});
