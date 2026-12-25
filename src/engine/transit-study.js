// The provider supplies positions and speeds. Times are Julian days, angles are degrees.
function transitStudyEvents(id,input,service){
  const {start,days,engine,z,node,mover=0,stepHours=3,aspectSet=0,natal,targetHouses=false}=input;
  const end=start+days, step=stepHours/24, settings={z,node};
  const ten=Array.from({length:10},(_,i)=>i);
  const sky=id===19, events=[],warnings=[];
  const cusps=sky?null:birthTimeUncertain(input.birthTimeStatus)?Array(12).fill(null):natal.slice(17,29);
  const targets=sky?ten:targetHouses?Array.from({length:12},(_,i)=>17+i):[...ten,10,29,30];
  const blocked=i=>engine===1&&node==='Gerçek'&&i===10;
  const angles=aspectSet===2?Array.from({length:9},(_,i)=>22.5*i):
    aspectSet===1?[0,30,45,60,72,90,120,135,144,150,180]:[0,60,90,120,180];
  const grid=angles.flatMap(x=>x===0||x===180?[x]:[x,-x]);
  function scan(providerPoint){
    // Share exact-time positions across boundaries and aspect scans.
    const shared=Array.from({length:11},()=>new Map());
    function point(t,i){const cache=shared[i];if(cache.has(t))return cache.get(t);const value=providerPoint(t,i);if(cache.size>=50000)cache.delete(cache.keys().next().value);cache.set(t,value);return value;}
    let houseWarning=false;
    for(const body of ten){
      try{
        const result=transitBoundaryEvents(t=>point(t,body),start,end,.25,cusps,body,engine);
        if(result.houseMissing&&!houseWarning){
          warnings.push({code:'HOUSE_MISSING'});houseWarning=true;
        }
        if(result.missing)warnings.push({code:'STATION_MISSING',body});
        for(const event of result.events)events.push({...event,body});
      }catch(e){warnings.push({code:'BOUNDARY_ERROR',body,message:String(e.message)});}
    }
    // Bound memory for long scans; eviction only causes recomputation at the exact time.
    const caches=Array.from({length:11},()=>new Map());
    function read(t,i){
      const cache=caches[i];
      if(cache.has(t))return cache.get(t);
      if(cache.size>=50000)cache.delete(cache.keys().next().value);
      const value=point(t,i);
      cache.set(t,value);
      return value;
    }
    const available=targets.filter(target=>{
      if(sky||(!blocked(target)&&natal[target]!=null&&(target<17||!birthTimeUncertain(input.birthTimeStatus))))return true;
      warnings.push({code:'TARGET_MISSING',target});
      return false;
    });
    for(const body of mover===11?ten:[mover]){
      if(blocked(body)){warnings.push({code:'NODE_BLOCKED',body});continue;}
      let natalStations;
      for(const target of available){
        if(sky&&(body===target||(mover===11&&target<body)))continue;
        const relative=t=>{
          const a=read(t,body),b=sky?read(t,target):[natal[target],0];
          return a&&b?[a[0]-b[0],a[1]-b[1]]:null;
        };
        try{
          if(!sky&&!natalStations)natalStations=motionStations(t=>read(t,body)?.[1],start,end,step);
          for(const hit of crossings(relative,grid,start,end,step,undefined,sky?undefined:natalStations)){
            const longitude=read(hit.t,body)?.[0];
            if(!Number.isFinite(longitude))throw Error('Eksik temas konumu');
            events.push({type:'contact',body,target,t:hit.t,angle:hit.angle,direction:hit.direction,longitude});
          }
        }catch(e){warnings.push({code:'CONTACT_ERROR',body,target,message:String(e.message)});}
      }
    }
    return {events:events.sort((a,b)=>a.t-b.t),warnings};
  }
  return service.withPoints?service.withPoints(start,engine,settings,scan):scan((t,i)=>service.point(t,i,engine,settings));
}
