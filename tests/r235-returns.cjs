const assert=require('node:assert/strict');
(async()=>{const {resolveReturnTime}=await import('../www/app/calc/comparison-engine.mjs');let count=0;
for(const year of [1900,1999,2000,2024,2099])for(const id of [0,1])for(const date of ['01.01.1980','29.02.1980','31.12.1980'])for(const mode of [0,1,2]){
 const T=2460000,natal=[123,234],jan=y=>Date.UTC(y,0,1)/864e5+24405875e-1;const calls=[];const long=(x,i)=>x%360+i;const diff=(a,b)=>a-b;
 const scan=(f,a,b,h)=>{calls.push([a,b,h,f(a)]);return mode===0||mode===1&&calls.length===2?[a+0.25]:[];};
 let expected,err=false;try{let j=scan(x=>diff(long(x,id),natal[id]),id?T:jan(year),id?T+31:jan(year+1),id?.5:2)[0],fallback=false;if(!j&&!id){let birthday=Date.UTC(year,+date.slice(3,5)-1,+date.slice(0,2))/864e5+24405875e-1;j=scan(x=>diff(long(x,0),natal[0]),birthday-4,birthday+4,.25)[0];fallback=!!j;}if(!j)throw Error('Dönüş bulunmadı');expected={jd:j,fallback};}catch(e){err=true;}
 const old=calls.splice(0);if(err)assert.throws(()=>resolveReturnTime(id,T,year,date,natal,long,scan,diff),/Dönüş bulunmadı/);else assert.deepEqual(resolveReturnTime(id,T,year,date,natal,long,scan,diff),expected);assert.deepEqual(calls,old);count++;
}console.log('R235 PASS',count);})().catch(e=>{console.error(e);process.exit(1)});
