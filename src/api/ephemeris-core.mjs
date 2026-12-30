function sectFromAltitude(alt){return Number.isFinite(alt)&&Math.abs(alt)<=90?(alt>=0?1:0):null;}
function lotSectCore(J,engine,lon,lat,sw){
  if(![J,lon,lat].every(Number.isFinite)||Math.abs(lon)>180||Math.abs(lat)>=90)return null;
  try{
    const flag=engine?4:2,sun=sw.swe_calc_ut(J,0,flag);
    if(!sun||!Number.isInteger(sun[6])||(sun[6]&7)!==flag||!sun.slice(0,3).every(Number.isFinite)||sun[0]<0||sun[0]>=360)return null;
    // True (not refracted) altitude of the solar centre; tropical ecliptic input.
    const alt=sw.swe_azalt(J,0,[lon,lat,0],0,15,sun.slice(0,3))?.[1];
    return sectFromAltitude(alt);
  }catch{return null;}
}
// R70: explicit calculation inputs; backend supplied by caller.
const ephemerisCore = Object.freeze({
  ids(node){return [0,1,2,3,4,5,6,7,8,9,node==='Gerçek'?11:10,17,18,19,20,15,16];},
  sid(z){return z==='Tropikal'?0:65536;},
  ayanamsa(z){return {Lahiri:1,Raman:3,Krishnamurti:5}[z]||0;},
  withSettings(backend,settings,restore,fn){
    if(typeof backend.swe_set_sid_mode!=="function")throw Error("Sideral mod ayarlanamadı.");
    try {
      backend.swe_set_sid_mode(ephemerisCore.ayanamsa(settings.z),0,0);
      return fn();
    } finally {backend.swe_set_sid_mode(ephemerisCore.ayanamsa(restore.z),0,0);}
  },
  point(backend,j,i,e,settings){
    const flag=e?4:2, sid=ephemerisCore.sid(settings.z);
    try {const a=backend.swe_calc_ut(j,ephemerisCore.ids(settings.node)[i],flag+256+sid);
      if((a[6]&7)!==flag||!(a[6]&256)||(a[6]&65536)!==sid||!Number.isFinite(a[0])||a[0]<0||a[0]>=360||!Number.isFinite(a[3]))return null;
      return [a[0],a[3]];
    }catch{return null;}
  },
  // Extra minor bodies retain the existing Swiss-only precision contract.
  minorPoint(backend,j,id,settings){
    if (!Number.isInteger(id) || id < 5 || !Number.isFinite(j)) return null;
    try {
      const sid=ephemerisCore.sid(settings.z);
      const a2 = readMinorVector(backend,j,id,sid);
      return Number.isFinite(a2[0]) && a2[0] >= 0 && a2[0] < 360 && Number.isFinite(a2[3]) && (a2[6] & 7) === 2 && (a2[6] & 256) && (a2[6]&65536)===sid ? [a2[0], a2[3]] : null;
    } catch {
      return null;
    }
  },
  skyPoint(backend,j,i,e,settings,minorIds,userBodies){
    if(i<17)return ephemerisCore.point(backend,j,i,e,settings);
    const id=minorIds[i-17]??userBodies[i-17-minorIds.length]?.id;
    return ephemerisCore.minorPoint(backend,j,id,settings);
  },
  calculate(backend,j,e,settings){
    const a=ephemerisCore.ids(settings.node).map((_,i)=>ephemerisCore.point(backend,j,i,e,settings));
    try{
      const system='PKEWRC'[['Placidus','Koch','Eşit','Tam burç','Regiomontanus','Campanus'].indexOf(settings.h)];
      if(!system||!Number.isFinite(j)||!Number.isFinite(+settings.lat)||Math.abs(+settings.lat)>=90||!Number.isFinite(+settings.lon)||Math.abs(+settings.lon)>180)throw Error('Geçersiz ev hesaplama girdisi');
      const h=readHouseFrame(backend,j,ephemerisCore.sid(settings.z),+settings.lat,+settings.lon,system);
      const values=[...h.cusps.slice(1),...h.ascmc.slice(0,2)];
      if(values.length!==14||values.some(x=>!Number.isFinite(x)||x<0||x>=360))throw Error('Geçersiz ev sonucu');
      a.push(...values.map(x=>[x,0]));
    }catch{while(a.length<31)a.push(null);}
    return a;
  }
});

// R124: synchronous service with explicit settings and backend ownership by caller.
function createEphemerisService(backend, restoreSettings) {
  if (!backend || ['swe_calc_ut','swe_houses_ex','swe_set_sid_mode'].some(k=>typeof backend[k]!=='function')) throw new TypeError('Invalid ephemeris backend');
  if (!restoreSettings || !['Tropikal','Lahiri','Fagan-Bradley','Raman','Krishnamurti'].includes(restoreSettings.z)) throw new TypeError('Invalid restore zodiac');
  const restore={z:restoreSettings.z};
  function run(j,engine,settings,fn){
    if(!Number.isFinite(j)||![0,1].includes(engine)||!settings||!['Tropikal','Lahiri','Fagan-Bradley','Raman','Krishnamurti'].includes(settings.z)||!['Gerçek','Ortalama'].includes(settings.node))throw new TypeError('Invalid ephemeris input');
    return ephemerisCore.withSettings(backend,settings,restore,fn);
  }
  return Object.freeze({
    withPoints(j,engine,settings,scan){
      return run(j,engine,settings,()=>scan((t,i)=>ephemerisCore.point(backend,t,i,engine,settings),
        (t,id)=>ephemerisCore.minorPoint(backend,t,id,settings)));
    },
    point(j,i,engine,settings){if(!Number.isInteger(i)||i<0||i>=17)throw new RangeError('Invalid body');return run(j,engine,settings,()=>ephemerisCore.point(backend,j,i,engine,settings));},
    hypotheticalLongitude(j,i,engine,settings){
      if(!Number.isFinite(j)||!Number.isInteger(i)||i<0||i>7)return null;
      return run(j,engine,settings,()=>{
        return readHypotheticalLongitude(backend,j,i,engine,()=>ephemerisCore.sid(settings.z));
      });
    },
    aries(j,engine,settings){return run(j,engine,settings,()=>{
      if(!ephemerisCore.sid(settings.z))return 0;
      try{const flag=engine?4:2,a=readAyanamsaVector(backend,j,flag);return (a.flags&7)===flag&&Number.isFinite(a.value)?(a.value%360===0?0:(-a.value%360<0?(-a.value%360+360)%360:-a.value%360)):null;}catch{return null;}
    });},
    hypothetical(j,i,engine,settings){
      if(!Number.isInteger(i)||i<0||i>7)return null;
      return run(j,engine,settings,()=>{
        const flag=engine?4:2,sid=ephemerisCore.sid(settings.z);
        try{const a=backend.swe_calc_ut(j,40+i,flag+256+sid);
          return (a[6]&7)===flag&&(a[6]&256)&&(a[6]&65536)===sid&&Number.isFinite(a[0])&&a[0]>=0&&a[0]<360&&Number.isFinite(a[3])?[a[0],a[3]]:null;
        }catch{return null;}
      });
    },
    sect(j,engine,settings){return run(j,engine,settings,()=>lotSectCore(j,engine,+settings.lon,+settings.lat,backend));},
    mainDeclinations(j,planets,engine,settings){
      if(!Array.isArray(planets)||planets.some(i=>!Number.isInteger(i)||i<0||i>9))throw new TypeError('Invalid declination bodies');
      return run(j,engine,settings,()=>{
        const dec=planets.map(id=>readCheckedEphemeris(backend,j,id,engine,2048)[1]);
        return {dec,limit:readObliquity(backend,j,2)};
      });
    },
    directionFrame(j){
      return {siderealHours:readSiderealHours(backend,j),eps:readObliquity(backend,j,0)};
    },
    directionPoint(j,i,engine,node,flags){
      return readDirectionVector(backend,j,ephemerisCore.ids(node)[i],engine,flags);
    },
    axes(j,engine,settings){
      return run(j,engine,settings,()=>{
        const system='PKEWRC'[['Placidus','Koch','Eşit','Tam burç','Regiomontanus','Campanus'].indexOf(settings.h)];
        try{
          const values=Array.from(readHouseFrame(backend,j,ephemerisCore.sid(settings.z),settings.lat,settings.lon,system).ascmc).slice(0,4);
          return values.length===4&&values.every(Number.isFinite)?values:null;
        }catch{return null;}
      });
    },
    chart(j,engine,settings){return run(j,engine,settings,()=>ephemerisCore.calculate(backend,j,engine,settings));},
    minor(j,id,settings){return run(j,0,settings,()=>ephemerisCore.minorPoint(backend,j,id,settings));},
    apogee(j,kind,engine,settings){
      if(!['mean','osculating'].includes(kind))return null;
      return run(j,engine,settings,()=>{
        const id=kind==='mean'?12:13,flag=engine?4:2,sid=ephemerisCore.sid(settings.z);
        try{
          const a=backend.swe_calc_ut(j,id,flag+256+sid);
          if(!a||a.length<7||(a[6]&7)!==flag||!(a[6]&256)||(a[6]&65536)!==sid||
             !Number.isFinite(a[0])||a[0]<0||a[0]>=360||!Number.isFinite(a[3]))return null;
          return [a[0],a[3]];
        }catch{return null;}
      });
    }
  });
}

// R251: strict full-vector read with explicit backend.
function readCheckedEphemeris(sw,j,id,engine,flags=0){
  const requested=engine?4:2;
  const a=sw.swe_calc_ut(j,id,requested|256|flags);
  if(!a||a.length<7||!a.slice(0,6).every(Number.isFinite)||(a[6]&7)!==requested||!(a[6]&256)||(a[6]&65536)!==(flags&65536)||(a[6]&2048)!==(flags&2048))
    throw Error("Seçilen efemeris / koordinat verisi kullanılamıyor (gösterge "+id+").");
  return a;
}

function readTrueAltitude(sw,t,i,engine,lon,lat){
  if(![t,lon,lat].every(Number.isFinite)||Math.abs(lon)>180||Math.abs(lat)>=90)return null;
  try{const f=engine?4:2,a=sw.swe_calc_ut(t,i,f);if((a[6]&7)!==f||!a.slice(0,3).every(Number.isFinite))return null;const v=sw.swe_azalt(t,0,[lon,lat,0],0,15,a.slice(0,3))[1];return Number.isFinite(v)&&Math.abs(v)<=90?v:null;}catch{return null;}
}
// R255: raw house provider; caller retains its existing validation and sidereal scope.
function readHouseFrame(backend,j,flags,lat,lon,system){return backend.swe_houses_ex(j,flags,lat,lon,system);}
function readSiderealHours(backend,j){return backend.swe_sidtime(j);}
// R256: preserve caller-specific flags and backend error semantics.
function readObliquity(backend,j,flags=0){return backend.swe_calc_ut(j,-1,flags)[0];}
// R257: shared longitude-only hypothetical provider, preserving lazy sidereal reads.
function readHypotheticalLongitude(backend,j,i,engine,sid){
  try {
    if(!Number.isFinite(j)||!Number.isInteger(i)||i<0||i>7)return null;
    const flag=engine?4:2,a=backend.swe_calc_ut(j,40+i,flag+sid());
    if((a[6]&7)!==flag||(a[6]&65536)!==sid())return null;
    return Number.isFinite(a[0])&&a[0]>=0&&a[0]<360?a[0]:null;
  }catch{return null;}
}
// R260: raw callback adapter and speed-aware hypothetical validation.
function readPlanetVector(backend,j,id,flags){return backend.swe_calc_ut(j,id,flags);}
function readHypotheticalMotion(calc,j,i,engine,sid){
  if(!Number.isFinite(j)||!Number.isInteger(i)||i<0||i>7)return null;
  const flag=engine?4:2;
  try{const a=calc(j,40+i,flag+256+sid());
    return (a[6]&7)===flag&&(a[6]&256)&&(a[6]&65536)===sid()&&Number.isFinite(a[0])&&a[0]>=0&&a[0]<360&&Number.isFinite(a[3])?[a[0],a[3]]:null;
  }catch{return null;}
}
// R258: shared raw minor-body read; import probe and precision validation remain distinct.
function readMinorVector(backend,j,id,sid=0){return backend.swe_calc_ut(j,1e4+id,258+sid);}
// R259: preserve direction-specific null validation and propagated backend errors.
function readDirectionVector(backend,j,id,engine,flags){
      const requested=engine?4:2;
      const a=backend.swe_calc_ut(j,id,requested|256|flags);
      if(!a||a.length<7||!a.slice(0,6).every(Number.isFinite)||(a[6]&7)!==requested||
        !(a[6]&256)||(a[6]&65536)!==0||(a[6]&2048)!==(flags&2048))return null;
      return a;
}
// R261: explicit backend, preserve native return and exception contracts.
function readGlobalEclipse(backend,j,flags,lunar,backward){return lunar?backend.swe_lun_eclipse_when(j,flags,0,backward):backend.swe_sol_eclipse_when_glob(j,flags,0,backward);}
function readMoonIllumination(backend,j,flags){return backend.swe_pheno_ut(j,1,flags)[1];}
function readAyanamsaVector(backend,j,flags){return backend.swe_get_ayanamsa_ex_checked_ut(j,flags);}
function readLocalEclipse(backend,j,flags,lon,lat,lunar){return backend[lunar ? "swe_lun_eclipse_when_loc" : "swe_sol_eclipse_when_loc"](j,flags,[lon,lat,0],false);}
export {readLocalEclipse,readGlobalEclipse,readMoonIllumination,readAyanamsaVector,readPlanetVector,readHypotheticalMotion,readDirectionVector,readMinorVector,readHypotheticalLongitude,readObliquity,readHouseFrame,readSiderealHours,readTrueAltitude,lotSectCore,ephemerisCore,createEphemerisService,sectFromAltitude,readCheckedEphemeris};

// R263: shared star lookup orchestration; caller retains its preflight policy.
export function readFixedStar(read,preflight,catalog,name,j,engine,coord,identityOf,checkedStar){
 return checkedStar(read,preflight,identityOf(catalog,name),name,j,engine,coord);
}

// Backend-specific metadata and time access remain behind the provider boundary.
export function readEngineVersion(backend){return backend.swe_version();}
export function readEngineTimeScales(backend,j){return backend.timeScales(j);}
export function installMinorFile(backend,name,bytes){return typeof backend.installMinorFile==='function'?backend.installMinorFile(name,bytes):backend.wasm.FS.createDataFile("/ephe",name,bytes,true,true,true);}
export function removeMinorFile(backend,path){return typeof backend.removeMinorFile==='function'?backend.removeMinorFile(path):backend.wasm.FS.unlink(path);}
export function readMinorName(backend,id){return backend.swe_get_planet_name(1e4+id);}

// R269: explicit backend star reader; preserve method receiver.
export function readStarVector(backend,...args){return backend.swe_fixstar2_ut(...args);}
