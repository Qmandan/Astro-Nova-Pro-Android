const assert=require('node:assert/strict');
(async()=>{
 const v=await import('../www/app/calc/vedic-core.mjs');
 const e=await import('../www/app/calc/event-search.mjs');
 const {createClassicalProvider}=await import('../www/app/calc/classical-provider.mjs');
 const {readCheckedEphemeris,readSiderealHours}=await import('../www/app/calc/ephemeris-core.mjs');
 const epoch=2440587.5;let n=0;
 const sw={swe_sidtime:()=>12,swe_calc_ut(t,i,f){return [(i*43.7+t)%360,0,1,0,0,0,f]},swe_rise_trans(t,i,x,f,k){const frac=(k&15)===1?.25:.75;let j=epoch+Math.floor(t-epoch)+frac;return j<t?j+1:j;}};
 const old={read:(...a)=>readCheckedEphemeris(sw,...a),sidtime:J=>readSiderealHours(sw,J),hours:(J,engine,lon,lat,offset)=>createClassicalProvider(sw,{engine,lon,lat,offset}).hours().at(J)};
 const fresh=v.createVedicStrengthProvider(sw);
 for(const engine of [0,1])for(const lat of [-40,0,40])for(const lon of [-120,0,120])for(let k=0;k<10;k++){
 const J=2440000+k*100,vals=Array.from({length:7},(_,i)=>(k*17+i*43.7)%360),p={lat,lon,date:'1980-01-01',zone:0};
 for(const [fn,args] of [[v.resolveKalaAt,[J,vals,engine,p,1]],[v.resolveStrengthAt,[J,vals,0,90,engine,p,1,false]],[v.resolvePhalaAt,[J,vals,engine,p,false]]]){assert.deepEqual(fn(...args,fresh),fn(...args,old));n++;}
 const solar=e.createEventSolarProvider(sw,engine,p);
 for(const flag of [1,2,257,514]){assert.equal(solar(J,0,flag),createClassicalProvider(sw,{engine,lon,lat}).rise(J,0,flag&15,(flag&768)!==0));n++;}
 }
 console.log('R283 paired comparisons PASS',n);
})().catch(e=>{console.error(e);process.exit(1)});
