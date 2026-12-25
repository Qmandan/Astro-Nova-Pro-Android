const assert=require('node:assert/strict');
(async()=>{
 const {preparePrimaryModel,r32Model,r32Norm}=await import('../www/app/calc/primary-directions-core.mjs');
 const {geographicSiderealAngle,r33Norm}=await import('../www/app/calc/geography-core.mjs');
 let n=0;
 for(const sid of [-24,-1,0,12,23.9,48])for(const lon of [-180,-30,0,120,180])for(const lat of [-60,0,40,65]){
 const backend={swe_sidtime:()=>sid,swe_calc_ut:()=>[23.44]};
 const read=(t,i,f)=>[i*29+1,2,1,1,0,0];
 const opt={method:0,mode:0,key:0,target:0,aspects:0,sense:0,limit:90,prom:0};
 assert.deepEqual(preparePrimaryModel(backend,2451545,read,lon,lat,opt),r32Model(2451545,read,r32Norm(sid*15+Number(lon)),23.44,+lat,opt));
 assert.equal(geographicSiderealAngle(backend,2451545),r33Norm(sid*15));n++;
 }
 console.log('R282 paired scenarios PASS',n);
})().catch(e=>{console.error(e);process.exit(1)});
