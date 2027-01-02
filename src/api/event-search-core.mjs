const canonicalLongitude=x=>x>=0&&x<360;
function prepareCrossingTargets(targets,indexTargets){
  if(!Array.isArray(targets)||!targets.every(Number.isFinite))throw Error("Geçersiz hedef açısı");
  const norm=x=>{const r=x%360;return r<0?(r+360)%360:r===0?0:r;};
  const unique=new Map();
  for(const angle of targets)if(!unique.has(norm(angle)))unique.set(norm(angle),angle);
  const list=[...unique.values()];
  const ordered=indexTargets&&list.every(canonicalLongitude)?list.slice().sort((a,b)=>a-b):null;
  return {list,ordered};
}
// An immutable snapshot of a chart's fixed target list is reused across
// movers and chunks. Station search, residuals and result state remain per call.
export function createIndexedCrossingSearch(targets){
  const prepared=prepareCrossingTargets(targets,true);
  return (sample,from,to,step=1/8,options={})=>searchCrossings(sample,null,from,to,step,options,prepared);
}
export function crossings(sample,targets,from,to,step=1/8,options={}){
  return searchCrossings(sample,targets,from,to,step,options);
}
function searchCrossings(sample,targets,from,to,step,options,prepared){
  if(![from,to,step].every(Number.isFinite)||!(from<to)||!(step>0))throw Error("Geçersiz zaman aralığı");
  const wrap=x=>{const r=x%360;return r>=180?r-360:r< -180?r+360:r===0?0:r;};
  const {list,ordered}=prepared??prepareCrossingTargets(targets,options.indexTargets);
  if(!list.length)return [];
  // Opt-in index: select a conservative superset of targets on the short
  // arc of a segment. Original sign, station and root tests remain authoritative.
  const stats=options.stats;
  if(stats)Object.assign(stats,{segments:0,targetChecks:0});
  const bound=(x,upper=false)=>{
    let a=0,b=ordered.length;
    while(a<b){const m=a+Math.floor((b-a)/2);if(ordered[m]<x||(upper&&ordered[m]===x))a=m+1;else b=m;}
    return a;
  };
  const interval=(a,b)=>ordered.slice(bound(a),bound(b,true));
  const candidates=(u,v)=>{
    if(!ordered||!canonicalLongitude(u)||!canonicalLongitude(v))return list;
    const end=u+wrap(v-u);
    // Much larger than double precision roundoff at 360°, and larger
    // than the existing 1e-10 stationary tangent tolerance. Not an orb.
    const pad=1e-8,lo=Math.min(u,end)-pad,hi=Math.max(u,end)+pad;
    if(lo<0)return [...interval(0,hi),...interval(lo+360,360)];
    if(hi>=360)return [...interval(lo,360),...interval(0,hi-360)];
    return interval(lo,hi);
  };
  const delta=Math.min(step/256,1/256);
  const read=t=>{
    const r=sample(t);
    if(!r||r.length<2||!Number.isFinite(r[0])||!Number.isFinite(r[1]))throw Error("Konum veya hız verisi eksik");
    return r;
  };
  const solve=(a,b,f,tol)=>{
    let u=f(a),v=f(b);
    if(!Number.isFinite(u)||!Number.isFinite(v))throw Error("Kök verisi eksik");
    if(u===0)return a;if(v===0)return b;
    if(Math.sign(u)===Math.sign(v))throw Error("Kök işaret değişimi yok");
    for(let i=0;i<64;i++){
      const m=a+(b-a)/2;if(m===a||m===b)break;
      const w=f(m);if(!Number.isFinite(w))throw Error("Kök verisi eksik");
      if(w===0)return m;
      if(Math.sign(w)===Math.sign(u)){a=m;u=w;}else{b=m;v=w;}
    }
    const t=Math.abs(u)<=Math.abs(v)?a:b;
    if(Math.abs(f(t))>tol)throw Error("Kök kalıntısı toleransı aşıyor; süreksiz veya belirsiz olay");
    return t;
  };
  const out=[],last=new Map(),flat=new Set();
  const emit=(t,angle,direction)=>{
    if(t<from||!(t<to))return;
    if(Math.abs(wrap(read(t)[0]-angle))>1e-6)throw Error("Kesin temas kalıntısı toleransı aşıyor");
    const prev=last.get(angle),eps=2*Number.EPSILON*Math.max(1,Math.abs(t));
    if(prev&&Math.abs(t-prev.t)<=eps)return;
    const event={t,angle,direction};last.set(angle,event);out.push(event);
  };
  let prior=null;
  function segment(a,b,u,v,stationStart=false){
    if(!(b>a))return;
    const movement=wrap(v[0]-u[0]);
    if(Math.abs(movement)>=179.999999||Math.max(Math.abs(u[1]),Math.abs(v[1]))*(b-a)>=180)throw Error("Açısal örnekleme belirsiz; adımı küçültün");
    let active=candidates(u[0],v[0]);
    // An earlier plateau must be expired even if now outside the short arc.
    if(active!==list&&flat.size)active=[...new Set([...active,...flat])];
    if(stats){stats.segments++;stats.targetChecks+=active.length;}
    for(const angle of active){
      const x=wrap(u[0]-angle),y=wrap(v[0]-angle);
      // A plateau is one exact interval, not a series of new events.
      if(x===0&&y===0&&u[1]===0&&v[1]===0){
        if(!flat.has(angle))emit(a,angle,0);flat.add(angle);continue;
      }
      const wasFlat=flat.delete(angle);
      if(!wasFlat&&x===0){
        let direction=stationStart?0:Math.sign(u[1]);
        if(!stationStart&&!direction&&prior!==null){
          const old=wrap(prior[0]-angle);
          if(old*y<0&&Math.abs(old-y)<180)direction=Math.sign(y-old);
        }
        emit(a,angle,direction);
      }
      // The +/-180 branch cut is not a conjunction.
      if(x!==0&&y!==0&&Math.sign(x)!==Math.sign(y)&&Math.abs(x-y)<180){
        const t=solve(a,b,q=>wrap(read(q)[0]-angle),1e-6);
        emit(t,angle,Math.sign(y-x));
      }
      // Right endpoint belongs to the next segment / next requested interval.
    }
    prior=u;
  }
  // Split at independently searched velocity reversals, including sub-grid pairs.
  const stations=motionStations(t=>read(t)[1],from,to,step);
  if(stations.missing)throw Error("Kesin temas taraması belirsiz: durağanlık veya efemeris verisi doğrulanamadı");
  const cuts=stations.events.map(e=>e.t).filter(t=>t>from&&t<to).sort((a,b)=>a-b);
  let ci=0;
  let a=from,u=read(a);
  while(a<to){
    while(ci<cuts.length&&cuts[ci]<=a)ci++;
    const b=Math.min(to,a+delta,cuts[ci]??Infinity);if(!(b>a))throw Error("Zaman adımı sayısal çözünürlükten küçük");
    const v=read(b);
    if(u[1]!==0&&v[1]!==0&&Math.sign(u[1])!==Math.sign(v[1])){
      const m=solve(a,b,t=>read(t)[1],1e-7),z=read(m);
      // When the extremum is genuinely at the target to floating point precision,
      // represent a tangent once; do not turn a nonzero near miss into a contact.
      segment(a,m,u,z);
      if(m>a&&m<b) {
        const active=candidates(z[0],z[0]);
        if(stats)stats.targetChecks+=active.length;
        for(const angle of active){
          const x=wrap(u[0]-angle),y=wrap(v[0]-angle),w=wrap(z[0]-angle);
          if(Math.abs(w)<=1e-10&&x!==0&&y!==0&&Math.sign(x)===Math.sign(y)&&(w===0||Math.sign(w)===Math.sign(x)))emit(m,angle,0);
        }
      }
      segment(m,b,z,v,true);
    }else segment(a,b,u,v);
    a=b;u=v;
  }
  out.sort((a,b)=>a.t-b.t||a.angle-b.angle);
  // A sampled search cannot certify absence of arbitrary sub-grid contacts.
  Object.defineProperty(out,"completenessCertified",{value:false,enumerable:false});
  return out;
}
export function motionStations(read,from,to,step=.25){
  if(![from,to,step].every(Number.isFinite)||!(from<to)||!(step>0))throw Error("Geçersiz tarama aralığı");
  const delta=Math.min(step/256,1/256),events=[];
  let missing=false,prev=null,zeroStart=null,zeroEnd=null;
  const unresolved=[];
  const diagnostics={missingData:0,rootFailure:0,zeroPlateau:0,examples:[]};
  const issue=(kind,t)=>{diagnostics[kind]++;if(diagnostics.examples.length<30)diagnostics.examples.push({kind,t});};
  const safe=t=>{try{const v=read(t);return Number.isFinite(v)?v:null;}catch{return null;}};
  const solve=(a,b,u,v)=>{
    for(let i=0;i<64;i++){
      const m=a+(b-a)/2;if(m===a||m===b)break;
      const w=safe(m);if(w===null){unresolved.push({kind:"missingDuringRoot",lower:a,upper:b,leftSpeed:u,rightSpeed:v});return null;}if(w===0)return m;
      if(Math.sign(w)===Math.sign(u)){a=m;u=w;}else{b=m;v=w;}
    }
    const t=Math.abs(u)<=Math.abs(v)?a:b;const w=safe(t);
    if(w!==null&&Math.abs(w)<=1e-7)return t;
    unresolved.push({kind:w===null?"missingDuringRoot":"suspectedDiscontinuity",lower:a,upper:b,leftSpeed:u,rightSpeed:v,residual:w});return null;
  };
  // Quadratic extremum probe between regular samples; heuristic, not a proof.
  const extra=[];
  let leftSpeed=safe(from);
  for(let a=from;a<to;){
    const b=Math.min(to,a+delta),m=a+(b-a)/2;
    const u=leftSpeed,v=safe(m),w=safe(b);
    leftSpeed=w;
    if(v===null)extra.push(m);
    if(u!==null&&v!==null&&w!==null){
      const d=u-2*v+w;
      if(d!==0&&Math.sign(u)===Math.sign(w)){
        const x=(u-w)/(2*d);
        if(Math.abs(x)<1){const t=m+x*(b-a)/2;if(t>a&&t<b){const q=safe(t);if(q===null||q===0||Math.sign(q)!==Math.sign(u))extra.push(t);}}
      }
    }
    if(!(b>a))throw Error("Invalid step");a=b;
  }
  let ei=0;
  for(let t=from;;){
    const v=safe(t);
    if(v===null){issue("missingData",t);missing=true;prev=null;zeroStart=zeroEnd=null;}
    else if(v===0){
      // A left-boundary zero can be classified only using a valid preceding sign.
      if(t===from){const w=safe(from-delta);if(w!==null&&w!==0)prev={t:from-delta,v:w};else if(w===null){issue("missingData",from-delta);missing=true;}}
      if(zeroStart===null)zeroStart=t;zeroEnd=t;
    }else{
      if(prev&&Math.sign(prev.v)!==Math.sign(v)){
        let root=null;
        if(zeroStart!==null){
          if(zeroStart===zeroEnd)root=zeroStart;
          else {issue("zeroPlateau",zeroStart);missing=true;} // interval of exact zero, unique time is undetermined
        }else root=solve(prev.t,t,prev.v,v);
        if(root===null){if(zeroStart===null)issue("rootFailure",t);missing=true;}
        else if(root>=from&&root<to)events.push({t:root,retro:v<0});
      }
      prev={t,v};zeroStart=zeroEnd=null;
    }
    if(t===to)break;
    while(ei<extra.length&&extra[ei]<=t)ei++;
    const next=Math.min(to,from+(Math.floor((t-from)/delta+1e-7)+1)*delta,extra[ei]??Infinity);if(!(next>t))throw Error("Zaman adımı sayısal çözünürlükten küçük");t=next;
  }
  return {events,missing,resolutionDays:delta,diagnostics,extraProbes:extra.length,unresolved,completenessCertified:false};
}

