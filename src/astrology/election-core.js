// R31 · local solar days, unequal hours, selected Dorothean inception diagnostics.
const R31_ORDER=[6,5,4,0,3,2,1],R31_WEEK=[0,1,4,2,5,3,6],R31_EPOCH=2440587.5;
const R31_TOPICS=[[],[2],[3],[6,5],[5],[0,5]];
const R31_BEAM=17; // explicit Lilly-style longitude convention, not Dorotheus' exact visibility model.
const R31_SEC=1/86400;
function r31CivilDay(T,off){
  if(![T,off].every(Number.isFinite)||Math.abs(off)>14/24+1e-9)throw Error("Yerel UTC farkı veya tarih geçersiz.");
  // Snap the civil midnight at sub-millisecond numerical error, not an entire second.
  const d=T+off-R31_EPOCH,n=Math.round(d),day=Math.abs(d-n)<1e-9?n:Math.floor(d);
  return R31_EPOCH+day-off;
}
function r31Weekday(T,off){
  const d=r31CivilDay(T,off)+off-R31_EPOCH;
  return ((Math.round(d)+4)%7+7)%7;
}
function r31Rise(sw,T,i,engine,lon,lat,kind,center=false){
  if(![T,lon,lat].every(Number.isFinite)||Math.abs(lon)>180||Math.abs(lat)>=90||![0,1].includes(engine)||!Number.isInteger(i)||i<0||i>9||![1,2,4,8].includes(kind))return null;
  const ef=engine?4:2;
  try{
    // rise_trans returns a time, not its calculation flags; check selected ephemeris on both ends.
    const valid=t=>{const a=sw.swe_calc_ut(t,i,ef);return a&&Number.isInteger(a[6])&&(a[6]&7)===ef&&a.slice(0,3).every(Number.isFinite);};
    if(!valid(T))return null;
    const j=sw.swe_rise_trans(T,i,null,ef,kind+(center&&kind<=2?768:0),[lon,lat,0],0,15);
    return Number.isFinite(j)&&j>=T&&j<T+2&&valid(j)?j:null;
  }catch{return null;}
}
function r31SolarDay(riseFn,day0,offset){
  if(![day0,offset].every(Number.isFinite))return null;
  const rise=riseFn(day0,1);
  if(!Number.isFinite(rise)||rise<day0||rise>=day0+1)return null;
  // One-second offset avoids returning the identical event. A pathological missing
  // daily rise, or no intervening sunset, must never manufacture planetary hours.
  const set=riseFn(rise+R31_SEC,2),adjacent=riseFn(rise+R31_SEC,1),next=riseFn(day0+1,1);
  // Canonical next civil day's sunrise makes adjoining tables share the identical
  // floating point boundary (the search start otherwise shifts roots by milliseconds).
  if(![set,next,adjacent].every(Number.isFinite)||next<day0+1||next>=day0+2||
     Math.abs(next-adjacent)>R31_SEC||!(rise<set&&set<next&&next-rise>.8&&next-rise<1.2))return null;
  const weekday=r31Weekday(rise,offset),lord=R31_WEEK[weekday],first=R31_ORDER.indexOf(lord);
  const rows=Array.from({length:24},(_,k)=>{
    const a=k<12?rise:set,b=k<12?set:next,n=k%12;
    return {index:k,start:n===0?a:a+(b-a)*n/12,end:n===11?b:a+(b-a)*(n+1)/12,ruler:R31_ORDER[(first+k)%7],night:k>=12};
  });
  return {rise,set,next,weekday,lord,rows,day0};
}
function r31HourEngine(sw,engine,lon,lat,offset){
  const memo=new Map(),get=day0=>{
    const k=Math.round(day0+offset-R31_EPOCH);
    if(!memo.has(k))memo.set(k,r31SolarDay((t,kind)=>r31Rise(sw,t,0,engine,lon,lat,kind),R31_EPOCH+k-offset,offset));
    return memo.get(k);
  };
  const at=T=>{
    const day0=r31CivilDay(T,offset);
    for(const d of [day0,day0-1]){
      const day=get(d);
      if(day&&day.rise<=T&&T<day.next){
        const row=day.rows.find(x=>x.start<=T&&T<x.end);
        if(row)return {...row,lord:day.lord,hour:row.index,day};
      }
    }return null;
  };
  return {get,at};
}
// Zodiacal elongation is directed from the Sun to the Moon, not circular absolute distance.
function r31Lunar(read,T,policy=1,fixed=6){
  const q=R30_IDS.map(i=>read(T,i)),prev=read(T-1,1),next=read(T+1,1);
  if([...q,prev,next].some(v=>!v||!r29Valid(v[0])||!Number.isFinite(v[1])))throw Error("Klasik seçim konum/hız verisi eksik.");
  const elong=r29Norm(q[1][0]-q[0][0]),arc= r29Norm(next[0]-q[1][0]),pastArc=r29Norm(q[1][0]-prev[0]);
  if(!(arc>0&&arc<24&&pastArc>0&&pastArc<24&&q[1][1]>0&&q[1][1]<24))throw Error("Ay günlük hareket sınırı doğrulanamadı.");
  const moon=q[1][0],sign=Math.floor(moon/30),twelfth=r29Norm(sign*30+(moon-sign*30)*12);
  const atPhase=elong<1e-6||360-elong<1e-6?"Yeniay":Math.abs(elong-180)<1e-6?"Dolunay":elong<180?"Büyüyen":"Küçülen";
  const links=R30_IDS.filter(i=>i!==1).map(i=>{
    const limit=r29Orb(1,i,policy,fixed),h=r29Closest(q[1],q[i],limit);
    return h&&h.sameSignRelation?{...h,i,limit}:null;
  }).filter(Boolean);
  return {q,elong,phase:atPhase,arc,pastArc,slow:arc<12,slowing:arc<pastArc,underRays:r29Dist(q[0][0],moon)<=R31_BEAM,
    burnt:sign===6||sign===7,twelfth,twelfthLord:rulers[Math.floor(twelfth/30)],moonLord:rulers[sign],links,
    applying:links.filter(h=>h.phase==="Yaklaşan"||h.phase==="Kesin"),malefics:links.filter(h=>[4,6].includes(h.i))};
}
// Exact event selection uses the common signed root solver, not a sampled position tolerance.
function r31ExactCandidates(read,T,days,A,B,angle){
  if(![T,days,angle].every(Number.isFinite)||days<=0||days>30||A===B||angle<0||angle>180)throw Error("Kesin seçim taraması geçersiz.");
  return crossings(t=>{const a=read(t,A),b=read(t,B);if(!a||!b||!r29Valid(a[0])||!r29Valid(b[0])||![a[1],b[1]].every(Number.isFinite))throw Error("Kesin seçim verisi eksik.");return [a[0]-b[0],a[1]-b[1]];},angle===0||angle===180?[angle]:[angle,-angle],T,T+days,1).map(q=>q.t);
}
function r31MoonCalendar(read,T,days){
  const periods=r29VocCalendar(read,T-4,T+days,R30_IDS.filter(i=>i!==1));
  const events=periods.flatMap(q=>q.events).sort((a,b)=>a.t-b.t);
  const ing=new Map();
  const getIng=i=>{
    if(!ing.has(i))ing.set(i,crossings(t=>read(t,i),Array.from({length:12},(_,k)=>30*k),T-4,T+days+4,1).filter(e=>e.direction!==0));return ing.get(i);
  };
  const at=(t,luna)=>{
    const state=r29VocState(periods,t);if(!state)throw Error("Ay burç dönem sınırı eksik.");
    const prev=events.filter(e=>e.t<t-R31_SEC).at(-1)??null,now=state.period.events.find(e=>Math.abs(e.t-t)<=R31_SEC)??null;
    const next=state.period.events.find(e=>e.t>t+R31_SEC)??null;
    // Moon's relative rate is continuously positive by the calendar solver. Check target sign ingress
    // and the active angle branch/physical orb; the mere fact a future contact exists is insufficient.
    let continuous=false;
    if(next&&!now){
      const h=luna?.links?.find(v=>v.i===next.i&&v.angle===next.angle&&v.phase==="Yaklaşan");
      if(h){
        const target=getIng(next.i);
        continuous=!target.some(e=>e.t>t&&e.t<=next.t+R31_SEC)&&next.t<state.period.end-R31_SEC;
      }
    }
    return {prev,now,next,continuous,void:state.void,period:state.period};
  };
  return {periods,at};
}
function r31DignityAt(i,pos,sect){
  if(!r29Valid(pos)||!R30_IDS.includes(i))return [];
  // Dorothean primary day/night triplicity; Egyptian terms, not Lilly Ptolemaic bounds.
  const k=Math.floor(pos/30),d=classicalDignities(pos,sect===null?1:sect,0);
  return d.flatMap((v,n)=>v.includes(i)&&(n!==2||sect!==null)?[R30_DIGNITY[n]]:[]);
}
function r31HouseInfo(cusps,ac,pos){
  if(!r29Valid(ac)||!Array.isArray(cusps)||cusps.length!==12||!cusps.every(r29Valid))return null;
  const hs=houseIndex(pos,[...Array(17),...cusps]);if(!Number.isInteger(hs)||hs<1||hs>12)return null;
  return {selected:hs,whole:(Math.floor(pos/30)-Math.floor(ac/30)+12)%12+1,angular:[1,4,7,10].includes(hs)};
}
function r31TopicState(q,topic,sect,ac,cusps){
  if(!Array.isArray(R31_TOPICS[topic]))throw Error("Seçim konusu geçersiz.");
  return R31_TOPICS[topic].map(i=>{
    const [pos,v]=q[i],under=i!==0&&r29Dist(pos,q[0][0])<=R31_BEAM;
    const house=r31HouseInfo(cusps,ac,pos),dignities=r31DignityAt(i,pos,sect);
    return {i,under,direct:v>1e-7,retro:v< -1e-7,house,dignities};
  });
}
function r31AltitudeCore(sw,t,i,engine,lon,lat){
  if(![t,lon,lat].every(Number.isFinite)||Math.abs(lon)>180||Math.abs(lat)>=90)return null;
  try{const f=engine?4:2,a=sw.swe_calc_ut(t,i,f);if((a[6]&7)!==f||!a.slice(0,3).every(Number.isFinite))return null;const v=sw.swe_azalt(t,0,[lon,lat,0],0,15,a.slice(0,3))[1];return Number.isFinite(v)&&Math.abs(v)<=90?v:null;}catch{return null;}
}

function r31ElectionScan({cfg,T,days,step,i2,j,angle,read,orb,off,policy,hours,moonCalendar,voc,houses,sectAt,topic,topicGate}){
  // Preserve the sample scan; the exact mode enumerates roots independent of the sample grid.
  const exact=cfg.approach===3,ts=exact?r31ExactCandidates(read,T,days,i2,j,angle):Array.from({length:Math.round(days/step)},(_,k)=>T+k*step);
  let count=0,rows=[],missingHours=0,missingSect=0,missingHouses=0;
  const needsLunar=cfg.r31Phase||cfg.r31Speed||cfg.r31Beam||cfg.r31Burnt||cfg.r31MoonMal||cfg.r31Next||cfg.r31HouseGate||topicGate;
  const needsHour=cfg.r31Hour||cfg.r31DayLord;
  for(const x of ts){
    if(voc){const state=r29VocState(voc,x);if(!state)throw Error("Ay boşlukta sınırı eksik.");if(state.void!==(cfg.eVoc>=3))continue;}
    const m=read(x,1),a=read(x,i2),b=read(x,j),mer=read(x,2);
    if([m,a,b,mer].some(v=>!v||!r29Valid(v[0])||!Number.isFinite(v[1])))throw Error("Seçim gezegen konumu/hızı eksik; tarama durduruldu.");
    if(cfg.moonS&&Math.floor(m[0]/30)!==cfg.moonS-1)continue;
    const sep=r29Dist(a[0],b[0]);if(!exact&&angle!==null&&Math.abs(sep-angle)>orb)continue;
    if(cfg.weekday&&(r31Weekday(x,off)||7)!==cfg.weekday)continue;
    const phase=angle===null?null:r29AspectState(a,b,angle);
    if(cfg.approach&&phase?.phase!==["","Yaklaşan","Uzaklaşan","Kesin","Bağıl durağan"][cfg.approach]){if(exact)throw Error("Kesin açı kökü doğrulanamadı.");continue;}
    if(cfg.retroE&&(cfg.retroE===1?mer[1]<=1e-7:mer[1]>=-1e-7))continue;
    let h=needsHour?hours.at(x):null;if(needsHour&&!h){missingHours++;continue;}
    if(cfg.r31Hour&&h.ruler!==cfg.r31Hour-1||cfg.r31DayLord&&h.lord!==cfg.r31DayLord-1)continue;
    let l=needsLunar?r31Lunar(read,x,policy,orb):null;
    if(cfg.r31Phase&&l.phase!==["","Büyüyen","Küçülen"][cfg.r31Phase])continue;
    if(cfg.r31Speed&&(cfg.r31Speed===1?l.slow:!(l.slow&&l.slowing)))continue;
    if(cfg.r31Beam&&l.underRays!==(cfg.r31Beam===2)||cfg.r31Burnt&&l.burnt)continue;
    if(cfg.r31MoonMal&&(cfg.r31MoonMal===1?l.malefics.length:l.malefics.some(v=>v.phase==="Yaklaşan"||v.phase==="Kesin")))continue;
    const nxt=cfg.r31Next?moonCalendar.at(x,l):null;
    if(nxt){
      const e=nxt.next,benef=e&&[3,5].includes(e.i)&&[0,60,120].includes(e.angle),mal=e&&[4,6].includes(e.i)&&[0,90,180].includes(e.angle);
      if(cfg.r31Next===1&&!benef||cfg.r31Next===2&&!(benef&&nxt.continuous)||cfg.r31Next===3&&(!e||mal)||cfg.r31Next===4&&!nxt.continuous)continue;
    }
    let anglesH;try{anglesH=houses(x);}catch{missingHouses++;continue;}
    const {ac,cusps}=anglesH;
    if(cfg.ascS&&Math.floor(ac/30)!==cfg.ascS-1)continue;
    const ah=r31HouseInfo(cusps,ac,a[0]);if(!ah){missingHouses++;continue;}if(cfg.houseE&&ah.selected!==cfg.houseE)continue;
    const se=cfg.sunE||topicGate?sectAt(x):null;
    if((cfg.sunE||topicGate)&&se===null){missingSect++;continue;}
    if(cfg.sunE&&se!==(cfg.sunE===1?1:0))continue;
    if(cfg.r31HouseGate){
      const ang=i=>{const z=r31HouseInfo(cusps,ac,l.q[i][0]);return z&&[1,4,7,10].includes(cfg.r31Home===1?z.whole:z.selected);};
      if(cfg.r31HouseGate===1&&!ang(1)||cfg.r31HouseGate===2&&!ang(rulers[Math.floor(ac/30)])||cfg.r31HouseGate===3&&!(ang(1)&&ang(l.moonLord)))continue;
    }
    if(topicGate){const q=r31TopicState(l.q,topic,se,ac,cusps);if(!q.every(v=>v.direct&&!v.under&&(topicGate!==2||v.dignities.length)))continue;}
    count++;
    if(rows.length<250){h=h??hours.at(x);rows.push({x,moon:m[0],ac,sep,phase:phase?.phase??"—",mercury:mer[1]>1e-7?"İleri":mer[1]<-1e-7?"Retro":"Durağan",hour:h,next:nxt});}
  }
  return {exact,count,rows,missingHours,missingSect,missingHouses};
}
