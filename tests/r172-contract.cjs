const a=require('node:assert/strict');
(async()=>{
for(const k of ['window','document','localStorage','HTMLElement'])Object.defineProperty(globalThis,k,{get(){throw Error(k)}});
const {chartEngine:e}=await import('../src/api/chart-engine.mjs');
const f={expression:'[Sun]+[Moon]',sources:[['Sun','Moon'],[350,20]],rows:[],editing:-1};
const m={rows:[{id:'a',auto:[1,2,3,4,5,6,7]}],edits:{a_0:9},manual:true};
for(const [module,input,legacy] of [[7,f,{args:[f.expression,f.sources,f.rows,f.editing]}],[13,m,m]]){const before=JSON.stringify(input);const r=e.studyExecute({module,input});a.equal(r.success,true);a.deepEqual(r.data,e.studyCalculate(module,legacy));a.equal(JSON.stringify(input),before);a.deepEqual(JSON.parse(JSON.stringify(r)),r);}
a.equal(e.studyExecute({module:7,input:f}).data,10);a.deepEqual(e.studyExecute({module:13,input:m}).data.winners,[0]);
a.equal(e.studyExecute({module:7,input:{...f,sources:[['Sun'],[()=>1]]}}).success,false);a.equal(e.studyExecute({module:13,input:{...m,edits:{bad:1}}}).success,false);a.equal(e.studyExecute({module:7,input:{...f,editing:0}}).success,false);
console.log('R172 PASS',e.studyContractIds().length);
})().catch(e=>{console.error(e);process.exitCode=1});
