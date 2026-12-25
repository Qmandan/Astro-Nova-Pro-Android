const assert=require('node:assert/strict');
(async()=>{
 const {createClassicalProvider}=await import('../www/app/calc/classical-provider.mjs');
 const {r31HourEngine,resolveBirthHour,r31Rise}=await import('../www/app/calc/election-core.mjs');
 const epoch=2440587.5;let n=0;
 const sw={swe_calc_ut(t,i,f){return [0,0,1,0,0,0,f]},swe_rise_trans(t,i,x,f,k){const frac=(k&15)===1?.25:.75;let j=epoch+Math.floor(t-epoch)+frac;return j<t?j+1:j;}};
 for(const engine of [0,1])for(const offset of [-.125,0,.125])for(const lat of [0,40,90]){
 const p=createClassicalProvider(sw,{engine,lon:0,lat,offset});const h=p.hours(),old=r31HourEngine(sw,engine,0,lat,offset);
 for(let k=0;k<48;k++){const t=epoch+k/48;assert.deepEqual(h.at(t),old.at(t));assert.deepEqual(p.birthHour(t),resolveBirthHour(sw,t,engine,0,lat,offset));assert.equal(p.rise(t,0,1),r31Rise(sw,t,0,engine,0,lat,1));n+=3;}
 }
 console.log('R278 PASS',n);
})().catch(e=>{console.error(e);process.exit(1)});
