function uranianPersonalPoints(natal, transit, ariesNatal=0, ariesTransit=0) {
  const valid = x => Number.isFinite(x) && x >= 0 && x < 360 ? x : null;
  return [["MC",30],["Koç noktası",-1],["Güneş",0],["ASC",29],["Ay",1],["Kuzey Düğümü",10]].map(([name,i])=>({name,natal:i===-1?valid(ariesNatal):valid(natal?.[i]),transit:i===-1?valid(ariesTransit):valid(transit?.[i])}));
}
function uranianIndicatorProviders(service,settings,engine,minorIds=[],custom=[]){
  const minorId=i=>[1,2,3,4,2060,5145][i]??minorIds[i-6]??custom[i-6-minorIds.length]?.id;
  return {aries:j=>service.aries(j,engine,settings),hypothetical:(j,i)=>service.hypotheticalLongitude(j,i,engine,settings),minorId,minorPoint:(j,i)=>i<17?service.point(j,i,engine,settings):service.minor(j,minorId(i-11),settings)};
}
function uranianIndicatorData({natal:A2,transit:B, natalDay:J,transitDay:T,lotNames:N,lotValues:X,minorNames,minorVals,settings:cfg,names,glyph,colors}, {aries,hypothetical,minorId,minorPoint}) {
  let pts = [], add = (n2, x, sym, col, y, minor) => pts.push({ n: n2, x, sym, col, y, minor }), hyp = [
    "Cupido",
    "Hades",
    "Zeus",
    "Kronos",
    "Apollon",
    "Admetos",
    "Vulkanus",
    "Poseidon"
  ];
  for (let i2 of [...Array.from({length:11},(_,i)=>i), 29, 30])
    add(names[i2], A2[i2], glyph[i2] || names[i2], colors[i2] || "#213d69", B[i2]);
  add("Koç noktası", aries(J), "♈", "#b54839", aries(T));
  if (cfg.uh !== false)
    hyp.forEach(
      (n2, i2) => add(
        n2,
        hypothetical(J, i2),
        ["Cu", "Ha", "Ze", "Kr", "Ap", "Ad", "Vu", "Po"][i2],
        "#76469e",
        hypothetical(T, i2)
      )
    );
  if (cfg.ul)
    for (const [n,idx] of lotDisplayIndices(X.length-31).entries()){const i=idx+31;add(N[i],X[i],"L"+(n+1),"#a85921");}
  if(cfg.uCustomLots)for(const [n,idx] of lotDisplayIndices(X.length-31,"personal").slice(0,8).entries()){const i=31+idx;add(N[i],X[i],"F"+(n+1),"#0c725d");}
  let ast = names.slice(11, 17).concat(minorNames), av = A2.slice(11, 17).concat(minorVals);
  for (let i2 of uranianAsteroidSelection(cfg,ast.length))
      add(ast[i2] + (i2 === 6 ? " (433)" : ""), av[i2], uranianMinorStyle(minorId(i2)).sym, uranianMinorStyle(minorId(i2)).col, minorPoint(T, i2 + 11)?.[0], i2);
  return pts;
}
// Angular contract: zodiac positions in [0,360), selected dial period D.
// Midpoint equations solve 2M = A+B (mod 360); the two roots are 180° apart.
function uNorm(x,m=360){const r=x%m;return r<0?(r+m)%m:r===0?0:r;}
function uValid(x){return Number.isFinite(x)&&x>=0&&x<360;}
function uDial(d){return [360,90,45,22.5].includes(d);}
function uGap(a,b,d=360){const r=(a-b)%d;return r>=d/2?r-d:r< -d/2?r+d:r===0?0:r;}
function uMidpointGeometry(a,b,d){
  if(!uValid(a)||!uValid(b)||!uDial(d))return null;
  const delta=uGap(b,a),equal=Math.abs(Math.abs(delta)-180)<=1e-10;
  const base=equal?uNorm(a+90,180):uNorm(a+delta/2);
  const axes=d===360?[base,uNorm(base+180)]:[base];
  return {base,equal,axes};
}
function uAxisKind(x,geometry,d){
  if(geometry.equal)return 'Eşit eksen';
  // The 360° wheel represents both antipodal roots separately; classify
  // by physical orientation to the primary root, not to the displayed root.
  const period=d===360?180:d;
  const residual=uGap(x,geometry.base,period);
  if(Math.abs(Math.abs(residual)-period/2)<=1e-10)return 'Belirsiz sınır';
  const a=uNorm(x-geometry.base-residual),offset=Math.min(a,360-a);
  return offset<1e-8?'Doğrudan':Math.abs(offset-180)<1e-8?'Karşı eksen':'Dolaylı '+offset.toFixed(1)+'°';
}
function uAxisTargets(mid,d){
  if(!uValid(mid)||!uDial(d))return [];
  return Array.from({length:360/d},(_,k)=>uNorm(mid+k*d));
}
function uranianMidpointData(list,trans,z,d,orb){
  if(!uDial(d)||!uValid(z)||!Number.isFinite(orb)||orb<0)return [];
  const rows=[],validNatal=list.filter(o=>uValid(o.x)),validTransit=trans.filter(o=>uValid(o.y));
  for(let i=0;i<validNatal.length;i++)for(let j=i+1;j<validNatal.length;j++){
    const a=validNatal[i],b=validNatal[j],g=uMidpointGeometry(a.x,b.x,d);
    for(const [branch,m] of g.axes.entries()){
      const label=d===360?(g.equal?'Eşit eksen '+(branch+1):branch?'Karşı eksen':'Doğrudan'):(g.equal?'Eşit eksen (katlı)':'Ortak katlı eksen');
      const natal=validNatal.filter(o=>o!==a&&o!==b&&Math.abs(uGap(o.x,m,d))<=orb+1e-10);
      const active=validTransit.filter(o=>Math.abs(uGap(o.y,m,d))<=orb+1e-10);
      const describe=(o,x)=>{const gap=uGap(x,m,d);return {name:o.n,kind:uAxisKind(x,g,d),gap};};
      rows.push({focusKind:uAxisKind(z,g,d),components:[a.n,b.n],n:a.n+' / '+b.n+' · '+label,mid:m,base:g.base,branch,equal:g.equal,gap:uGap(m,z,d),natal:natal.map(o=>o.n),status:natal.length?'Natal temas':active.length?'Örtük · transit teması':'Örtük',touch:active.map(o=>o.n),natalDetail:natal.map(o=>describe(o,o.x)),transitDetail:active.map(o=>describe(o,o.y))});
    }
  }
  return rows.sort((a,b)=>Math.abs(a.gap)-Math.abs(b.gap));
}

function uranianNatalTargets(pts,focus,d,orb){
  const list=pts.filter(o=>uValid(o.x)),q=list.find(o=>o.n===focus)||list[0];
  const trans=pts.filter(o=>uValid(o.y)&&o.n!=="Koç noktası");
  return {list,q,trans,z:q?.x,rows:q?uranianMidpointData(list,trans,q.x,d,orb):[]};
}
function uranianSafeTargets(pts,q,hits,{nodeBlocked,uncertainBirth,labels}){
  const unsafeNames=new Set(nodeBlocked?[labels[10]]:[]);
  if(uncertainBirth){unsafeNames.add(labels[29]);unsafeNames.add(labels[30]);}
  if(unsafeNames.size)for(const o of pts)if(String(o.sym).match(/^L\d+$|^F\d+$/))unsafeNames.add(o.n);
  return {unsafeNames,exactHits:unsafeNames.has(q.n)?[]:hits.filter(r=>!r.components?.some(n=>unsafeNames.has(n)))};
}
function uMidpointRowsShared(list,trans,z,d,orb){return uranianFormatMidpointRows(uranianMidpointData(list,trans,z,d,orb));}
function uranianFormatMidpointRows(rows){
  const names=items=>items.map(esc).join(', ')||'—';
  const details=items=>items.map(o=>esc(o.name)+' · '+o.kind+' · '+(o.gap>=0?'+':'')+o.gap.toFixed(6)+'°').join('<br>')||'—';
  return rows.map(r=>({...r,n:esc(r.n),natal:names(r.natal),touch:names(r.touch),natalDetail:details(r.natalDetail),transitDetail:details(r.transitDetail)}));
}
function uranianMidpointRows(list,trans,z,d,orb){return uMidpointRowsShared(list,trans,z,d,orb);}
function uranianFocusFilter(rows,mode,orb){
  return rows.filter(r=>Math.abs(r.gap)<=orb+1e-10&&(mode===0||mode===1&&r.focusKind==='Doğrudan'||mode===2&&r.focusKind==='Karşı eksen'||mode===3&&r.focusKind.startsWith('Dolaylı'))).sort((a,b)=>Math.abs(a.gap)-Math.abs(b.gap));
}
function uranianTimedLayers(natal, progressed, labels, extraNatal=[], extraProgressed=[]) {
  const valid=x=>Number.isFinite(x)&&x>=0&&x<360;
  const norm=x=>uNorm(x,360);
  const arc=solarArcSigned(natal?.[0],progressed?.[0]);
  const ids=[0,1,2,3,4,5,6,7,8,9,10,29,30];
  return {arc,progressed:ids.filter(i=>valid(progressed?.[i])).map(i=>({n:labels[i],y:progressed[i]})).concat(extraProgressed.filter(o=>valid(o?.x)).map(o=>({n:o.n,y:o.x}))),directed:ids.filter(i=>arc!==null&&valid(natal?.[i])).map(i=>({n:labels[i],y:norm(natal[i]+arc)})).concat(arc===null?[]:extraNatal.filter(o=>valid(o?.x)).map(o=>({n:o.n,y:norm(o.x+arc)})))};
}
