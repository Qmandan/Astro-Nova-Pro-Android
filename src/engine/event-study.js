// Indices 0–16 use the standard catalog. Additional indices refer to minorIds.
function eventStudy(id,input,service){
  const {start,days,engine,z,node,minorIds=[]}=input;
  const settings={z,node};
  function run(point,minor){
    const read=(t,i)=>i<17?point(t,i):minor(t,minorIds[i-17]);
    const blocked=i=>i===10&&engine===1&&node==='Gerçek';
    return id===48?studyGraph(input,read,blocked):studyContacts(id,input,read,blocked);
  }
  if(service.withPoints)return service.withPoints(start,engine,settings,run);
  return run((t,i)=>service.point(t,i,engine,settings),(t,i)=>service.minor(t,i,settings));
}

function studyGraph({start,days,engine,movers,rate,scale},read,blocked){
  const warnings=[];
  const series=movers.map(body=>{
    let previous=null,missing=false;
    const samples=Array.from({length:days*rate+1},(_,k)=>{
      const t=start+k/rate,point=read(t,body);
      if(!point){previous=null;missing=true;return null;}
      const value=point[0]%scale;
      const segmentStart=previous===null||Math.abs(value-previous)>scale/2;
      previous=value;
      return {t,longitude:point[0],speed:point[1],value,segmentStart};
    });
    if(missing)warnings.push({code:'SAMPLE_MISSING',body});
    const scan=qualifiedMotionStationsCore(t=>read(t,body)?.[1],start,start+days,1/rate,body,engine,blocked(body));
    const stations=[];
    let incomplete=scan.missing;
    for(const event of scan.events){
      const point=read(event.t,body);
      if(!point){incomplete=true;continue;}
      stations.push({...event,longitude:point[0],value:point[0]%scale});
    }
    if(incomplete)warnings.push({code:'STATION_MISSING',body});
    return {body,samples,stations};
  });
  return {data:{series,scale,rate},warnings};
}

function studyContacts(id,input,read,blocked){
  const {start,days,movers,targets,angles,stepHours=3,order=0,method=0,J,natal}=input;
  const sky=id===67,events=[],warnings=[];
  const grid=angles.flatMap(x=>x===0||x===180?[x]:[x,-x]);
  for(const i of movers){
    const cache=new Map();
    function at(t,b){
      const key=b+'@'+t;
      if(cache.has(key))return cache.get(key);
      if(cache.size>=100000)cache.clear();
      const value=blocked(b)?null:read(t,b);
      cache.set(key,value);
      return value;
    }
    const moving=method===2?uranianSolarMover(at(J,i)?.[0],natal[0],J,t=>at(t,0)):
      method===1?uranianProgressMover(J,t=>at(t,i)):t=>at(t,i);
    for(const k of targets){
      if(sky&&i===k){
        if(movers.length===1&&targets.length===1)warnings.push({code:'SAME_BODY',i,k});
        continue;
      }
      if(blocked(i)||blocked(k)||(!sky&&(natal[k]==null||(k>=17&&birthTimeUncertain(input.birthTimeStatus))))){
        warnings.push({code:'POINT_UNAVAILABLE',i,k});continue;
      }
      const relative=t=>{
        const a=moving(t),b=sky?at(t,k):[natal[k],0];
        return a&&b?[a[0]-b[0],a[1]-b[1]]:null;
      };
      try{
        const hits=crossings(relative,grid,start,start+days,stepHours/24);
        for(const hit of hits){
          const j=hit.t,[x,speed]=moving(j);
          events.push({j,i,k,x,angle:Math.abs(hit.angle),speed,error:Math.abs(diff(relative(j)[0],hit.angle))*3600});
        }
      }catch(e){warnings.push({code:'SCAN_INCOMPLETE',i,k,message:String(e.message)});}
    }
  }
  events.sort((a,b)=>(order===1?a.angle-b.angle:order===2?a.i-b.i:0)||a.j-b.j);
  return {data:{events},warnings};
}
