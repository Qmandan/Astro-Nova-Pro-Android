import {solarArcSigned, uNorm, uValid} from './midpoints.mjs';

function r33Location(lat,lon){return Number.isFinite(lat)&&Math.abs(lat)<90&&Number.isFinite(lon)&&Math.abs(lon)<=180;}
function r33InputCoord(v){
 if(typeof v==="string"&&!v.trim())return null;
 const n=Number(String(v).replace(",","."));return Number.isFinite(n)?n:null;
}
function solarArcShift(V,arc){return V.map(x=>uValid(x)&&Number.isFinite(arc)?uNorm(x+arc):null);}

export {r33Location, r33InputCoord, solarArcSigned, solarArcShift};

export function secondaryProgressJD(epoch,target){return epoch+(target-epoch)/365.2422;}
export function symbolicDirectionArc(epoch,target,sense,key,custom){return (target-epoch)/365.2422*(sense?-1:1)*[1,3548.33/3600,custom][key||0];}
export function readDirectedPoint(read,epoch,target,id,kind,natal,natalSun){
 if(!kind)return read(target,id);
 const v=read(secondaryProgressJD(epoch,target),kind===2?0:id);
 if(!v||kind===2&&(!natal||!uValid(natalSun)||!uValid(v[0])))return null;
 return [kind===2?uNorm(natal[0]+solarArcSigned(natalSun,v[0])):v[0],v[1]/365.2422];
}

// Return search: explicit providers; no UI state or formatted output.
export function resolveReturnTime(id,target,year,birthDate,natal,long,scan,diff){
 const jan=y=>Date.UTC(y,0,1)/864e5+24405875e-1;
 let jd=scan(x=>diff(long(x,id),natal[id]),id?target:jan(year),id?target+31:jan(year+1),id?0.5:2)[0];
 let fallback=false;
 if(!jd&&!id){
  const birthday=Date.UTC(year,+birthDate.slice(3,5)-1,+birthDate.slice(0,2))/864e5+24405875e-1;
  jd=scan(x=>diff(long(x,0),natal[0]),birthday-4,birthday+4,0.25)[0];
  fallback=!!jd;
 }
 if(!jd)throw Error("Dönüş bulunmadı");
 return {jd,fallback};
}

// Preserve the legacy time scales and age parsing exactly.
export function prepareProgressionTime(epoch,progress,kind,ageMode,age,minorMonth){
 const years=ageMode?Number((age??"30").replace(",",".")):progress-epoch;
 if(!Number.isFinite(years))throw Error("Yaş geçersiz");
 const jd=epoch+years*(kind===24?1:minorMonth?29.530589:27.321661);
 if(jd<2378862||jd>2597275)throw Error("İlerletilmiş tarih efemeris dışında");
 return {jd,years};
}
export function tertiaryProgressJD(epoch,target){return epoch+(target-epoch)/27.321661;}

// Preserve provider call order and return unformatted ring data.
export function prepareForecastViews(natal,transit,progress,ret,read,arc,shift){
 const sr=ret(0),lr=ret(1);
 const views=[natal,transit,read(progress),shift(natal,arc()),read(sr),read(lr),shift(natal,-natal[10])];
 return views.map((v,j)=>({v,name:["Natal","Transit","Progres (İkincil İlerletim)","Solar Arc","Güneş dönüşü","Ay dönüşü","Drakonik"][j]}));
}
