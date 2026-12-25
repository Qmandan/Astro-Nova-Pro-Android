// astronomy.js
// R23 event engine: bounded sampling, verified roots, circular coordinates.
// The sampling contract cannot guarantee detection of arbitrary sub-grid oscillations.
// Session-level warning: sampling is not a proof of completeness.
function crossings(sample, targets, from, to, step = 1/8, onWarning, precomputedStations) {
  if(typeof onWarning==='function')onWarning();
  if(![from,to,step].every(Number.isFinite)||!(from<to)||!(step>0))throw Error("Geçersiz zaman aralığı");
  if(!Array.isArray(targets)||!targets.every(Number.isFinite))throw Error("Geçersiz hedef açısı");
  const wrap=x=>{const r=x%360;return r>=180?r-360:r< -180?r+360:r===0?0:r;};
  const norm=x=>{const r=x%360;return r<0?(r+360)%360:r===0?0:r;};
  const unique=new Map();
  for(const angle of targets)if(!unique.has(norm(angle)))unique.set(norm(angle),angle);
  const list=[...unique.values()];
  if(!list.length)return [];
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
    for(const angle of list){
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
  const stations=precomputedStations??motionStations(t=>read(t)[1],from,to,step);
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
        for(const angle of list){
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
function motionStations(read,from,to,step=.25,onWarning){
  if(typeof onWarning==='function')onWarning();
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
  for(let a=from;a<to;){
    const b=Math.min(to,a+delta),m=a+(b-a)/2;
    const u=safe(a),v=safe(m),w=safe(b);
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
// Reuse the exact event solver for actual sign and natal-house boundary crossings.
// A tangent (direction zero) is not an ingress. Invalid/missing natal cusps do not
// produce a guessed house number. Each object is a separate transaction.
function transitBoundaryEvents(read,from,to,step,cusps=null,stationBody=null,stationEngine=null){
  const signs=Array.from({length:12},(_,i)=>i*30);
  const norm=x=>{const r=x%360;return r<0?(r+360)%360:r===0?0:r;};
  let valid=Array.isArray(cusps)&&cusps.length===12&&cusps.every(Number.isFinite);
  if(valid){const gaps=cusps.map((x,i)=>norm(cusps[(i+1)%12]-x));valid=gaps.every(x=>x>0)&&Math.abs(gaps.reduce((a,b)=>a+b,0)-360)<1e-6;}
  const out=[];
  // Both reports share a single position cache; station evaluations use same samples.
  const memo=new Map(),sample=t=>{if(!memo.has(t))memo.set(t,read(t));return memo.get(t);};
  const rawStations=motionStations(t=>sample(t)?.[1],from,to,step);
  for(const h of crossings(sample,signs,from,to,step,undefined,rawStations))if(h.direction!==0){
    const i=Math.round(norm(h.angle)/30)%12;
    out.push({t:h.t,type:"sign",index:h.direction>0?i:(i+11)%12,direction:h.direction});
  }
  if(valid)for(const h of crossings(sample,cusps,from,to,step,undefined,rawStations))if(h.direction!==0){
    const i=cusps.indexOf(h.angle);
    out.push({t:h.t,type:"house",index:(h.direction>0?i:(i+11)%12)+1,direction:h.direction});
  }
  const stations=stationEngine===1&&stationBody===9?qualifiedMotionStationsCore(t=>sample(t)?.[1],from,to,step,stationBody,stationEngine):rawStations;
  for(const h of stations.events)out.push({...h,type:"station"});
  return {events:out.sort((a,b)=>a.t-b.t),missing:stations.missing,houseMissing:cusps!==null&&!valid};
}

function angularDirections(eq, ramc, latitude) {
  const r2 = Math.PI / 180, [ra, decl] = eq, cosH = -Math.tan(latitude * r2) * Math.tan(decl * r2), H = Math.acos(cosH) / r2;
  return [ra - H, ra, ra + H, ra + 180].map(
    (v) => Number.isFinite(v) ? ((v - ramc) % 360 + 360) % 360 : null
  );
}
function eclipticToEq(lambda, epsilon) {
  const r2 = Math.PI / 180;
  return [
    Math.atan2(
      Math.sin(lambda * r2) * Math.cos(epsilon * r2),
      Math.cos(lambda * r2)
    ) / r2,
    Math.asin(Math.sin(lambda * r2) * Math.sin(epsilon * r2)) / r2
  ];
}
// Draw separated paths at ±180. Interpolate seam crossings rather than
// joining the opposite edge; missing/circumpolar intervals break the path.
function r33MapPath(points){
 let last=null,s="";
 const out=(a,op)=>{s+=op+(a[0]+180).toFixed(3)+" "+(90-a[1]).toFixed(3)+" ";};
 for(const p of points){
  if(!p||!p.every(Number.isFinite)){last=null;continue;}
  if(!last){out(p,"M");last=p;continue;}
  const delta=p[0]-last[0];
  if(Math.abs(delta)>180){
   const end=delta>0?-180:180,adj=p[0]+(delta>0?-360:360),t=(end-last[0])/(adj-last[0]),y=last[1]+t*(p[1]-last[1]);
   if(Number.isFinite(y)){out([end,y],"L");out([-end,y],"M");out(p,"L");}else out(p,"M");
  }else out(p,"L");
  last=p;
 }
 return s;
}

function geometricParans(a2,b,gst){return r33Parans(a2,b,gst);}

