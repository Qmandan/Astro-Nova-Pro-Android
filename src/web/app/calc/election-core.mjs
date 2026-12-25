import {r29Closest, r29Dist, r29Norm, r29Orb, r29Valid} from './audit.mjs';
import {classicalDignities} from './classical-core.mjs';
import {R30_DIGNITY, R30_IDS, rulers} from './horary-core.mjs';
import {houseIndex} from './rings.mjs';

const R31_ORDER=[6,5,4,0,3,2,1],R31_WEEK=[0,1,4,2,5,3,6],R31_EPOCH=2440587.5;
const R31_TOPICS=[[],[2],[3],[6,5],[5],[0,5]];
const R31_BEAM=17;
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

export {R31_ORDER, R31_WEEK, R31_EPOCH, R31_TOPICS, R31_BEAM, R31_SEC, r31CivilDay, r31Weekday, r31Rise, r31SolarDay, r31HourEngine, r31Lunar, r31DignityAt, r31HouseInfo, r31TopicState};

// Compact birth-hour result, with explicit provider and coordinates.
export function resolveBirthHour(sw,J,engine,lon,lat,offset){
  try {const q=r31HourEngine(sw,engine,lon,lat,offset).at(J);return q?{lord:q.lord,hour:q.hour,ruler:q.ruler}:null;}catch{return null;}
}
