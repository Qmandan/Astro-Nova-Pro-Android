function stationNumericalWindow(read,hit,from,to){
  const band=1e-7,sign=hit.retro?1:-1;
  const safe=t=>{try{const v=read(t);return Number.isFinite(v)?v:null;}catch{return null;}};
  const v=safe(hit.t);
  if(v===null||Math.abs(v)>band)return null;
  const edge=(side,wanted)=>{
    for(const sec of [1,2,4,8,16,32,64,128,256]){
      const t=hit.t+side*sec/86400,checks=[0,2,4].map(k=>t+side*k/86400);
      // Do not infer a direction from missing samples or outside the requested interval.
      if(checks.some(x=>x<from||x>=to))continue;
      const values=checks.map(safe);
      if(values.some(x=>x===null))return null;
      if(values.every(x=>wanted*x>band))return t;
    }
    return null;
  };
  const lower=edge(-1,sign),upper=edge(1,-sign);
  if(lower===null||upper===null||!(lower<hit.t&&hit.t<upper))return null;
  return {lower,upper,kind:"numerical-window"};
}

function qualifiedMotionStationsCore(read,from,to,step=.25,i=null,e,blocked=false){
  if(blocked)return {events:[],missing:true,reason:"Moshier gerçek düğüm hassas durağan taramasına uygun değil."};
  const scan=motionStations(read,from,to,step);
  if(e!==1||i!==9)return scan;
  const events=[];
  let missing=scan.missing;
  for(const h of scan.events){
    const interval=stationNumericalWindow(read,h,from,to);
    if(!interval){missing=true;continue;}
    events.push({...h,window:interval});
  }
  return {events,missing,reason:missing?"Durağan geçiş aralığı doğrulanamadı.":""};
}
