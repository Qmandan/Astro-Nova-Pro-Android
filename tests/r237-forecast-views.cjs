const assert=require('node:assert/strict');
(async()=>{
 const {prepareForecastViews}=await import('../www/app/calc/comparison-engine.mjs');
 for(let i=0;i<120;i++){
 const A=Array.from({length:31},(_,j)=>(i+j*13)%360),B=A.map(x=>x+1),p=i+100;
 const run=modern=>{const calls=[];const ret=x=>(calls.push(['ret',x]),p+x+10),read=x=>(calls.push(['read',x]),[x]),arc=()=>(calls.push(['arc']),i/3),shift=(v,x)=>(calls.push(['shift',x]),v.map(y=>y+x));let result;
 if(modern)result=prepareForecastViews(A,B,p,ret,read,arc,shift);else{let sr=ret(0),lr=ret(1),views=[A,B,read(p),shift(A,arc()),read(sr),read(lr),shift(A,-A[10])];result=views.map((v,j)=>({v,name:['Natal','Transit','Progres (İkincil İlerletim)','Solar Arc','Güneş dönüşü','Ay dönüşü','Drakonik'][j]}));}return {result,calls};};
 assert.deepEqual(run(true),run(false));
 }
 assert.throws(()=>prepareForecastViews([],[],0,()=>{throw Error('return failure')},()=>[],()=>0,()=>[]),/return failure/);
 console.log('R237 PASS 120 + error propagation');
})().catch(e=>{console.error(e);process.exitCode=1});
