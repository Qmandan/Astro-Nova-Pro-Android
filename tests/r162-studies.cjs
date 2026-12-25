const a=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),{pathToFileURL}=require('node:url'),{execFileSync}=require('node:child_process');
(async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'swiss162-'));
 try{
 const file=path.join(dir,'provider.mjs');
 execFileSync(process.execPath,[path.resolve(__dirname,'../scripts/build-swiss-provider.cjs'),file]);
 fs.cpSync(path.resolve(__dirname,"../src/api"),dir,{recursive:true});
 for(const key of ['document','window','localStorage','HTMLElement'])Object.defineProperty(globalThis,key,{get(){throw Error(key)}});
 const {swissProvider}=await import(pathToFileURL(file));
 const {chartEngine:e}=await import('../src/api/chart-engine.mjs');
 const {initializeCivilEngine}=await import('../src/api/civil-engine.mjs');
 const {ephemerisCore:core,createEphemerisService}=await import('../src/api/ephemeris-core.mjs');
 const sw=await initializeCivilEngine(swissProvider);
 const settings=Object.freeze({h:'Placidus',z:'Raman',node:'Gerçek',lat:51+29/60,lon:0});
 const service=createEphemerisService(sw,settings);
 const J=2451545;
 a.ok(new Set(e.studyCalculationIds()).size>=57);
 a.ok(new Set(e.studyContractIds()).size>=30);
 const run=(module,input)=>{
   const request=JSON.stringify({module,input});
   const r=e.studyExecute(JSON.parse(request),service);
   a.ok(r.success,JSON.stringify(r.errors));a.deepEqual(JSON.parse(JSON.stringify(r.data)),r.data);
   return r.data;
 };
 const input={...settings,J,engine:0,birthTimeStatus:'Biliniyor'};
 sw.swe_set_sid_mode(3,0,0);
 const checkMode=()=>sw.swe_calc_ut(J,0,65536+258)[0],before=checkMode();
 let n=0;
 for(const engine of [0,1])for(const id of [8,9]){
   const data=run(id,{...input,engine});
   a.equal(checkMode(),before);
   const cols=id===8?['Placidus','Koch','Eşit','Tam burç','Regiomontanus','Campanus']:['Tropikal','Lahiri','Fagan-Bradley','Raman','Krishnamurti'];
   a.deepEqual(data.columns,cols);
   a.equal(data.rows.length,id===8?14:31);
   cols.forEach((col,k)=>{
     sw.swe_set_sid_mode(id===8?3:[0,1,0,3,5][k],0,0);
     const chart=core.calculate(sw,J,engine,{...settings,[id===8?'h':'z']:col});
     for(const row of data.rows){a.equal(row.values[k],chart[row.index]?.[0]??null);n++}
   });
   sw.swe_set_sid_mode(3,0,0);
   const daily=run(39,{start:J,count:7,ids:[0,1,2,3,4,5,6,7,8,9],engine,z:'Lahiri',node:settings.node});
   a.equal(checkMode(),before);
   sw.swe_set_sid_mode(1,0,0);
   for(const r of daily)for(const p of r.points)a.deepEqual([p.x,p.v],core.point(sw,r.j,p.i,engine,{...settings,z:'Lahiri'}));
   sw.swe_set_sid_mode(3,0,0);
 }
 a.ok(run(8,{...input,birthTimeStatus:'Bilinmiyor'}).rows.every(r=>r.values.every(x=>x===null)));
 const scan={positions:[359,1,null,89],left:[0,1,2,3],angles:[0,90],orb:2};
 a.deepEqual(run(38,scan).map(x=>[x.i,x.j,x.difference]),[[0,1,-2],[0,3,0],[1,3,2]]);
 a.equal(run(38,{...scan,left:[3],right:[0]}).length,1);
 a.equal(e.studyExecute({module:8,input}).errors[0].code,'EPHEMERIS_REQUIRED');
 for(const [module,bad] of [[9,{...input,z:'bad'}],[8,{...input,lat:90}],[38,{...scan,left:[4]}],[39,{start:J,count:1,ids:[17],engine:0,z:'Raman',node:'Gerçek'}]])a.equal(e.studyExecute({module,input:bad},service).errors[0].code,'INVALID_FIELD');
 console.log('R162 PASS',n,'comparison cells');
 }finally{fs.rmSync(dir,{recursive:true,force:true})}
})().catch(err=>{console.error(err);process.exitCode=1});
