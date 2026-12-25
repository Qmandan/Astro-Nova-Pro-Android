import {solarArcShift, solarArcSigned} from './comparison-engine.mjs';
import {uAxisKind, uAxisTargets, uDial, uGap, uMidpointGeometry, uNorm, uValid} from './midpoints.mjs';

function uranianLayerMatches(mid,points,d,orb){
  if(![360,90,45,22.5].includes(d)||!Number.isFinite(mid)||!Number.isFinite(orb)||orb<0)return [];
  return points.filter(o=>Number.isFinite(o.y)&&o.y>=0&&o.y<360).map(o=>({n:o.n,gap:uGap(o.y,mid,d)})).filter(o=>Math.abs(o.gap)<=orb+1e-10).sort((a,b)=>Math.abs(a.gap)-Math.abs(b.gap));
}
function uranianCrossPictures(A,B,labels,d,orb,options={}) {
  if(![22.5,45,90,360].includes(d)||!Number.isFinite(orb)||orb<0) return [];
  const valid=x=>Number.isFinite(x)&&x>=0&&x<360;
  const norm=uNorm;
  const gap=(x,y)=>Math.abs(uGap(x,y,d));
  const ids=[0,1,2,3,4,5,6,7,8,9,10,29,30,...(options.asteroids?[11,12,13,14,15,16]:[])];
  const points=(v,p)=>ids.filter(i=>valid(v?.[i])).map(i=>({n:p+' · '+labels[i],x:v[i]}));
  const extras=(v,p)=>(v||[]).filter(o=>o&&typeof o.n==='string'&&valid(o.x)).map(o=>({n:p+' · '+o.n,x:o.x}));
  const a=points(A,'A').concat(extras(options.extraA,'A')),b=points(B,'B').concat(extras(options.extraB,'B'));
  const pairs=(v,w)=>v.flatMap((x,i)=>(w||v.slice(i+1)).flatMap(y=>{
    const g=uMidpointGeometry(x.x,y.x,d);
    return g.axes.map((m,branch)=>({n:x.n+' / '+y.n+(g.equal?' (eşit eksen '+(branch+1)+')':branch?' (karşı eksen)':''),x:m,parts:[x.n,y.n],branch,geometry:g}));
  }));
  const ap=pairs(a),bp=pairs(b),out=[];
  const primary=rows=>rows.filter(r=>r.branch===0);
  const limit=Number.isInteger(options.limit)&&options.limit>0?options.limit:Infinity;
  let total=0;
  const worse=(a,b)=>a.orb>b.orb||(a.orb===b.orb&&a.seq>b.seq);
  const keep=(r)=>{const seq=total++;if(limit===Infinity){out.push(r);return;}r.seq=seq;
    if(out.length<limit){let i=out.push(r)-1;while(i>0){const p=(i-1)>>1;if(!worse(out[i],out[p]))break;[out[i],out[p]]=[out[p],out[i]];i=p;}return;}
    if(!worse(out[0],r))return;out[0]=r;let i=0;while(true){let j=i*2+1;if(j>=out.length)break;if(j+1<out.length&&worse(out[j+1],out[j]))j++;if(!worse(out[j],out[i]))break;[out[i],out[j]]=[out[j],out[i]];i=j;}
  };
  const match=(left,right,type)=>{
    const index=right.map((y,i)=>({y,i,k:norm(y.x,d)})).sort((a,b)=>a.k-b.k);
    const lower=k=>{let l=0,h=index.length;while(l<h){const m=(l+h)>>>1;if(index[m].k<k)l=m+1;else h=m;}return l;};
    for(const x of left){
      const k=norm(x.x,d), candidates=[];
      const collect=(lo,hi)=>{for(let i=lower(lo);i<index.length&&index[i].k<=hi;i++)candidates.push(index[i]);};
      const pad=1e-10;
      if(orb+pad>=d/2)collect(0,d);
      else {const lo=k-orb-pad,hi=k+orb+pad;collect(Math.max(0,lo),Math.min(d,hi));if(lo<0)collect(d+lo,d);if(hi>=d)collect(0,hi-d);}
      candidates.sort((a,b)=>a.i-b.i);
      for(const {y} of candidates){const g=gap(x.x,y.x);if(g>orb+1e-10)continue;if((x.parts||[x.n]).some(n=>(y.parts||[y.n]).includes(n)))continue;const axis=x.geometry&&y.geometry?(x.geometry.equal||y.geometry.equal?'Eşit eksen':uAxisKind(y.geometry.base,x.geometry,d)):x.geometry?uAxisKind(y.x,x.geometry,d):y.geometry?uAxisKind(x.x,y.geometry,d):relationshipAxisKind(x.x,y.x,d);keep({type,left:x.n,right:y.n,a:x.x,b:y.x,orb:g,axis});}
    }
  };
  match(ap,b,'A/A = B');match(a,bp,'A = B/B');match(primary(ap),bp,'A/A = B/B');
  if(options.mixed){const ab=pairs(a,b);match(ab,a,"A/B = A");match(ab,b,"A/B = B");match(primary(ap),ab,"A/A = A/B");match(primary(ab),bp,"A/B = B/B");}
  out.sort((x,y)=>x.orb-y.orb||(x.seq??0)-(y.seq??0));
  if(limit!==Infinity){for(const r of out)delete r.seq;Object.defineProperty(out,"total",{value:total});}
  return out;
}
function relationshipAxisKind(a,b,d){
 const norm=uNorm;
 const residual=uGap(b,a,d);
 const axis=norm(b-a-residual,360);
 return Math.min(axis,360-axis)<1e-8?'Doğrudan':Math.abs(axis-180)<1e-8?'Karşı eksen':'Dolaylı '+axis.toFixed(1)+'°';
}
function compositeChart(A,B,model=0){
 const norm=x=>((x%360)+360)%360;
 const mid=(a,b)=>{if(!Number.isFinite(a)||!Number.isFinite(b))return null;const d=norm(b-a+180)-180;return Math.abs(Math.abs(d)-180)<1e-9?null:norm(a+d/2)};
 const C=A.map((a,i)=>mid(a,B[i]));
 if(model===1||model===2){const asc=C[29];for(let i=0;i<12;i++)C[17+i]=Number.isFinite(asc)?norm((model===2?Math.floor(asc/30)*30:asc)+30*i):null;}
 const h=C.slice(17,29);const gaps=h.map((v,i)=>norm(h[(i+1)%12]-v));
 const valid=h.length===12&&h.every(Number.isFinite)&&gaps.every(v=>v>1e-8)&&Math.abs(gaps.reduce((a,b)=>a+b,0)-360)<1e-6;
 if(!valid)C.fill(null,17,29);
 return {positions:C,valid,ambiguous:A.map((a,i)=>Number.isFinite(a)&&Number.isFinite(B[i])&&Math.abs(norm(B[i]-a)-180)<1e-9?i:null).filter(i=>i!==null)};
}
function relationshipAspects(A,V,indices,limit){
 const rows=[];
 for(const i of indices)for(const j of indices){
  if(!Number.isFinite(A[i])||!Number.isFinite(V[j]))continue;
  const d=Math.abs(((A[i]-V[j]+180)%360+360)%360-180);
  for(const angle of [0,60,90,120,180]){const residual=d-angle;if(Math.abs(residual)<=limit)rows.push({i,j,angle,residual});}
 }
 return rows.sort((a,b)=>Math.abs(a.residual)-Math.abs(b.residual)||a.i-b.i||a.j-b.j||a.angle-b.angle);
}
function relationshipForecastRows(base,moving,limit,angles=[0,60,90,120,180]){
 const rows=[];for(let i=0;i<11;i++)for(const j of [0,1,2,3,4,5,6,7,8,9,10,29,30]){
 if(!Number.isFinite(moving[i])||!Number.isFinite(base[j]))continue;
 const d=Math.abs(((moving[i]-base[j]+180)%360+360)%360-180);
 for(const a of angles)if(Math.abs(d-a)<=limit)rows.push({i,j,a,orb:d-a});}
 return rows.sort((a,b)=>Math.abs(a.orb)-Math.abs(b.orb));
}
function relationshipExtraTargets(base,extras,dial,axes){
 const norm=x=>((x%360)+360)%360, targets=new Map();
 const add=(x,n,a)=>{const k=norm(x);if(!targets.has(k))targets.set(k,[]);if(!targets.get(k).some(r=>r.n===n&&r.a===a))targets.get(k).push({n,a});};
 const points=[0,1,2,3,4,5,6,7,8,9,10,29,30].filter(i=>uValid(base[i])).map(i=>({n:String(i),x:base[i]})).concat(extras.filter(e=>uValid(e.x)));
 if(axes){
  if(!uDial(dial))return targets;
  for(let i=0;i<points.length;i++)for(let j=i+1;j<points.length;j++){
    const a=points[i],b=points[j],g=uMidpointGeometry(a.x,b.x,dial);
    if(!g)continue;
    for(const m of g.axes)for(const t of uAxisTargets(m,dial))add(t,a.n+' / '+b.n+(g.equal?' (eşit eksen)':''),g.equal?0:uNorm(t-g.base));
  }
 }
 else for(const e of points)for(const a of [0,60,90,120,180])for(const sign of a===0||a===180?[1]:[1,-1])add(e.x+sign*a,e.n,a);
 return targets;
}
function relationshipCompositeExtras(a,b){
 const lookup=new Map(b.map(e=>[e.n,e.x]));
 return a.map(e=>{const y=lookup.get(e.n),d=((y-e.x+180)%360+360)%360-180;return {n:e.n,x:Number.isFinite(e.x)&&Number.isFinite(y)&&Math.abs(Math.abs(d)-180)>1e-9?((e.x+d/2)%360+360)%360:null};});
}
function compositeProgressMover(a,b){
 return t=>{const x=a(t),y=b(t);if(!x||!y||![...x,...y].every(Number.isFinite))return null;
 const d=((y[0]-x[0]+180)%360+360)%360-180;
 if(Math.abs(Math.abs(d)-180)<1e-9)return null;
 return [((x[0]+d/2)%360+360)%360,(x[1]+y[1])/2];};
}
function contactIds(){return [0,1,2,3,4,5,6,7,8,9,10,29,30];}
function contactCheck(limit,period){
 if(!Number.isFinite(limit)||limit<0||limit>1)throw Error('Orb 0–1° olmalıdır.');
 if(![45,90].includes(period))throw Error('Temas ailesi 45° veya 90° olmalıdır.');
}
function contactTargets(V,onlyMid=false){
 const p=contactIds().filter(i=>uValid(V?.[i])).map(i=>({j:i,k:null,x:V[i],equal:false})),out=onlyMid?[]:p.slice();
 for(let a=0;a<p.length;a++)for(let b=a+1;b<p.length;b++){
  const g=uMidpointGeometry(p[a].x,p[b].x,90);
  out.push({j:p[a].j,k:p[b].j,x:g.base,equal:g.equal});
 }
 return out;
}
function contactHit(x,y,limit,period){
 if(!uValid(x)||!uValid(y))return null;
 const sep=Math.abs(uGap(x,y,360)),angle=Math.round(sep/period)*period,error=Math.abs(sep-angle);
 return error<=limit+1e-10?{angle,error}:null;
}
function contactAxisLabel(r){
 return (r.k===null?r.angle:r.angle%180)+'°'+(r.k===null?'':r.equal?' · eşit eksen':' eksen');
}
function contactCosmogramRows(A,B,limit=1,period=45){
 contactCheck(limit,period);
 const a=contactTargets(A),b=contactTargets(B),aa=a.filter(p=>p.k===null),bb=b.filter(p=>p.k===null),rows=[];
 const add=(side,src,dst)=>{const h=contactHit(src.x,dst.x,limit,period);if(h)rows.push({side,i:src.j,j:dst.j,k:dst.k,equal:dst.equal,...h});};
 for(const x of aa)for(const y of b)add('AB',x,y);
 for(const x of bb)for(const y of a)if(y.k!==null)add('BA',x,y);
 return rows.sort((a,b)=>a.error-b.error||a.side.localeCompare(b.side)||a.i-b.i||a.j-b.j||(a.k??-1)-(b.k??-1));
}
function contactPersonalRows(V,limit=1,period=45){
 return contactCosmogramRows(V,V,limit,period).filter(r=>r.side==='AB'&&r.k!==null&&r.i!==r.j&&r.i!==r.k);
}
function contactTransitRows(A,B,moving,limit=1,period=45){
 contactCheck(limit,period);const [a,b]=[contactTargets(A),contactTargets(B)],rows=[];
 for(let i=0;i<11;i++){
  if(!uValid(moving?.[i]))continue;
  const hits=ts=>ts.flatMap(t=>{const h=contactHit(moving[i],t.x,limit,period);return h?[{...t,...h}]:[]});
  const aa=hits(a),bb=hits(b);if(aa.length&&bb.length)rows.push({i,a:aa,b:bb});
 }
 return rows;
}
function contactSolarArc(V,epoch,T,readSun,method=0){
 if(!Number.isFinite(epoch)||!Number.isFinite(T)||T<epoch||![0,1].includes(method))return null;
 const age=(T-epoch)/365.2422;
 let arc;
 if(method===1)arc=age*(3548.33/3600);
 else {
  // For standard human lifetimes one sample pair suffices; unwrap physically
  // compatible forward Sun motion in <= 90 progressed-day chunks for longer spans.
  const a=readSun(epoch)?.[0];if(!uValid(a))return null;
  let prev=a;arc=0;
  const steps=Math.max(1,Math.ceil(age/90));if(steps>100)return null;
  for(let i=1;i<=steps;i++){const x=readSun(epoch+age*i/steps)?.[0];if(!uValid(x))return null;
   const d=solarArcSigned(prev,x);if(d< -1e-10)return null;arc+=d;prev=x;}
 }
 if(!Number.isFinite(arc))return null;
 return {arc,positions:solarArcShift(V,arc)};
}
function contactGraphSamples(T,days,read){
 if(!Number.isFinite(T)||![30,90,180].includes(days))throw Error('Grafik aralığı geçersiz');
 return Array.from({length:days+1},(_,d)=>({t:T+d,positions:Array.from({length:11},(_,i)=>{const x=read(T+d,i)?.[0];return uValid(x)?uNorm(x,45):null;})}));
}
function contactGraphSegments(samples,i){
 const out=[];let prev=null;
 for(let d=0;d<samples.length;d++){const y=samples[d].positions[i];if(!Number.isFinite(y)||y<0||y>=45){prev=null;continue;}if(prev){const delta=y-prev.y;if(Math.abs(delta)<=22.5)out.push([prev.d,prev.y,d,y]);else{const end=delta>0?0:45,other=45-end,dy=delta>0?delta-45:delta+45,f=(end-prev.y)/dy;if(Number.isFinite(f)&&f>=0&&f<=1){out.push([prev.d,prev.y,prev.d+f,end],[prev.d+f,other,d,y]);}}}prev={d,y};}return out;
}
function contactGraphMovingPoint(t,i,k,read){
 const a=read(t,i)?.[0];if(!uValid(a))return null;
 if(k===null)return [a];if(i===k)return null;
 const b=read(t,k)?.[0],g=uMidpointGeometry(a,b,45);return g?[g.base]:null;
}
function contactMidpointPairs(A,B,limit=1,period=45){
 contactCheck(limit,period);
 const rows=[];for(const a of contactTargets(A,true))for(const b of contactTargets(B,true)){const h=contactHit(a.x,b.x,limit,period);if(h)rows.push({a,b,...h});}return rows.sort((a,b)=>a.error-b.error||a.a.j-b.a.j||a.a.k-b.a.k||a.b.j-b.b.j||a.b.k-b.b.k);
}
function contactJointPairs(row,limit=1,period=45){
 contactCheck(limit,period);
 const out=[];for(const a of row.a)for(const b of row.b){const h=contactHit(a.x,b.x,limit,period);if(h)out.push({a,b,...h});}return out;
}
function contactBirthTimeFilter(V,unknown){
 const out=V.slice(); if(unknown){out[29]=null;out[30]=null;} return out;
}
function relationshipMinorRows(A,B,entries,limit){
 const ids=[0,1,2,3,4,5,6,7,8,9,10,29,30], minor=new Set(entries.map(e=>e.i));
 return relationshipAspects(A,B,[...new Set([...ids,...minor])],limit).filter(r=>minor.has(r.i)||minor.has(r.j));
}
function davisonInputs(ja,jb,a,b,c,d,model=0){
 if(![ja,jb,a,b,c,d].every(Number.isFinite)||Math.abs(a)>=90||Math.abs(c)>=90||Math.abs(b)>180||Math.abs(d)>180)throw Error("Davison: geçersiz tarih veya koordinat.");
 const wrap=x=>((x+180)%360+360)%360-180;
 let lat,lon;
 if(model===0){const delta=wrap(d-b);if(Math.abs(Math.abs(delta)-180)<1e-9)throw Error("180° boylam farkında koordinat ortası belirsiz; başka konum modeli seçin.");lat=(a+c)/2;lon=wrap(b+delta/2);}
 else if(model===1){[lat,lon]=sphereMid(a,b,c,d);if(Math.abs(lat)>=89.999999999)throw Error("Kutup orta noktasında ev hesaplanamaz; başka konum modeli seçin.");lon=wrap(lon);}
 else if(model===2){lat=a;lon=wrap(b);}
 else if(model===3){lat=c;lon=wrap(d);}
 else throw Error("Geçersiz Davison konum modeli.");
 return {jd:ja+(jb-ja)/2,lat,lon};
}
function sphereMid(a2, b, c, d) {
  const R = Math.PI / 180, x = Math.cos(a2 * R) * Math.cos(b * R) + Math.cos(c * R) * Math.cos(d * R), y = Math.cos(a2 * R) * Math.sin(b * R) + Math.cos(c * R) * Math.sin(d * R), z = Math.sin(a2 * R) + Math.sin(c * R);
  if (Math.hypot(x, y, z) < 1e-10) throw Error("Karşıt konumlarda tek bir orta nokta yok.");
  return [Math.atan2(z, Math.hypot(x, y)) / R, Math.atan2(y, x) / R];
}

export {uranianLayerMatches, uranianCrossPictures, relationshipAxisKind, compositeChart, relationshipAspects, relationshipForecastRows, relationshipExtraTargets, relationshipCompositeExtras, compositeProgressMover, contactIds, contactCheck, contactTargets, contactHit, contactAxisLabel, contactCosmogramRows, contactPersonalRows, contactTransitRows, contactSolarArc, contactGraphSamples, contactGraphSegments, contactGraphMovingPoint, contactMidpointPairs, contactJointPairs, contactBirthTimeFilter, relationshipMinorRows, davisonInputs, sphereMid};

// R209: sampling orchestration independent of UI and ephemeris provider.
export function prepareContactGraph(T,days,i,k,read){
 const samples=contactGraphSamples(T,days,(t,j)=>j===i?contactGraphMovingPoint(t,i,k,read):null);
 return {samples,segments:contactGraphSegments(samples,i)};
}
