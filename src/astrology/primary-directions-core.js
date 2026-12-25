// Independent spherical geometry used by the primary-directions audit.
function poleArc(prom, target2, ramc, latitude) {
  const r2 = Math.PI / 180, H = (ramc - target2[0]) * r2, phi = latitude * r2, d = target2[1] * r2;
  const y = Math.cos(d) * Math.sin(H) * Math.sin(phi);
  const x = Math.cos(d) * Math.cos(phi) * Math.cos(H) + Math.sin(d) * Math.sin(phi);
  const pole = Math.asin(Math.max(-1, Math.min(1, y / Math.hypot(x, y))));
  const arc = oblique(prom[0], prom[1], pole / r2) - oblique(target2[0], target2[1], pole / r2);
  return Number.isFinite(arc) ? arc : null;
}
function oblique(ra, dec, pole) {
  const r2 = Math.PI / 180;
  return ra + Math.asin(Math.tan(dec * r2) * Math.tan(pole * r2)) / r2;
}


// R32: fixed natal significator; rotate promissor with the apparent diurnal
// motion (H increases westwards). All arguments degrees, tropical of date.
const R32_RAD=Math.PI/180,R32_NAIBOD=3548.33/3600,R32_YEAR=365.2422;
const r32Norm=x=>((x%360)+360)%360;
const r32Signed=x=>r32Norm(x+180)-180;
const r32Sin=x=>Math.sin(x*R32_RAD),r32Cos=x=>Math.cos(x*R32_RAD),r32Tan=x=>Math.tan(x*R32_RAD);
const r32Asin=x=>Math.asin(Math.max(-1,Math.min(1,x)))/R32_RAD;
function r32EQok(q){return Array.isArray(q)&&q.length>=2&&q.slice(0,2).every(Number.isFinite)&&Math.abs(q[1])<90;}
function r32Obliquity(eq){return Number.isFinite(eq)&&eq>0&&eq<90;}
function r32Eq(lon,lat,eps){
  if(![lon,lat,eps].every(Number.isFinite)||Math.abs(lat)>=90||!r32Obliquity(eps))return null;
  const x=r32Cos(lat)*r32Cos(lon),y=r32Cos(lat)*r32Sin(lon),z=r32Sin(lat);
  return [r32Norm(Math.atan2(y*r32Cos(eps)-z*r32Sin(eps),x)/R32_RAD),r32Asin(y*r32Sin(eps)+z*r32Cos(eps))];
}
function r32Semi(dec,phi){
  if(![dec,phi].every(Number.isFinite)||Math.abs(dec)>=90||Math.abs(phi)>=90)return null;
  const u=r32Tan(phi)*r32Tan(dec);
  // Tangency is not a distinct rise and set. No artificial arc.
  return Math.abs(u)<1-1e-12?90+r32Asin(u):null;
}
function r32Axes(q,ramc,phi){
  if(!r32EQok(q)||!Number.isFinite(ramc)||!Number.isFinite(phi)||Math.abs(phi)>=90)return [null,null,null,null];
  const [ra,d]=q,S=r32Semi(d,phi);
  return [S===null?null:ra-S-ramc,ra-ramc,S===null?null:ra+S-ramc,ra+180-ramc];
}
// Placidus-classic / proportional semi-arcs. On each quadrant, preserve
// the significator's fraction of the relevant diurnal/nocturnal semi-arc.
function r32PlacArc(q,s,ramc,phi){
  if(!r32EQok(q)||!r32EQok(s)||!Number.isFinite(ramc))return null;
  const P=r32Semi(q[1],phi),S=r32Semi(s[1],phi);if(P===null||S===null)return null;
  const H=r32Signed(ramc-s[0]),h=Math.abs(H),f=h<=S?h/S:(180-h)/(180-S);
  const targetH=(H<0?-1:1)*(h<=S?f*P:180-f*(180-P));
  return q[0]+targetH-ramc;
}
// Regiomontanus: local coordinates (west, up). The circle through the
// fixed target and North/South horizon points is the plane spanned by
// that target and the N-S axis. Select the SAME oriented semicircle.
// Conservative domain: bodies with distinct rise/set; polar branches
// (which can have zero or multiple solutions) are not presented as precise.
function r32RegioArc(q,s,ramc,phi){
  if(!r32EQok(q)||!r32EQok(s)||!Number.isFinite(ramc)||r32Semi(q[1],phi)===null||r32Semi(s[1],phi)===null)return null;
  const H=ramc-s[0],W=r32Cos(s[1])*r32Sin(H),U=r32Cos(phi)*r32Cos(s[1])*r32Cos(H)+r32Sin(phi)*r32Sin(s[1]);
  if(Math.hypot(W,U)<1e-10)return null;
  // U*west_p - W*up_p = 0, a sin H + b cos H = c.
  const a=U*r32Cos(q[1]),b=-W*r32Cos(phi)*r32Cos(q[1]),c=W*r32Sin(phi)*r32Sin(q[1]),m=Math.hypot(a,b);
  if(m<1e-12||Math.abs(c)>=m*(1-1e-12))return null;
  const alpha=Math.atan2(b,a)/R32_RAD,x=r32Asin(c/m);
  const candidates=[x-alpha,180-x-alpha].filter(h=>{
    const w=r32Cos(q[1])*r32Sin(h),u=r32Cos(phi)*r32Cos(q[1])*r32Cos(h)+r32Sin(phi)*r32Sin(q[1]);
    return W*w+U*u>1e-10;
  });
  return candidates.length===1?q[0]+candidates[0]-ramc:null;
}
function r32Arc(q,s,ramc,phi,method){
  if(method===0)return r32RegioArc(q,s,ramc,phi);
  if(method===1)return r32PlacArc(q,s,ramc,phi);
  // Declination-free diagnostic only, not a full planetary primary method.
  if(method===2&&r32EQok(q)&&r32EQok(s))return q[0]-s[0];
  return null;
}
function r32Sense(raw,sense){
  if(!Number.isFinite(raw)||![1,-1].includes(sense))return null;
  const a=r32Norm(sense*raw);
  return a<1e-10||360-a<1e-10?0:a;
}
function r32Key(which){return which===0?R32_NAIBOD:which===1?1:null;}
function r32Projection(J,arc,key){
  const k=r32Key(key);if(![J,arc].every(Number.isFinite)||arc<0||arc>=360||!k)return null;
  const age=arc/k;return {age,date:J+age*R32_YEAR};
}
function r32Coordinates(j,read,epsilon,mode,aspect=0){
  // Zodiacal: ecliptic ray in longitude. Body latitude retained only for
  // conjunction in mode 2; all non-conjunction rays zero latitude.
  // Mundane conjunction uses real equatorial RA/Dec, no zodiac rays.
  if(mode===1&&aspect!==0)return null;
  const a=read(j,mode===1?2048:0);
  if(!r32EQok(a))return null;
  if(mode===1)return [r32Norm(a[0]),a[1]];
  if(mode!==0&&mode!==2)return null;
  return r32Eq(a[0]+aspect,mode===2&&aspect===0?a[1]:0,epsilon);
}
function r32Model(J,read,ramc,eps,phi,opt){
  if(![J,ramc,eps,phi].every(Number.isFinite)||!r32Obliquity(eps)||Math.abs(phi)>=90)throw Error("Primer direksiyon: koordinat / derece verisi eksik.");
  const {method=0,mode=0,key=0,target=0,aspects=0,sense=0,limit=90,prom=0}=opt;
  if(![0,1,2].includes(method)||![0,1,2].includes(mode)||!r32Key(key)||!Number.isInteger(target)||target<0||target>11||!Number.isInteger(prom)||prom<0||prom>11||![0,1,2].includes(sense)||![60,90,120].includes(limit))throw Error("Primer direksiyon: geçersiz seçenek.");
  const missing=new Set(),all=[];
  const get=(i,a)=>{try{const q=r32Coordinates(J,(t,f)=>read(t,i,f),eps,mode,a);if(q)return q;}catch{} missing.add(i);return null;};
  const s=target?get(target-1,0):null;
  const aa=mode===1||!aspects?[0]:[0,60,-60,90,-90,120,-120,180];
  const add=(i,a,t,raw)=>{
    if(!Number.isFinite(raw)){missing.add(i+":"+t);return;}
    for(const v of [1,-1]){
      if(sense&&sense!==(v===1?1:2))continue;
      const arc=r32Sense(raw,v),projection=r32Projection(J,arc,key);
      if(projection)all.push({id:[i,a,t,v].join(':'),i,a,t,v,arc,...projection});
    }
  };
  if(!target||s)for(let i=0;i<11;i++){
    if((prom&&i!==prom-1)||(target&&i===target-1))continue;
    for(const a of aa){
      const q=get(i,a);if(!q)continue;
      if(target)add(i,a,target+3,r32Arc(q,s,ramc,phi,method));
      else r32Axes(q,ramc,phi).forEach((v,t)=>add(i,a,t,v));
    }
  }
  const rows=all.filter(q=>q.age<=limit+1e-10).sort((a,b)=>a.age-b.age||a.id.localeCompare(b.id));
  return {rows,all,missing:[...missing],ramc,eps,opt:{method,mode,key,target,aspects,sense,limit,prom}};
}

