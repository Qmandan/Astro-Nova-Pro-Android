const assert=require('node:assert/strict');
(async()=>{
 const {chartEngine:e}=await import('../src/api/chart-engine.mjs');
 const menu=e.studyMenuData().flatMap(g=>g.items);
 const ids=menu.map(x=>x.id).sort((a,b)=>a-b);
 const calc=e.studyCalculationIds().sort((a,b)=>a-b), contracts=e.studyContractIds().sort((a,b)=>a-b);
 assert.equal(new Set(ids).size,75);assert.equal(ids.length,75);
 assert.deepEqual(calc,contracts);assert.equal(calc.length,71);
 assert.deepEqual(ids.filter(id=>!contracts.includes(id)),[45,46,73,74]);
 assert.deepEqual(contracts.filter(id=>!ids.includes(id)),[]);
 for(const id of contracts){assert.ok(e.studyContract(id));assert.equal(e.studyExecute({module:id,input:null}).success,false);}
 console.log('R285 PASS: 75 menu IDs, 71 calculation contracts, 4 non-calculation entries; 71 invalid-input checks');
})().catch(e=>{console.error(e);process.exitCode=1});
