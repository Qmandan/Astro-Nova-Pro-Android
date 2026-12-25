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

function relationshipExactRowsCore(scan,base,movers,from,to,step=0.125){
 const targets=new Map(),events=[],missing=[];
 const norm=x=>((x%360)+360)%360;
 for(const j of [0,1,2,3,4,5,6,7,8,9,10,29,30])if(Number.isFinite(base[j]))for(const a of [0,60,90,120,180])for(const sign of (a===0||a===180?[1]:[1,-1])){const k=norm(base[j]+sign*a);if(!targets.has(k))targets.set(k,[]);targets.get(k).push({j,a});}
 for(const m of movers){try{const staged=[];for(const h of scan(m.read,[...targets.keys()],from,to,step)){const v=m.read(h.t);if(!v||!v.every(Number.isFinite))throw Error('Konum veya hız eksik');if(Math.abs(norm(v[0]-h.angle+180)-180)>1e-6)throw Error('Kesin temas kalıntısı toleransı aştı');for(const r of targets.get(h.angle))staged.push({...r,i:m.i,t:h.t,speed:v[1]});}events.push(...staged);}catch(e){missing.push(m.i);}}
 return {events:events.sort((a,b)=>a.t-b.t),missing};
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

function relationshipExtraScanCore(scan,targets,movers,from,to,step=0.125){
 const events=[],missing=[],angles=[...targets.keys()];
 const seen=new Set();
 for(const m of movers){try{const staged=[];for(const h of scan(m.read,angles,from,to,step)){const v=m.read(h.t);if(!v||!v.every(Number.isFinite))throw Error('Konum veya hız eksik');if(Math.abs(((v[0]-h.angle+180)%360+360)%360-180)>1e-6)throw Error('Kesin temas kalıntısı toleransı aştı');for(const r of targets.get(h.angle)){const key=JSON.stringify([m.n,r.n,r.a,h.t]);if(!seen.has(key)){seen.add(key);staged.push({...r,m:m.n,t:h.t,speed:v[1]});}}}events.push(...staged);}catch{missing.push(m.n);}}return {events:events.sort((a,b)=>a.t-b.t),missing};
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

function compositeForecastMoversCore(pair,engine,mode,read,uranianSolarMover,uranianProgressMover){
 return Array.from({length:11},(_,i)=>{const individual=(epoch,natal)=>mode===1?uranianSolarMover(natal[i],read(epoch,0,engine)?.[0],epoch,t=>read(t,0,engine)):uranianProgressMover(epoch,t=>read(t,i,engine));return {i,read:compositeProgressMover(individual(pair.J,pair.A),individual(pair.K,pair.B))};});
}

function relationshipMinorRows(A,B,entries,limit){
 const ids=[0,1,2,3,4,5,6,7,8,9,10,29,30], minor=new Set(entries.map(e=>e.i));
 return relationshipAspects(A,B,[...new Set([...ids,...minor])],limit).filter(r=>minor.has(r.i)||minor.has(r.j));
}

// R82: shared forecast preparation; readers are explicit dependencies.
function relationshipForecastData(base,T,engine,epoch,mode,limit,pair,read,solarMover,progressMover){
 if(pair&&mode!==0){const movers=compositeForecastMoversCore(pair,engine,mode,read,solarMover,progressMover),moving=movers.map(m=>m.read(T)?.[0]??null);return {moving,rows:relationshipForecastRows(base,moving,limit),movers};}
 const j=mode===0?T:epoch+(T-epoch)/365.2422;
 let moving=Array.from({length:11},(_,i)=>read(j,i,engine)?.[0]??null);
 if(mode===1){const sun=read(epoch,0,engine)?.[0];moving=solarArcShift(base.slice(0,11),solarArcSigned(sun,moving[0]));}
 return {moving,rows:relationshipForecastRows(base,moving,limit),movers:null};
}
function relationshipExactMovers(base,engine,epoch,mode,customMovers,read,solarMover,progressMover,nodeBlocked){
 const sun=!customMovers&&mode===1?read(epoch,0,engine)?.[0]:null;
 const movers=customMovers??Array.from({length:11},(_,i)=>({i,read:mode===0?t=>read(t,i,engine):mode===1?solarMover(base[i],sun,epoch,t=>read(t,0,engine)):progressMover(epoch,t=>read(t,i,engine))}));
 return movers.map(m=>nodeBlocked(m.i,engine)?{...m,read:()=>null}:m);
}

// R83: reciprocal houses and minor-body data, without UI state.
function relationshipHouseRows(A,B,indices,home){return indices.map(i=>({i,a:home(A[i],B),b:home(B[i],A)}));}
function relationshipMinorData(A,B,J,K,entries,limit,read,home){
 const a=A.slice(),b=B.slice();
 for(const e of entries){a[e.i]=read(J,e.j+11)?.[0]??null;b[e.i]=read(K,e.j+11)?.[0]??null;}
 const rows=relationshipMinorRows(a,b,entries,limit);
 const missing=entries.filter(e=>!Number.isFinite(a[e.i])||!Number.isFinite(b[e.i]));
 const houses=entries.map(e=>({e,a:home(a[e.i],B),b:home(b[e.i],A)}));
 return {a,b,rows,missing,houses};
}

// R84: Ebertin contact calculations, unchanged.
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

function contactDialRender(A,B,relationshipPersonName,names,body,esc){
 const ids=[0,1,2,3,4,5,6,7,8,9,10,29,30], colors=['#2563eb','#c2410c'];
 const xy=(d,r)=>[180+r*Math.sin(d*Math.PI/45),180-r*Math.cos(d*Math.PI/45)];
 const line=(a,b,color,w=1)=>`<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${color}" stroke-width="${w}"/>`;
 const circle=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${c}"/>`;
 let svg='<svg viewBox="0 0 360 360" role="img" aria-label="Ebertin 90 derece iki kişi kadranı" style="width:100%;max-width:520px;height:auto;color:inherit">';
 for(const r of [140,108,76])svg+=circle(180,180,r,'currentColor');
 for(let d=0;d<90;d++){svg+=line(xy(d,d%5===0?131:136),xy(d,140),'currentColor');if(d%15===0){const [x,y]=xy(d,154);svg+=`<text x="${x}" y="${y}" fill="currentColor" font-size="10" text-anchor="middle" dominant-baseline="middle">${d}°</text>`;}}
 const rows=[];
 for(const [side,v] of [A,B].entries())for(const i of ids){if(!uValid(v[i]))continue;const d=uNorm(v[i],90),r=side===0?108:76;const [x,y]=xy(d,r);svg+=line(xy(d,r-7),xy(d,r+7),colors[side],2)+`<circle cx="${x}" cy="${y}" r="3" fill="${colors[side]}"><title>${esc(relationshipPersonName(side+1))} · ${esc(String(names[i]))}</title></circle>`;const m=Math.round(d*60)%5400;rows.push([esc(relationshipPersonName(side+1)),body(i),Math.floor(m/60)+'° '+String(m%60).padStart(2,'0')+'′']);}
 svg+='<text x="180" y="175" fill="currentColor" text-anchor="middle" font-size="13">90°</text><text x="180" y="193" fill="currentColor" text-anchor="middle" font-size="10">Contact Cosmogram</text></svg>';
 return {svg,rows};
}
function contactGraphRender(A,B,T,days,i,mode,movingMode,k,read,relationshipPersonName,names,esc){
 const samples=contactGraphSamples(T,days,(t,j)=>j===i?contactGraphMovingPoint(t,i,movingMode===1?k:null,read):null),segments=contactGraphSegments(samples,i),X=d=>55+d/days*650,Y=y=>250-y/45*220;
 let svg='<svg viewBox="0 0 740 285" role="img" aria-label="45 derece grafik efemeris" style="width:100%;height:auto">';
 const line=(x,y,u,v,c,w=1,opacity=1)=>`<line x1="${x}" y1="${y}" x2="${u}" y2="${v}" stroke="${c}" stroke-width="${w}" opacity="${opacity}"/>`;
 for(let y=0;y<=45;y+=5){svg+=line(55,Y(y),705,Y(y),'currentColor',.5,.35)+`<text x="48" y="${Y(y)+4}" text-anchor="end" fill="currentColor" font-size="11">${y}°</text>`;}
 for(let d=0;d<=days;d+=days/6){svg+=line(X(d),30,X(d),250,'currentColor',.5,.3)+`<text x="${X(d)}" y="268" text-anchor="middle" fill="currentColor" font-size="10">+${d}g</text>`;}
 const ids=contactIds();
 for(const [side,v] of [A,B].entries()){const color=side?'#c2410c':'#2563eb',pts=ids.filter(j=>uValid(v[j]));const target=(x,label)=>{const y=((x%45)+45)%45;svg+=`<g><title>${esc(relationshipPersonName(side+1))} · ${esc(label)}</title>`+line(55,Y(y),705,Y(y),color,.7,.45)+'</g>';};for(const j of pts)target(v[j],String(names[j]));if(mode===1)for(let a=0;a<pts.length;a++)for(let b=a+1;b<pts.length;b++){const j=pts[a],k=pts[b];target(uMidpointGeometry(v[j],v[k],45).base,names[j]+' / '+names[k]);}}
 for(const [d,y,e,z] of segments)svg+=line(X(d),Y(y),X(e),Y(z),'#16834b',2);
 return {svg,samples};
}

function relationshipExtraExactData({base,T,engine,epoch,days,pair,choice,dialIndex,entriesInput,names,skyPoint,uranianExtraPoints,precisionNatal,uranianSelectedScanBodies,uranianScanRead,precisionPoint,scan}){
 const entries=entriesInput,readExtras=j=>entries.map(e=>({n:e.n,x:skyPoint(j,e.j+11)?.[0]})),extras=pair?relationshipCompositeExtras(readExtras(pair.J),readExtras(pair.K)):readExtras(epoch);
 const dial=[360,90,45,22.5][dialIndex]??90;
 if(choice===2){extras.length=0;extras.push(...(pair?relationshipCompositeExtras(uranianExtraPoints(pair.J,engine),uranianExtraPoints(pair.K,engine)):uranianExtraPoints(epoch,engine)));}
 const targets=relationshipExtraTargets(precisionNatal(base,engine),extras,dial,choice===2);
 const movers=choice===1?entries.map(e=>({n:e.n,read:t=>skyPoint(t,e.j+11)})):uranianSelectedScanBodies({ids:Array.from({length:11},(_,i)=>i)}).map(b=>({n:b.n,read:t=>uranianScanRead(t,b,engine)}));
 if(days>7||targets.size>4000||movers.length>40||targets.size*movers.length>80000)return {limited:true};
 const r=relationshipExtraScanCore(scan,targets,movers,T,T+days);
 if(choice===1){
 const asteroidTargets=relationshipExtraTargets([],extras,dial,false);
 const planets=Array.from({length:11},(_,i)=>({n:names[i],read:t=>precisionPoint(t,i,engine)}));
 const reverse=relationshipExtraScanCore(scan,asteroidTargets,planets,T,T+days);
 r.events.push(...reverse.events);r.events.sort((a,b)=>a.t-b.t);r.missing.push(...reverse.missing);
 }
 return {r,targets,extras};
}

// R87: shared orchestration, no UI state.
function relationshipTimeFlagsCore(a,b,unknownA,unknownB){return [birthTimeUncertain(a)||Number(unknownA||0)===1,birthTimeUncertain(b)||Number(unknownB||0)===1];}
function relationshipExactData({base,T,engine,epoch,mode,days,customMovers,read,solarMover,progressMover,nodeBlocked,precisionNatal,scan}){
 const safeMovers=relationshipExactMovers(base,engine,epoch,mode,customMovers,read,solarMover,progressMover,nodeBlocked);
 return relationshipExactRowsCore(scan,precisionNatal(base,engine),safeMovers,T,T+days,mode===0?0.125:1);
}
function contactTransitData(A,B,T,engine,limit,period,read){
 return contactTransitResult(A,B,T,engine,limit,period,read).rows;
}

// R88: relationship result data shared by UI and independent clients.
function relationshipSynastryData(A,B,limit,home){
 const indices=[0,1,2,3,4,5,6,7,8,9,10,29,30];
 return {rows:relationshipAspects(A,B,indices,limit),houses:relationshipHouseRows(A,B,indices,home)};
}
function relationshipDavisonData(ja,jb,a,b,c,d,model,uncertain,coords){
 const q=davisonInputs(ja,jb,a,b,c,d,model);
 const raw=coords(q.lat,q.lon,q.jd);
 return {...q,positions:uncertain?chartTimeFilter(raw,'Bilinmiyor'):raw};
}

// R89: existing Uranyen relationship calculations, independent of UI.
function uranianLayerMatches(mid,points,d,orb){
  if(![360,90,45,22.5].includes(d)||!Number.isFinite(mid)||!Number.isFinite(orb)||orb<0)return [];
  return points.filter(o=>Number.isFinite(o.y)&&o.y>=0&&o.y<360).map(o=>({n:o.n,gap:uGap(o.y,mid,d)})).filter(o=>Math.abs(o.gap)<=orb+1e-10).sort((a,b)=>Math.abs(a.gap)-Math.abs(b.gap));
}
function uranianCombinedAxisData(rows,layers,d,orb){
  return rows.map(r=>({...r,directed:uranianLayerMatches(r.mid,layers.directed,d,orb),progressed:uranianLayerMatches(r.mid,layers.progressed,d,orb)})).filter(r=>r.natalDetail.length||r.transitDetail.length||r.directed.length||r.progressed.length);
}
function uranianAxisRequest(request){
  const fail=message=>({success:false,data:null,warnings:[],errors:[message]});
  if(!request||!Array.isArray(request.points)||!Array.isArray(request.natal)||!Array.isArray(request.progressed)||!Array.isArray(request.labels)||!uDial(request.dial)||!Number.isFinite(request.orb)||request.orb<0)return fail('Geçersiz eksen isteği');
  const {points,focus,dial,orb,natal,progressed,labels,extraNatal=[],extraProgressed=[]}=request;
  if(!Array.isArray(extraNatal)||!Array.isArray(extraProgressed)||points.some(o=>!o||typeof o.n!=='string'))return fail('Geçersiz gösterge listesi');
  const prepared=uranianNatalTargets(points,focus,dial,orb);
  if(!prepared.q)return fail('Geçerli natal konum yok.');
  const layers=uranianTimedLayers(natal,progressed,labels,extraNatal,extraProgressed);
  const hits=prepared.rows.filter(r=>Math.abs(r.gap)<=orb+1e-10);
  return {success:true,data:{...prepared,hits,layers,combined:uranianCombinedAxisData(hits,layers,dial,orb)},warnings:layers.arc===null?['Solar Arc verisi eksik']:[],errors:[]};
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

// R90: explicit ephemeris dependencies.
function uranianRelationshipIndicators(j,{cfg,names,builtNames,userBodies},providers) {
  const out=[];
  const add=(n,x)=>{if(Number.isFinite(x)&&x>=0&&x<360)out.push({n,x});};
  const labels=names.slice(11,17).concat(builtNames,userBodies.map(v=>v.n));
  for(const i of uranianAsteroidSelection(cfg,labels.length)) {
    const id=providers.minorId(i);
    add('Asteroid '+id+' · '+labels[i],providers.minorPoint(j,i+11)?.[0]);
  }
  if(cfg.uh!==false) ['Cupido','Hades','Zeus','Kronos','Apollon','Admetos','Vulkanus','Poseidon'].forEach((n,i)=>{
    add('Uranyen · '+n,providers.hypothetical(j,i));
  });
  return out;
}
function uranianExtraPointsCore(j,engine,{cfg,names,builtNames,userBodies,minorIds,skyPoint,sw,sid}) {
 return uranianRelationshipIndicators(j,{cfg,names,builtNames,userBodies},{minorId:i=>[1,2,3,4,2060,5145][i]??minorIds[i-6]??userBodies[i-6-minorIds.length]?.id,minorPoint:(j,i)=>skyPoint(j,i,engine),hypothetical:(j,i)=>{try{const flag=engine?4:2,r=sw.swe_calc_ut(j,40+i,flag+sid());return (r[6]&7)===flag&&(r[6]&65536)===sid()?r[0]:null;}catch{return null;}}});
}
function uranianAriesCore(j,engine,{sid,sw}) {
  if(!sid()) return 0;
  try {const flag=engine?4:2,a=sw.swe_get_ayanamsa_ex_checked_ut(j,flag);return (a.flags&7)===flag&&Number.isFinite(a.value)?uNorm(-a.value,360):null;}catch{return null;}
}

// R91: retain missing-data metadata for UI and independent clients.
function contactTransitResult(A,B,T,engine,limit,period,read){
 const moving=Array.from({length:11},(_,i)=>read(T,i,engine)?.[0]??null);
 return {rows:contactTransitRows(A,B,moving,limit,period),missing:moving.map((x,i)=>Number.isFinite(x)?null:i).filter(i=>i!==null)};
}

// R92: prepare both directions of Ebertin Solar Arc without UI state.
function contactSolarData(A,B,J,K,T,read,method,limit,period){
 const aa=contactSolarArc(A,J,T,read,method),bb=contactSolarArc(B,K,T,read,method);
 return [aa,bb].map(d=>d?{...d,rows:[A,B].map(natal=>contactCosmogramRows(d.positions,natal,limit,period).filter(r=>r.side==='AB'))}:null);
}

// R93: independent Contact Cosmogram input and result preparation.
function contactCosmogramData(A,B,unknownA,unknownB,rawOrb=1,family=0){
 A=contactBirthTimeFilter(A,unknownA); B=contactBirthTimeFilter(B,unknownB);
 const raw=String(rawOrb??1).trim().replace(',','.');const limit=Number(raw),period=Number(family??0)===1?90:45;
 const valid=!!raw&&Number.isFinite(limit)&&limit>=0&&limit<=1;
 const missing=[A,B].map((v,i)=>({i,missing:contactIds().filter(j=>!uValid(v?.[j]))})).filter(r=>r.missing.length);
 const rows=valid?contactCosmogramRows(A,B,limit,period):[];
 return {A,B,limit,period,valid,missing,rows};
}
