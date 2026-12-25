const a=require('node:assert/strict');
(async()=>{
 for(const key of ['document','window','localStorage','HTMLElement'])Object.defineProperty(globalThis,key,{get(){throw Error(key)}});
 const {adminExecute:run,adminIds,adminContract}=await import('../src/api/admin-service.mjs');
 const call=(module,operation,input)=>{const r=run({module,operation,input});a.equal(r.success,true);return r.data;};
 a.deepEqual(adminIds(),[45,46,73,74]);for(const id of adminIds())a.equal(adminContract(id).kind,'service');
 const rows=call(45,'reportRows',{title:'Test',settings:[],orb:1,tables:[[['A',2]]]});
 a.ok(call(45,'reportCsv',{rows}).includes('A'));a.deepEqual(JSON.parse(call(45,'archiveBackup',{cases:[]})).profiles,[]);
 const coverage=call(46,'coverage').flatMap(g=>g.items);a.equal(new Set(coverage.map(i=>i.id)).size,75);a.equal(coverage.filter(i=>i.central).length,75);a.equal(coverage.filter(i=>i.contract).length,75);
 a.equal(call(73,'auditSnapshot').live,false);const refs=call(74,'references');a.ok(refs.sources.length>0);refs.sources.length=0;a.ok(call(74,'references').sources.length>0);
 a.equal(run({module:45,operation:'reportRows',input:{}}).success,false);a.equal(run({module:74,operation:'invalid'}).success,false);
 console.log('R168 admin PASS');
})().catch(e=>{console.error(e);process.exitCode=1});
