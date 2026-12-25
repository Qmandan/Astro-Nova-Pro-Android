const assert=require('node:assert/strict');
(async()=>{const {resolveVedicSidereal,resolveVedicMoonTime}=await import('../www/app/calc/vedic-core.mjs');const {R34_MODES,r34Mod,r34Sign,r34Valid,r34LunarFraction}=await import('../www/app/calc/audit.mjs');const {birthTimeUncertain}=await import('../www/app/calc/birth-time-policy.mjs');const {siderealMode,withSiderealMode}=await import('../www/app/calc/sidereal-mode.mjs');let current=0,n=0,fail=0;const p={z:'Raman'};const sw={swe_set_sid_mode(m){current=m},swe_houses_ex(){if(fail===2)throw Error('houses');return {ascmc:[123,45]}},swe_get_ayanamsa_ex_checked_ut(j,f){return {value:24,flags:fail===3?0:f}}};const checkedEphemeris=(j,i)=>{if(fail===1&&i===2)throw Error('missing');return [((j*13+i*30+current)%360+360)%360,0,0,13]};
function r34Sidereal(J,engine,mode,profile){
 if(!Number.isFinite(J)||![0,1].includes(engine)||!R34_MODES.some(x=>x[1]===mode))return null;
 const restore=siderealMode(p.z);
 return withSiderealMode(sw,mode,restore,()=>{
  let mc=null;const V=Array(31).fill(null),speeds=Array(31).fill(null),missing=[],nodes=profile.node==="Gerçek"?11:10;
  for(const i of [0,1,2,3,4,5,6,10]){
   // Higher vargas and exact nakshatra labels cannot rely on approximate Moshier true node.
   if(i===10&&engine===1&&nodes===11){missing.push(i);continue;}
   try{const q=checkedEphemeris(J,i===10?nodes:i,engine,65536);if(r34Valid(q[0])){V[i]=q[0];speeds[i]=q[3];}else missing.push(i);}catch{missing.push(i);}
  }
  V[11]=V[10]===null?null:r34Mod(V[10]+180);
  if(!birthTimeUncertain(profile.birthTimeStatus)){
   try{
    const h=sw.swe_houses_ex(J,65536,+profile.lat,+profile.lon,"W");
    const asc=h.ascmc[0];
    if(r34Valid(asc)&&r34Valid(h.ascmc[1]))mc=h.ascmc[1];
    if(r34Valid(asc)){V[29]=asc;for(let k=0;k<12;k++)V[17+k]=r34Mod(r34Sign(asc)*30+k*30);}
   }catch{}
   if(V[29]===null)missing.push(29);
  }
  let ayan=null;
  try{const a=sw.swe_get_ayanamsa_ex_checked_ut(J,engine?4:2);if(Number.isFinite(a.value)&&(a.flags&7)===(engine?4:2))ayan=a.value;}catch{}
  return {V,speeds,missing,ayan,mode,mc};
 });
}
function r34MoonTime(J,moon,engine,mode){
 const restore=siderealMode(p.z);
 return withSiderealMode(sw,mode,restore,()=>r34LunarFraction(j=>checkedEphemeris(j,1,engine,65536)[0],J,moon));
}
for(const J of [0,2451545,NaN])for(const engine of [0,1,2])for(const mode of [0,1,3,5,99])for(const node of ['Gerçek','Ortalama'])for(const birthTimeStatus of ['Biliniyor','Bilinmiyor'])for(fail=0;fail<4;fail++){const profile={node,birthTimeStatus,lat:38,lon:27};current=3;const expected=r34Sidereal(J,engine,mode,profile);assert.equal(current,3);assert.deepEqual(resolveVedicSidereal(J,engine,mode,profile,sw,checkedEphemeris,3),expected);assert.equal(current,3);n++;}fail=0;for(const mode of [0,1,3,5])for(const J of [0,1,2,3]){const moon=((J*13+30+mode)%360+360)%360;assert.deepEqual(resolveVedicMoonTime(J,moon,0,mode,sw,checkedEphemeris,3),r34MoonTime(J,moon,0,mode));assert.equal(current,3);n++;}console.log('R216 PASS',n);})().catch(e=>{console.error(e);process.exitCode=1});
