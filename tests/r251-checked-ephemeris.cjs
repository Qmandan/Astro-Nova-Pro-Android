const assert=require('node:assert/strict');
(async()=>{const {readCheckedEphemeris}=await import('../src/api/ephemeris-core.mjs'); let n=0;
for(const engine of [0,1])for(const flags of [0,65536,2048,67584])for(const id of [0,1,11,40,10001])for(const kind of ['ok','null','short','nan','engine','speed','sid','equatorial','throw']){
 const requested=engine?4:2;const result=[1,2,3,4,5,6,requested|256|flags];let calls=0;
 const sw={swe_calc_ut(j,i,f){calls++;assert.equal(j,2451545);assert.equal(i,id);assert.equal(f,requested|256|flags);switch(kind){case 'null':return null;case 'short':return result.slice(0,6);case 'nan':result[2]=NaN;break;case 'engine':result[6]^=6;break;case 'speed':result[6]^=256;break;case 'sid':result[6]^=65536;break;case 'equatorial':result[6]^=2048;break;case 'throw':throw Error('backend');}return result;}};
 if(kind==='ok')assert.equal(readCheckedEphemeris(sw,2451545,id,engine,flags),result);else assert.throws(()=>readCheckedEphemeris(sw,2451545,id,engine,flags),kind==='throw'?/backend/:/gösterge/);assert.equal(calls,1);n++;
}console.log('R251 PASS',n);})().catch(e=>{console.error(e);process.exitCode=1});
