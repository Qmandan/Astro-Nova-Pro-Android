// One isolated backend per runtime. No UI or storage is required.
import {swissProvider,fixedStarCatalogText,r33StarCatalog,r33StarIdentity,r33CheckedStar} from './swiss-provider.mjs';
import {createEngineLifecycle} from './civil-engine.mjs';
import {readStarVector,readFixedStar,createEphemerisService} from './ephemeris-core.mjs';
import {chartEngine} from './chart-engine.mjs';

export async function createStudyRuntime({kernelBuffer}={}){
  const lifecycle=createEngineLifecycle(swissProvider);
  const backend=await lifecycle.start();
  const ensureOpen=()=>{if(lifecycle.status().state!=='ready')throw Error('Analiz motoru kapatıldı.');};
  try {
  const catalog=r33StarCatalog(fixedStarCatalogText);
  const base={...createEphemerisService(backend,{z:'Tropikal'}),
    stars: (id,input)=>{
      const {engine,z}=input, flag=engine?4:2, sid=z==='Tropikal'?0:65536;
      const mode={Lahiri:1,Raman:3,Krishnamurti:5}[z]||0;
      const read=(j,i,coord)=>{const a=backend.swe_calc_ut(j,i,flag|coord);if(!a||!Number.isInteger(a[6])||(a[6]&7)!==flag||(a[6]&(2048|65536))!==coord||!a.slice(0,3).every(Number.isFinite))throw Error('Invalid ephemeris');return a.slice(0,3);};
      try{backend.swe_set_sid_mode(mode,0,0);return chartEngine.starStudyData({...input,id,starNames:chartEngine.starCatalogNames(fixedStarCatalogText),readStar:(name,j,physical)=>readFixedStar((...args)=>readStarVector(backend,...args),t=>{read(t,0,0);read(t,1,0);return true;},catalog,name,j,engine,physical?2048:sid,r33StarIdentity,r33CheckedStar),readPlanet:(j,i)=>read(j,i,2048),home:(x,p)=>chartEngine.houseIndex(x,p)??'—'});}finally{backend.swe_set_sid_mode(0,0,0);}
    },
    election:input=>createEphemerisService(backend,{z:'Tropikal'}).withPoints(input.T,input.engine,input,read=>{
      const {T,days,minutes,i2,j,angle,orb,off,policy,topic,topicGate,engine,lat,lon,h,z}=input;
      const cfg=input, hours=chartEngine.r31HourEngine(backend,engine,lon,lat,off);
      const moonCalendar=chartEngine.r31MoonCalendar(read,T,cfg.r31Next?days:1);
      const voc=cfg.eVoc?chartEngine.r29VocCalendar(read,T,T+days,cfg.eVoc%2===0?[0,2,3,4,5,6,7,8,9]:[0,2,3,4,5,6]):null;
      const houses=t=>{const raw=backend.swe_houses_ex(t,z==='Tropikal'?0:65536,lat,lon,'PKEWRC'[['Placidus','Koch','Eşit','Tam burç','Regiomontanus','Campanus'].indexOf(h)]);const cusps=raw.cusps.slice(1),ac=raw.ascmc[0];if(!chartEngine.r31HouseInfo(cusps,ac,ac))throw Error('Invalid houses');return {cusps,ac};};
      return chartEngine.r31ElectionScan({cfg,T,days,step:minutes/1440,i2,j,angle,read,orb,off,policy,hours,moonCalendar,voc,houses,sectAt:t=>chartEngine.lotSectCore(t,engine,lon,lat,backend),topic,topicGate});
    }),
    localEclipses:({from,to,engine,lon,lat})=>chartEngine.localEclipses(backend,from,to,engine?4:2,lon,lat),
    rise:({T,i,engine,lon,lat,kind,center})=>chartEngine.r31Rise(backend,T,i,engine,lon,lat,kind,center),
    planetaryHours:({T,engine,lon,lat,offset})=>chartEngine.r31HourEngine(backend,engine,lon,lat,offset).at(T)
  };
  const kernel=kernelBuffer==null?null:chartEngine.readKernel(kernelBuffer);
  const service=kernel?{...base,kernelRows:j=>chartEngine.compareKernel(backend,kernel,j)}:base;
  return Object.freeze({
    execute:request=>{ensureOpen();return chartEngine.studyExecute(request,service);},
    steps:request=>{
      ensureOpen();
      const iterator=chartEngine.studySteps(request,service);
      return (function*(){try{while(true){ensureOpen();const result=iterator.next();if(result.done)return result.value;yield result.value;}}finally{iterator.return();}})();
    },
    close:()=>lifecycle.close(),
    status:()=>lifecycle.status().state,
    contract:chartEngine.studyContract,
    ids:chartEngine.studyContractIds
  });
  } catch(error){lifecycle.close();throw error;}
}
