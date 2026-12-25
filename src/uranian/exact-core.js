function uranianExactContacts(rows, movers, d, from, to, step=1/8) {
  if(![22.5,45,90,360].includes(d)||!Number.isFinite(from)||!Number.isFinite(to)||!(to>from)||!Number.isFinite(step)||step<=0) throw Error('Geçersiz tarama');
  
  const targets=new Map(), events=[], missing=[];
  for(const r of rows) {
    if(!uValid(r.mid)){missing.push({name:r.n,error:'Geçersiz natal orta nokta'});continue;}
    for(const a of uAxisTargets(r.mid,d)){if(!targets.has(a))targets.set(a,new Set());targets.get(a).add(r.n);}
  }
  const samples=Math.ceil((to-from)/Math.min(step/64,1/64))+1;
  const work=samples*targets.size*movers.length;
  if(samples*movers.length>500000||work>250000000)
    return {events:[],missing:[{name:'Tarama',error:'İş yükü sınırı: süreyi kısaltın, odağı/orbu veya hareketli gösterge seçimini azaltın. Kısmi sonuç üretilmedi.'}]};
  for(const mover of movers){
    if(!targets.size)break;
    try{
      const found=crossings(mover.read,[...targets.keys()],from,to,step);
      const staged=[];
      for(const hit of found){
        const v=mover.read(hit.t);
        if(!v||!Number.isFinite(v[0])||!Number.isFinite(v[1]))throw Error('Kesin temas konumu veya hızı eksik');
        if(Math.abs(uGap(v[0],hit.angle,360))>1e-6)throw Error('Kesin temas kalıntısı 0,000001° sınırını aştı');
        const speed=v[1], direction=Math.abs(speed)<=1e-7?'Durağan':speed>0?'Direkt':'Retrograd';
        for(const n of targets.get(hit.angle)) staged.push({t:hit.t,angle:hit.angle,mover:mover.n,target:n,speed,direction});
      }
      events.push(...staged);
    }catch(e){missing.push({name:mover.n,error:String(e.message||e)});}
  }
  return {events:events.sort((a,b)=>a.t-b.t),missing};
}
function uranianScanConfig(cfg,T){
  const offset=Number(cfg.uxOffset??0),days=Number(cfg.uxDays??7);
  if(!Number.isFinite(T)||!Number.isInteger(offset)||Math.abs(offset)>36500||!Number.isInteger(days)||days<1||days>366) throw Error('Tarama: başlangıç farkı ±36500 gün, süre 1–366 gün olmalı.');
  const ids=Array.from({length:11},(_,i)=>i).filter(i=>cfg['uxP'+i]!==0);
  return {from:T+offset,to:T+offset+days,ids};
}
function uranianScanBodies(ids,settings,labels,baseIds,custom){
  const out=ids.map(i=>({i,n:labels[i],asteroid:false})),seen=new Set();
  for(const k of uranianAsteroidSelection(settings,Math.max(0,labels.length-11))){
    const i=k+11,id=baseIds[k]??custom[k-baseIds.length]?.id;
    if(!Number.isInteger(id)||seen.has(id))continue;
    seen.add(id);out.push({i,n:'Asteroid '+id+' · '+labels[i],asteroid:true});
  }
  if(settings.uh!==false) ["Cupido","Hades","Zeus","Kronos","Apollon","Admetos","Vulkanus","Poseidon"].forEach((n,i)=>out.push({i,n:"Uranyen · "+n,hypothetical:true}));
  return out;
}
function uranianSolarMover(natal, sun, J, readSun) {
  const valid=x=>Number.isFinite(x)&&x>=0&&x<360;
  return t=>{
    if(!valid(natal)||!valid(sun)||!Number.isFinite(J)||!Number.isFinite(t))return null;
    const v=readSun(J+(t-J)/365.2422);
    if(!v||!valid(v[0])||!Number.isFinite(v[1]))return null;
    return [uNorm(natal+solarArcSigned(sun,v[0])),v[1]/365.2422];
  };
}
function uranianProgressMover(J, readPoint) {
  return t=>{
    if(!Number.isFinite(J)||!Number.isFinite(t))return null;
    const v=readPoint(J+(t-J)/365.2422);
    if(!v||!Number.isFinite(v[0])||v[0]<0||v[0]>=360||!Number.isFinite(v[1]))return null;
    return [v[0],v[1]/365.2422];
  };
}
function uranianCombinedRows(groups){
  return groups.flatMap(g=>g.events.map(e=>({...e,method:g.method}))).sort((a,b)=>a.t-b.t);
}
function uranianContactPhase(gap,speed,d){
  if(!Number.isFinite(gap)||!Number.isFinite(speed))return 'Belirsiz';
  if(Math.abs(gap)<=1e-8)return 'Kesin';
  if(Math.abs(Math.abs(gap)-d/2)<=1e-8)return 'Belirsiz';
  if(Math.abs(speed)<=1e-7)return 'Durağan';
  return gap*speed<0?'Yaklaşan':'Uzaklaşan';
}

// Explicit ephemeris port, with the existing precision and minor-body policies.
function createUranianScanReader(service,settings,engine,minorIds=[],custom=[]){
  if(!service||['point','minor','hypothetical'].some(k=>typeof service[k]!=='function')||![0,1].includes(engine)||!settings)throw new TypeError('Invalid scan provider');
  const context={...settings}, ids=minorIds.slice(), extras=custom.map(x=>x.id);
  return (j,b)=>{
    if(!Number.isFinite(j)||!b||!Number.isInteger(b.i)||b.i<0)return null;
    if(b.hypothetical)return service.hypothetical(j,b.i,engine,context);
    if(engine===1&&b.i===10&&context.node==='Gerçek')return null;
    if(b.i<17)return service.point(j,b.i,engine,context);
    if(!b.asteroid)return null;
    const id=ids[b.i-17]??extras[b.i-17-ids.length];
    return Number.isInteger(id)?service.minor(j,id,context):null;
  };
}

// Shared request orchestration; the numerical crossing algorithm is unchanged.
function uranianScanRequest(request, service){
  try{
    const {method,rows,bodies,scale,from,to,natalDay,natal,settings,engine,minorIds=[],custom=[]}=request;
    if(!['Transit','Solar Arc','Sekonder progresyon'].includes(method)||!Array.isArray(rows)||!Array.isArray(bodies)||!bodies.every(b=>b&&Number.isInteger(b.i)&&typeof b.n==='string')|| (method!=='Transit'&&!Number.isFinite(natalDay))||(method==='Solar Arc'&&!Array.isArray(natal)))throw Error('Geçersiz tarama isteği');
    const read=createUranianScanReader(service,settings,engine,minorIds,custom),cache=new Map();
    const sun=j=>{if(!cache.has(j))cache.set(j,read(j,{i:0}));return cache.get(j);};
    const movers=bodies.map(b=>({n:b.n,read:method==='Transit'?j=>read(j,b):method==='Sekonder progresyon'?uranianProgressMover(natalDay,j=>read(j,b)):uranianSolarMover(b.asteroid||b.hypothetical?read(natalDay,b)?.[0]:engine===1&&b.i===10&&settings.node==='Gerçek'?null:natal[b.i],natal[0],natalDay,sun)}));
    const data=uranianExactContacts(rows,movers,scale,from,to,method==='Transit'?1/8:1);
    return {success:true,data,warnings:data.missing,errors:[]};
  }catch(e){return {success:false,data:null,warnings:[],errors:[{code:'SCAN_FAILED',message:String(e.message||e)}]};}
}

// Shared batch result boundary; individual failures remain isolated.
function uranianScanBatch(scans, common, service){
  return scans.map(scan=>uranianScanRequest({...scan,...common},service));
}
function uranianScanDisplayResult(method,result){
  return result.success?result.data:{events:[],missing:result.errors.map(e=>({name:method,error:e.message}))};
}

function uranianPhaseData({rows,scale:d,orb,transitDay:T,natalDay:J,bodies,settings,engine,minorIds=[],custom=[]},service){
  const readPoint=createUranianScanReader(service,settings,engine,minorIds,custom),out=[],missing=[];
  const sun=readPoint(J,{i:0})?.[0];
  for(const b of bodies){
    const read=j=>readPoint(j,b);
    const natal=read(J)?.[0];
    for(const [method,v] of [['Transit',read(T)],['Solar Arc',uranianSolarMover(natal,sun,J,j=>readPoint(j,{i:0}))(T)],['Sekonder progresyon',uranianProgressMover(J,read)(T)]]){
      if(!v||!Number.isFinite(v[0])||!Number.isFinite(v[1])){missing.push(method+' / '+b.n);continue;}
      for(const r of rows){const g=uGap(v[0],r.mid,d);if(Math.abs(g)<=orb+1e-10)out.push({method,n:b.n,target:r.n,g,speed:v[1],phase:uranianContactPhase(g,v[1],d)});}
    }
  }
  out.sort((a,b)=>Math.abs(a.g)-Math.abs(b.g));
  return {out,missing};
}

// Module orchestration: Julian days and explicit settings, no UI state.
function uranianModuleRequest(request,service){
  try{
    const {engine,settings,preferences={},names,glyph=[],colors=[],minorIds=[],custom=[],minorNames=[],lotNames=[],lotValues=[],dial=90,orb=1,focus,view={},pictureKind=0,pictureFilter=0,scans=[]}=request;
    const resolveDay=(day,civil)=>{
      if(civil==null)return day;
      if(day!=null)throw Error('Julian gün ve yerel tarih birlikte verilemez');
      const {date,time,offset,zone}=civil;
      if(offset!=null&&zone!=null&&!timezoneChoices(date,time,zone).includes(offset))throw Error('UTC farkı saat dilimiyle uyumsuz');
      return jd(date,time,offset??(zone?timezoneAt(date,time,zone):undefined));
    };
    const natalDay=resolveDay(request.natalDay,request.natalCivil),transitDay=resolveDay(request.transitDay,request.transitCivil);
    if(![natalDay,transitDay,orb].every(Number.isFinite)||orb<0||orb>5||!uDial(dial)||!Array.isArray(names)||names.length<31||!Array.isArray(scans))throw Error('Geçersiz modül isteği');
    const chartCache=new Map();
    const read=j=>{if(!chartCache.has(j))chartCache.set(j,service.chart(j,engine,settings).map(v=>v?.[0]));return chartCache.get(j).slice();};
    const natal=read(natalDay),transit=read(transitDay),progressed=read(natalDay+(transitDay-natalDay)/365.2422);
    const providers=uranianIndicatorProviders(service,settings,engine,minorIds,custom);
    const minorVals=minorNames.map((_,i)=>providers.minorPoint(natalDay,17+i)?.[0]);
    let N=lotNames,X=lotValues;
    if(request.calculateLots===true){
      if(lotNames.length||lotValues.length)throw Error('Hazır ve hesaplanan noktalar birlikte verilemez');
      N=names.slice(0,31);X=natal.slice(0,31);
      const sect=request.uncertainBirth!==false?null:request.sect??service.sect?.(natalDay,engine,settings)??null;
      appendStandardLots(N,X,sect);
      const sources=formulaSourceData(N,X,names,transit.map(x=>[x]),minorIds,i=>providers.minorPoint(natalDay,i));
      for(const v of evaluateList(request.formulas??[],...sources)){N.push(v.name);X.push(v.x);}
    }
    const base=uranianPreparedData({natal,transit,natalDay,transitDay,lotNames:N,lotValues:X,minorNames,minorVals,settings:preferences,names,glyph,colors},providers,{focus,dial,orb,nodeBlocked:engine===1&&settings.node==='Gerçek',uncertainBirth:request.uncertainBirth!==false});
    const {points,prepared,hits,safe}=base;
    if(!prepared.q)throw Error('Geçerli natal konum yok');
    const {list,q,trans,rows}=prepared;
    const extraOptions={cfg:preferences,names,builtNames:minorNames.slice(0,minorIds.length),userBodies:custom};
    const layers=uranianPreparedTimedLayers(natal,progressed,natalDay,transitDay,extraOptions,providers);
    const exact=uranianScanBatch(scans,{rows:safe.exactHits,scale:dial,natalDay,natal,settings,engine,minorIds,custom},service);
    return {success:true,data:{natal,transit,progressed,lotNames:N,lotValues:X,layers,points,rows,hits,personal:uranianPersonalPoints(natal,transit,providers.aries(natalDay),providers.aries(transitDay)),pictures:uranianPictureData(list,q,trans,dial,orb,pictureKind,pictureFilter,request.pictureTransit===true),combined:uranianCombinedAxisData(hits,layers,dial,orb),dial:uranianPreparedDial(base,dial,view,providers.minorId),exact},warnings:[...safe.unsafeNames].map(name=>({code:'UNSAFE_TARGET',name})),errors:[]};
  }catch(e){return {success:false,data:null,warnings:[],errors:[{code:'MODULE_FAILED',message:String(e.message||e)}]};}
}

function uranianPreparedData(input,providers,{focus,dial,orb,nodeBlocked,uncertainBirth}){
  const points=uranianIndicatorData(input,providers);
  const prepared=uranianNatalTargets(points,focus,dial,orb);
  const hits=prepared.rows.filter(r=>Math.abs(r.gap)<=orb+1e-10);
  const safe=prepared.q?uranianSafeTargets(points,prepared.q,hits,{nodeBlocked,uncertainBirth,labels:input.names}):null;
  return {points,prepared,hits,safe};
}

// R154: shared drawing boundary for prepared data.
function uranianPreparedDial(base,dial,view={},minorId=()=>null){
  const {list,q}=base.prepared;
  if(!q)throw Error("Geçerli natal konum yok");
  return renderUranianDial({d:dial,list,q,hits:base.hits,uv:view,minorId});
}

function uranianPreparedTimedLayers(natal,progressed,natalDay,transitDay,options,providers){
  const progressDay=natalDay+(transitDay-natalDay)/365.2422;
  return uranianTimedLayers(natal,progressed,options.names,uranianRelationshipIndicators(natalDay,options,providers),uranianRelationshipIndicators(progressDay,options,providers));
}

// One explicit request for dial phase and enabled exact scans.
function uranianDialScans({common,preferences,transitDay,orb,scanNames,scanIds},service){
  const bodiesFor=c=>uranianScanBodies(c.ids,preferences,scanNames,scanIds,common.custom||[]);
  const phaseConfig=uranianScanConfig({...preferences,uxOffset:0,uxDays:1},transitDay);
  const phase=uranianPhaseData({...common,bodies:bodiesFor(phaseConfig),transitDay,orb},service);
  const methods=[['Transit','uxRun'],['Solar Arc','uxSolar'],['Sekonder progresyon','uxProgress']].filter(([,key])=>preferences[key]===1).map(([method])=>method);
  if(!methods.length)return {phase,groups:[],error:null};
  let c;try{c=uranianScanConfig(preferences,transitDay)}catch(e){return {phase,groups:[],error:e.message};}
  const scans=methods.map(method=>({method,from:c.from,to:c.to,bodies:bodiesFor(c)}));
  const results=uranianScanBatch(scans,common,service);
  return {phase,groups:results.map((r,i)=>({method:methods[i],...uranianScanDisplayResult(methods[i],r)})),error:null};
}
