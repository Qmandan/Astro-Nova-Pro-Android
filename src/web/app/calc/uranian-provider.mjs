import {readPlanetVector,readAyanamsaVector} from './ephemeris-core.mjs';
import {resolveUranianScanPoint} from './exact-core.mjs';
import {resolveUranianExtras,resolveUranianAries} from './pictures.mjs';
export function createUranianProvider(sw,{sid,precisionSkyPoint,precisionPoint,skyPoint}){
  const planet=(j,i,f)=>readPlanetVector(sw,j,i,f);
  return Object.freeze({
    scan:(j,b,e)=>resolveUranianScanPoint(j,b,e,sid,planet,precisionSkyPoint,precisionPoint),
    extras:(j,e,labels,selected,minorIds,userBodies,hypothetical)=>resolveUranianExtras(j,e,sid,labels,selected,minorIds,userBodies,hypothetical,skyPoint,planet),
    aries:(j,e)=>resolveUranianAries(j,e,sid(),(t,f)=>readAyanamsaVector(sw,t,f))
  });
}
