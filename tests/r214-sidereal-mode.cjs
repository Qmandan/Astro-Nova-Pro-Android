const assert=require('node:assert/strict');
(async()=>{
 const {siderealMode,applySiderealMode,applyZodiacMode}=await import('../www/app/calc/sidereal-mode.mjs');
 let count=0; const calls=[];const provider={swe_set_sid_mode(...args){calls.push(args);return 42;}};
 for(const z of ['Tropikal','Lahiri','Fagan-Bradley','Raman','Krishnamurti','',null,undefined,'unknown']){
 const expected={Lahiri:1,Raman:3,Krishnamurti:5}[z]||0;
 assert.equal(siderealMode(z),expected);assert.equal(applyZodiacMode(provider,z),42);assert.deepEqual(calls.pop(),[expected,0,0]);count++;
 }
 for(let m=0;m<50;m++){assert.equal(applySiderealMode(provider,m),42);assert.deepEqual(calls.pop(),[m,0,0]);count++;}
 const bad={swe_set_sid_mode(){throw Error('provider failure')}};assert.throws(()=>applyZodiacMode(bad,'Lahiri'),/provider failure/);count++;
 console.log('R214 PASS',count);
})().catch(e=>{console.error(e);process.exitCode=1});
