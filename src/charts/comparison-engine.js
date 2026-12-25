// Pure comparison data model; callers supply calculated positions and archive resolver.
function comparisonLayers(views, order, resolveArchive) {
  if (!Array.isArray(order) || order.length < 1 || order.length > 4 || new Set(order).size !== order.length) throw new RangeError('Invalid ring order');
  return order.map(i => {
    if (!Number.isInteger(i) || i < 0) throw new RangeError('Invalid ring index');
    const layer = views[i] || (resolveArchive && resolveArchive(i));
    if (!layer || !Array.isArray(layer.v)) throw new RangeError('Missing ring data');
    return layer;
  });
}
function comparisonRows(layers, list) {
  return list.map(i => ({ index:i, cells:layers.map(layer => ({ longitude:layer.v[i], retrograde:layer.speed?.[i]<0 })) }));
}
function comparisonSelection(order, slot, index, available) {
  if (!Number.isInteger(slot)||slot<0||slot>=order.length||!Number.isInteger(index)||index<0||index>=available) throw new RangeError('Invalid ring selection');
  const next=order.slice(), old=next.indexOf(index);
  if(old>=0) next[old]=next[slot];
  next[slot]=index;
  return next;
}

function comparisonMainLayers({natal,transit,dates,names,notice,calculate,filter,extendRing,uValid,uNorm,solarArcSigned}) {
  const a2 = natal, b = transit;
  const prog = calculate(dates[0] + (dates[1] - dates[0]) / 365.2422);
  function shift(delta) {
    return a2.map((q) => uValid(q?.[0]) && Number.isFinite(delta) ? [uNorm(q[0] + delta), null] : null);
  }
  return [a2, b, prog, shift(solarArcSigned(a2[0]?.[0],prog[0]?.[0])), shift(a2[10] ? -a2[10][0] : null)].map((raw,i2)=>i2===1?raw:filter(raw)).map((raw, i2) => ({ name: names[i2]+(i2===1?"":notice), raw, v: raw.map((q) => q?.[0]), speed: raw.map((q) => q?.[1]) })).map((v,i)=>extendRing(v,[dates[0],dates[1],dates[0]+(dates[1]-dates[0])/365.2422,dates[0],dates[0]][i],i===3?(prog[0]&&a2[0]?prog[0][0]-a2[0][0]:NaN):i===4?(a2[10]?-a2[10][0]:NaN):null))
}

// Archive profile preparation and calculation orchestration, without UI state.
function comparisonProfileLayer(profile, {settings, julianDay, calculate, filter, extend, escape, notice}) {
  const context = {...settings, lat:profile.lat, lon:profile.lon};
  const date = julianDay(profile.date, profile.time, profile.zone);
  const raw = filter(calculate(date, context), profile.birthTimeStatus, context).slice();
  return extend({name:escape(profile.name)+notice(profile.birthTimeStatus), raw, v:raw.map(x=>x?.[0]), speed:raw.map(x=>x?.[1])}, date, context);
}
function comparisonProfiles(existing, cases, normalizeStatus) {
  const next=existing.slice();
  for(const {p:q,name} of cases){
    const profile={name,date:q.date,time:q.time,zone:q.zone,lat:q.lat,lon:q.lon,birthTimeStatus:normalizeStatus(q.birthTimeStatus)};
    if(!next.some(x=>Object.keys(profile).every(k=>x[k]===profile[k]))) next.push(profile);
  }
  return next;
}

// True solar arc = ecliptic motion of the secondary progressed Sun;
// Naibod is a different, fixed mean key. Both preserve all angular separations.
function solarArcSigned(natal,progressed){return uValid(natal)&&uValid(progressed)?uGap(progressed,natal,360):null;}
function solarArcShift(V,arc){return V.map(x=>uValid(x)&&Number.isFinite(arc)?uNorm(x+arc):null);}

// Select the existing six built-in minor bodies, catalog and user additions.
// The ring indexes intentionally skip the twelve house cusps and two axes.
function comparisonMinorEntries({names,builtNames,minorIds,userBodies,layerKeys}) {
  const seen=new Set();
  return names.slice(11,17).concat(builtNames,userBodies.map(o=>o.n)).flatMap((n,j)=>{
    const id=[1,2,3,4,2060,5145][j]??minorIds[j-6]??userBodies[j-6-minorIds.length]?.id;
    if(!layerKeys.includes('minor:'+n)||!Number.isInteger(id)||seen.has(id))return [];
    seen.add(id);
    return [{id,n,j,i:j<6?j+11:j+25}];
  });
}

// Data-only extension. readMinor(epoch,id) supplies a Swiss-validated point.
function comparisonExtendRing(view,epoch,delta,entries,readMinor) {
  const v=view.v.slice(),speed=(view.speed||[]).slice(),raw=(view.raw||[]).slice();
  for(const e of entries)if(e.j>=6){
    const q=Number.isFinite(epoch)?readMinor(epoch,e.id):null;
    const x=q&&Number.isFinite(q[0])&&(delta===null||Number.isFinite(delta))?(delta===null?q[0]:((q[0]+delta)%360+360)%360):null;
    v[e.i]=x;
    speed[e.i]=x===null||delta!==null?null:q[1];
    raw[e.i]=x===null?null:[x,speed[e.i]];
  }
  return {...view,v,speed,raw};
}

// A synchronous, explicit comparison context. The caller owns the backend
// and supplies its previous zodiac configuration for restoration.
function comparisonSession({ephemeris,backend,settings,restoreSettings=settings,engine,entries,julianDay,escape=name=>name,displayOnly=false}) {
  const context={...settings},restore={...restoreSettings},selected=entries.map(entry=>({...entry}));
  const filter=displayOnly?chartDisplayTimeFilter:chartTimeFilter;
  const extend=(view,date,delta,config)=>comparisonExtendRing(view,date,delta,selected,
    (epoch,id)=>ephemeris.minorPoint(backend,epoch,id,config));
  return Object.freeze({
    profileLayer(profile){
      return ephemeris.withSettings(backend,context,restore,()=>comparisonProfileLayer(profile,{
        settings:context,julianDay,
        calculate:(date,config)=>ephemeris.calculate(backend,date,engine,config),
        filter,extend:(view,date,config)=>extend(view,date,null,config),
        escape,notice:chartTimeNotice
      }));
    },
    mainLayers({natal,transit,dates,names}){
      return ephemeris.withSettings(backend,context,restore,()=>comparisonMainLayers({
        natal,transit,dates,names,notice:chartTimeNotice(context.birthTimeStatus),
        calculate:date=>ephemeris.calculate(backend,date,engine,context),
        filter:raw=>filter(raw,context.birthTimeStatus),
        extendRing:(view,date,delta)=>extend(view,date,delta,context),
        uValid,uNorm,solarArcSigned
      }));
    }
  });
}

function chartPairRows(A2,V,aspect,diff,body){
  let rows = [];
  for (let i2 of Array.from({length:11},(_,i)=>i))
    for (let j of Array.from({length:11},(_,i)=>i)) {
      let a2 = aspect(A2[i2], V[j]);
      if (a2)
        rows.push([
          body(i2),
          body(j),
          a2,
          Math.abs(Math.abs(diff(A2[i2], V[j])) - parseInt(a2))
        ]);
    }
  return rows.sort((a2,b)=>a2[3]-b[3]);
}

// R95: harmonic and lunar phase data, independent of UI state.
function harmonicChartData(A2,J,T,ageH,harmOrigin,status,factor){
  const k=ageH===1?(T-J)/365.2422:ageH===2?Math.floor((T-J)/365.2422):factor;
  if(!(k>0&&k<=1e4))throw Error("Katsayı 0–10000 arasında olmalı.");
  const origin=[0,A2[29],A2[0]][harmOrigin||0];
  if(!Number.isFinite(origin)||(Number(harmOrigin||0)===1&&birthTimeUncertain(status)))throw Error("Harmonik: seçilen başlangıç noktası güvenilir değil veya eksik.");
  const v=chartTimeFilter(A2,status).map((x,i2)=>!Number.isFinite(x)||i2>=17&&i2<=28?null:mod2(mod2(x-origin)*k));
  return {k,v};
}
function lunarPhaseEvents(fn,l2,h2,step,scan){return scan(x=>diff(fn(x),0),l2,h2,step);}
function prenatalPhaseOrder(events,J){return events.filter(x=>x<J-1e-7).reverse();}

// R96: return event search and numeric result data.
function planetReturnEvents(natal,i,lo,hi,step,direction,precisionRead,read,crossings){
  let events=crossings(x=>{const v=precisionRead(x,i);return v?[v[0]-natal[0],v[1]]:null;},[0],lo,hi,step).map(r=>r.t);
  if(direction)events=events.filter(x=>(read(x,i)[1]<0?2:1)===direction);
  return events;
}
function planetReturnRows(events,i,natal,read){return events.map(j=>{const v=read(j,i);return {j,longitude:v[0],difference:(3600*Math.abs(diff(v[0],natal[0]))).toFixed(5),motion:Math.abs(v[1])<1e-7?"Durağan":v[1]<0?"Retro":"İleri"};});}
function prenatalPhaseRows(events,J,base,read,home,trig){return events.map(j=>{const v=read(j,1);return {j,days:(J-j).toFixed(3),longitude:v,house:home(v,base),aspect:trig(v,base)};});}
// R97: return search plans and existing solar/lunar search policy.
function returnSearchPlan(type,J,T,A,cfg,jan,long){
  const i=cfg.rplanet??3;
  let lo=T,hi=T+[31,366,1100,4500][cfg.rdays??1],step=i===1?0.125:0.5,fn=x=>long(x,i)-A[i];
  if(type!==54){const phases=[mod2(A[1]-A[0]),0,90,180,270,45,135,225,315];fn=x=>long(x,1)-long(x,0)-phases[cfg.phaseR||0];if(type===56){lo=J-[32,90,180,365][cfg.preDays||0];hi=J;}else hi=T+32;step=0.25;}
  if(hi>jan(2399))hi=jan(2399);
  return {i,lo,hi,step,fn};
}
function solarLunarReturn(i,T,year,birthDate,A,jan,long,scan){
  let j=scan(x=>diff(long(x,i),A[i]),i?T:jan(year),i?T+31:jan(year+1),i?0.5:2)[0],fallback=false;
  if(!j&&!i){const birthday=Date.UTC(year,+birthDate.slice(3,5)-1,+birthDate.slice(0,2))/864e5+24405875e-1;j=scan(x=>diff(long(x,0),A[0]),birthday-4,birthday+4,0.25)[0];fallback=!!j;}
  if(!j)throw Error('Dönüş bulunmadı');return {j,fallback};
}

// R98: existing progression and symbolic direction time scales.
function secondaryProgressDate(J,T){return J+(T-J)/365.2422;}
function progressionDatePlan(type,J,progress,cfg){
  const years=cfg.ageMode?Number((cfg.age??"30").replace(",",".")):progress-J;
  if(!Number.isFinite(years))throw Error("Yaş geçersiz");
  const j=J+years*(type===24?1:cfg.minorMonth?29.530589:27.321661);
  if(j<2378862||j>2597275)throw Error("İlerletilmiş tarih efemeris dışında");
  return {j,years};
}
function tertiaryProgressDate(J,T){return J+(T-J)/27.321661;}
function symbolicDirectionArc(J,T,sense,key,custom){
  const delta=(T-J)/365.2422*(sense?-1:1)*[1,3548.33/3600,custom][key||0];
  if(!Number.isFinite(delta))throw Error("Anahtar geçersiz");
  return delta;
}

function r33InputCoord(v){
 if(typeof v==="string"&&!v.trim())return null;
 const n=Number(String(v).replace(",","."));return Number.isFinite(n)?n:null;
}
function r33Location(lat,lon){return Number.isFinite(lat)&&Math.abs(lat)<90&&Number.isFinite(lon)&&Math.abs(lon)<=180;}
function relocationCoordinates(rawLat,rawLon){const lat=r33InputCoord(rawLat),lon=r33InputCoord(rawLon);return r33Location(lat,lon)?{lat,lon}:null;}
function relocationView(v,filter){const good=v.slice(17,31).every(Number.isFinite)&&houseIndex(0,v)!==null;return {good,shown:good?v:filter(v,"Bilinmiyor")};}
function horarySolarRows(V,seven,valid,sign,delta){return seven.slice(1).map(i=>{const sep=Math.abs(delta(V[i],V[0]));return {i,sep,status:!valid(V[i])||!valid(V[0])?"Eksik":sep<=17/60?"Cazimi":sep<8.5&&sign(V[i])===sign(V[0])?"Yanık":sep<=17?"Işın altında":"Serbest"};});}

// R174: serializable search plan; event scanning is a separate operation.
function returnPlanContractData(id,input){
 const {J,T,positions}=input;
 const jan=y=>Date.UTC(y,0,1)/864e5+2440587.5;
 const {i,lo,hi,step}=returnSearchPlan(id,J,T,positions,input,jan,()=>{throw Error('Unexpected ephemeris read');});
 if(hi<=lo)throw Error('Empty search interval');
 const target=id===54?positions[i]:[mod2(positions[1]-positions[0]),0,90,180,270,45,135,225,315][input.phaseR??0];
 return {i,lo,hi,step,target,kind:id===54?'planet-return':'lunar-phase'};
}

// R179: preserve the plan-only contract; explicit ephemeris settings request real events.
function returnEventContractData(id,input,read){
 const plan=returnPlanContractData(id,input);
 const {i,lo,hi,step,target}=plan;
 const point=(t,k)=>{const p=read(t,k);if(!p||!p.every(Number.isFinite))throw Error('Missing ephemeris point');return p;};
 const sample=t=>{const a=point(t,id===54?i:1);if(id===54)return [a[0]-target,a[1]];const b=point(t,0);return [a[0]-b[0]-target,a[1]-b[1]];};
 let events=crossings(sample,[0],lo,hi,step).map(r=>r.t);
 if(id===54&&input.returnDir)events=events.filter(t=>(point(t,i)[1]<0?2:1)===input.returnDir);
 if(id===56)events=prenatalPhaseOrder(events,input.J);
 return {...plan,events:events.map(j=>{const p=point(j,id===54?i:1);return {j,longitude:p[0],differenceArcsec:Math.abs(diff(sample(j)[0],0))*3600,speed:p[1],...(id===56?{daysBeforeBirth:input.J-j}:{})};})};
}
