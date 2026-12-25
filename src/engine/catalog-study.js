function catalogAspectRows(x,natal,orb){
  const rows=[];
  if(!uValid(x))return rows;
  for(let target=0;target<11;target++){
    if(!uValid(natal[target]))continue;
    const separation=Math.abs(diff(x,natal[target]));
    const angle=[0,60,90,120,180].find(a=>Math.abs(separation-a)<=orb);
    if(angle!==undefined)rows.push({target,angle,difference:separation-angle});
  }
  return rows;
}

function minorCatalogStudy(input,service){
  const {J,T,engine,selected,minorIds=[],orb,stations=false}=input;
  const natal=chartDisplayTimeFilter(service.chart(J,engine,input),input.birthTimeStatus).map(p=>p?.[0]??null);
  function calculate(point,minor){
    const warnings=[];
    const rows=selected.map(index=>{
      const read=t=>index<6?point(t,index+11):minor(t,minorIds[index-6]);
      function position(t){
        const p=read(t);
        if(!p)return null;
        return {longitude:p[0],speed:p[1],house:houseIndex(p[0],natal),aspects:catalogAspectRows(p[0],natal,orb)};
      }
      const birth=position(J),transit=position(T);
      if(!birth||!transit)warnings.push({code:'POINT_UNAVAILABLE',index,birth:!birth,transit:!transit});
      const events=[];
      let incomplete=false;
      if(stations){
        const scan=motionStations(t=>read(t)?.[1],T,T+30);
        incomplete=scan.missing;
        for(const hit of scan.events){
          const p=read(hit.t);
          if(!p){incomplete=true;continue;}
          events.push({t:hit.t,retro:hit.retro,longitude:p[0]});
        }
        if(incomplete)warnings.push({code:'STATION_MISSING',index});
      }
      return {index,asteroidId:index<6?null:minorIds[index-6],birth,transit,events,incomplete};
    });
    return {data:{rows},warnings};
  }
  return service.withPoints?service.withPoints(J,engine,input,calculate):
    calculate((t,i)=>service.point(t,i,engine,input),(t,i)=>service.minor(t,i,input));
}

function primaryDirectionStudy(input,service){
  const {J,engine,lat,lon,node,candidateJ}=input;
  const run=j=>{
    const {siderealHours,eps}=service.directionFrame(j);
    const ramc=r32Norm(siderealHours*15+lon);
    return r32Model(j,(t,i,f)=>engine===1&&i===10&&node==='Gerçek'?null:
      service.directionPoint(t,i,engine,node,f),ramc,eps,lat,input);
  };
  const result=run(J);
  if(candidateJ!==undefined){
    const candidate=run(candidateJ);
    const byId=new Map(candidate.all.map(c=>[c.id,c]));
    result.candidateMissing=candidate.missing;
    result.comparison=result.rows.map(row=>{
      const match=byId.get(row.id);
      const days=match&&Math.abs(match.arc-row.arc)<180?(match.age-row.age)*R32_YEAR:null;
      return {row,match:match??null,days,outside:!!match&&match.age>result.opt.limit};
    });
  }
  return result;
}

function validArchiveCases(records){
  return Array.isArray(records)&&Array.from(records).every(record=>{
    const p=record?.p;
    if(typeof record?.name!=='string'||!p||!calculationSettingsValid(p))return false;
    if(![p.lat,p.lon].every(x=>(typeof x==='number'||typeof x==='string'&&x.trim()!=='')&&Number.isFinite(+x))
       ||Math.abs(+p.lat)>=90||Math.abs(+p.lon)>180)return false;
    try{jd(p.date,p.time,p.zone);return true;}catch{return false;}
  });
}
function archiveStudy(input,service){
  return scanArchive(input.cases,input,{
    julianDay:jd,sign:x=>Math.floor(mod2(x)/30),home:houseIndex,
    calculate:(date,p)=>chartDisplayTimeFilter(service.chart(date,calculationSettings.engines.indexOf(p.engine),p),p.birthTimeStatus)
  }).map(row=>({...row,longitude:row.longitude??null,place:row.place??''}));
}
function kernelStudy({J,tolerance},service){
  const rows=service.kernelRows(J).map(v=>({...v,above:!v.error&&Math.abs(v.delta)>tolerance}));
  return {rows,above:rows.filter(v=>v.above).length,missing:rows.filter(v=>v.error).length};
}
