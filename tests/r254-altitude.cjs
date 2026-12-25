const assert=require('node:assert/strict');
(async()=>{const {readTrueAltitude,lotSectCore,sectFromAltitude}=await import('../src/api/ephemeris-core.mjs');let sw;const uValid=x=>Number.isFinite(x)&&x>=0&&x<360;
function r31Altitude(t,i,engine,lon,lat){
  if(![t,lon,lat].every(Number.isFinite)||Math.abs(lon)>180||Math.abs(lat)>=90)return null;
  try{const f=engine?4:2,a=sw.swe_calc_ut(t,i,f);if((a[6]&7)!==f||!a.slice(0,3).every(Number.isFinite))return null;const v=sw.swe_azalt(t,0,[lon,lat,0],0,15,a.slice(0,3))[1];return Number.isFinite(v)&&Math.abs(v)<=90?v:null;}catch{return null;}
}
function lotSect(J,engine,lon,lat){
  if(![J,lon,lat].every(Number.isFinite)||Math.abs(lon)>180||Math.abs(lat)>=90)return null;
  try{
    const flag=engine?4:2,sun=sw.swe_calc_ut(J,0,flag);
    if(!sun||!Number.isInteger(sun[6])||(sun[6]&7)!==flag||!sun.slice(0,3).every(Number.isFinite)||!uValid(sun[0]))return null;
    // True (not refracted) altitude of the solar centre; tropical ecliptic input.
    const alt=sw.swe_azalt(J,0,[lon,lat,0],0,15,sun.slice(0,3))?.[1];
    return sectFromAltitude(alt);
  }catch{return null;}
}
let n=0;for(const engine of [0,1])for(const lon of [-181,-180,0,180,181])for(const lat of [-90,-89,0,89,90])for(const alt of [-91,-90,-1,0,1,90,91,NaN])for(const kind of ['ok','wrong','nan','null','throw','badlon','fractionflag']){
const f=engine?4:2;sw={swe_calc_ut(){if(kind==='throw')throw Error('backend');if(kind==='null')return null;return [kind==='badlon'?360:1,kind==='nan'?NaN:2,3,0,0,0,kind==='wrong'?6:kind==='fractionflag'?f+.5:f]},swe_azalt(){return [0,alt,0]}};
assert.equal(readTrueAltitude(sw,2451545,1,engine,lon,lat),r31Altitude(2451545,1,engine,lon,lat));assert.equal(lotSectCore(2451545,engine,lon,lat,sw),lotSect(2451545,engine,lon,lat));n++;}
console.log('R254 PASS',n,'paired scenarios');})().catch(e=>{console.error(e);process.exitCode=1});
