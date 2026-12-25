import {r30Dignities, rulers} from './horary-core.mjs';
import {uValid} from './midpoints.mjs';
import {houseIndex} from './rings.mjs';

function classicalTriplicity(x,sect,mode=0){
  if(!uValid(x)||![0,1].includes(sect)||![0,1,2,3].includes(mode))return null;
  const e=Math.floor(x/30)%4;
  // Day principal, night principal, participating (Dorothean).
  const d=[[0,5,6],[3,1,4],[6,2,5],[3,4,1]][e];
  if(mode===1)return sect?[...d]:[d[1],d[0],d[2]];
  if((mode===2||mode===3)&&e===3)return mode===2?[4]:[4,sect?3:1];
  return [d[sect?0:1]];
}
function classicalDignities(x,sect,mode=0){
  const tri=classicalTriplicity(x,sect,mode);
  if(!tri)return null;
  const k=Math.floor(x/30), exalt=[0,1,-1,5,-1,2,6,-1,-1,4,-1,3][k];
  const bounds=[
    [[5,6],[3,12],[2,20],[4,25],[6,30]],[[3,8],[2,14],[5,22],[6,27],[4,30]],
    [[2,6],[5,12],[3,17],[4,24],[6,30]],[[4,7],[3,13],[2,19],[5,26],[6,30]],
    [[5,6],[3,11],[6,18],[2,24],[4,30]],[[2,7],[3,17],[5,21],[4,28],[6,30]],
    [[6,6],[2,14],[5,21],[3,28],[4,30]],[[4,7],[3,11],[2,19],[5,24],[6,30]],
    [[5,12],[3,17],[2,21],[6,26],[4,30]],[[2,7],[5,14],[3,22],[6,26],[4,30]],
    [[2,7],[3,13],[5,20],[4,25],[6,30]],[[3,12],[5,16],[2,19],[4,28],[6,30]]
  ];
  return [[rulers[k]],exalt<0?[]:[exalt],tri,[bounds[k].find(v=>x-k*30<v[1])[0]],[[4,0,3,2,1,6,5][Math.floor(x/10)%7]]];
}
function classicalWeights(v,n){return Array.isArray(v)&&v.length===n&&v.every(x=>Number.isInteger(x)&&x>=0&&x<=99);}
function classicalDignityScore(x,sect,mode,w){
  const d=classicalDignities(x,sect,mode);
  if(!d||!classicalWeights(w,5))return null;
  return Array.from({length:7},(_,i)=>d.reduce((s,rs,k)=>s+(rs.includes(i)?w[k]:0),0));
}
function classicalHousePoints(a,w){
  if(!classicalWeights(w,14)||!a||!Array.from(a.slice(0,7)).every(uValid)||a.length<29||!Array.from(a.slice(17,29)).every(uValid))return null;
  const houses=Array.from({length:7},(_,i)=>houseIndex(a[i],a));
  return houses.every(h=>Number.isInteger(h)&&h>=1&&h<=12)?{houses,points:houses.map(h=>w[h-1])}:null;
}
function classicalAccidentalV(i,a,speeds){
 const speed=speeds?.[i], mean=[3548,47436,3548,3548,1887,299,121][i]/3600;
 const motion=i<2?0:Number.isFinite(speed)?(speed>0?4:speed<0?-5:0):null;
 const pace=Number.isFinite(speed)?(Math.abs(speed)>mean?2:Math.abs(speed)<mean?-2:0):null;
 const d=((a[0]-a[i])%360+360)%360, distance=Math.min(d,360-d);
 const orientation=i===0?0:i===1?(d===0||d===180?0:d>180?2:-2):d===0||d===180?0:((i>=4)===(d<180)?2:-2);
 const solar=i===0?0:distance<=17/60+1e-10?5:distance<=8.5&&Math.floor(a[0]/30)===Math.floor(a[i]/30)?-5:distance<17?-4:5;
 return {motion,pace,orientation,solar,complete:motion!==null&&pace!==null};
}
function classicalContactsW(i,a,stars){
 const dist=(x,y)=>Math.abs(((x-y+540)%360)-180), near=(x,y,t=0)=>Math.abs(dist(x,y)-t)<=1;
 let aspects=0,nodes=0,fixed=0;const details=[];
 for(const j of [3,5,4,6]){if(i===j)continue;const good=j===3||j===5;for(const [angle,points] of (good?[[0,5],[120,4],[60,3]]:[[0,-5],[180,-4],[90,-3]])){if(near(a[i],a[j],angle)){aspects+=points;details.push([j,angle,points]);}}}
 const node=a[10];if(Number.isFinite(node)){if(near(a[i],node))nodes+=4;if(near(a[i],(node+180)%360))nodes-=4;}
 for(const [name,points] of [['Regulus',6],['Spica',5],['Algol',-5]])if(Number.isFinite(stars?.[name])&&near(a[i],stars[name]))fixed+=points;
 return {aspects,nodes,fixed,details,contactsComplete:Number.isFinite(node)&&['Regulus','Spica','Algol'].every(n=>Number.isFinite(stars?.[n]))};
}
function classicalRelationsY(i,a,sect,dignities=r30Dignities){
 if(!Number.isInteger(i)||i<0||i>6||a.length<7||!Array.from(a.slice(0,7)).every(x=>Number.isFinite(x)&&x>=0&&x<360))return {enclosure:null,reception:null,receptionPairs:[],enclosureCandidate:null};
 const others=Array.from({length:7},(_,j)=>j).filter(j=>j!==i).map(j=>({j,d:((a[j]-a[i])%360+360)%360})).sort((x,y)=>x.d-y.d);
 const tied=others.some((x,k)=>x.d===0||(k>0&&x.d===others[k-1].d));
 const enclosureCandidate=tied?null:([others[0].j,others[others.length-1].j].sort().join(',')==='4,6');
 // Longitude neighbours alone do not establish historical besiegement.
 const enclosure=enclosureCandidate===false?0:null;
 const own=dignities(a[i],sect), receptionPairs=[];
 for(const {j} of others){const other=dignities(a[j],sect);
 const domicile=own[0]===j&&other[0]===i, exaltation=own[1]===j&&other[1]===i;
 const mixed=(own[0]===j&&other[1]===i)||(own[1]===j&&other[0]===i);
 if(domicile||exaltation||mixed)receptionPairs.push({j,domicile,exaltation,mixed,points:domicile?5:exaltation?4:null});
 }
 const reception=receptionPairs.some(p=>p.points===5)?5:receptionPairs.some(p=>p.points===4)?4:receptionPairs.length?null:0;
 return {enclosure,reception,receptionPairs,enclosureCandidate};
}
function classicalLordCandidateU(a,sect,speeds,stars){
  const hp=classicalHousePoints(a,[5,3,1,4,3,0,4,0,2,5,4,0,0,0]);
  if(!hp||![0,1].includes(sect))return null;
  const rows=Array.from({length:7},(_,i)=>{
    const x=a[i],k=Math.floor(x/30),d=r30Dignities(x,sect).map(v=>v===null?[]:[v]);
    const positive=d.reduce((s,rs,j)=>s+(rs.includes(i)?[5,4,3,2,1][j]:0),0);
    const opposite=r30Dignities((x+180)%360,sect).map(v=>v===null?[]:[v]);
    const essential=positive-(opposite[0].includes(i)?5:0)-(opposite[1].includes(i)?4:0)-(positive===0?5:0);
    const house=[5,3,1,4,3,-2,4,-2,2,5,4,-5][hp.houses[i]-1];
    const extra=classicalAccidentalV(i,a,speeds), contacts=classicalContactsW(i,a,stars); const relations=classicalRelationsY(i,a,sect); return {i,essential,house,...extra,...contacts,...relations,total:essential+house+(extra.motion??0)+(extra.pace??0)+extra.orientation+extra.solar+contacts.aspects+contacts.nodes+contacts.fixed};
  });
  const max=Math.max(...rows.map(r=>r.total)), candidates=rows.filter(r=>r.total===max).map(r=>r.i);
  const complete=rows.every(r=>r.complete&&r.contactsComplete);
  const ranked=rows.slice().sort((a,b)=>b.total-a.total);
  return {rows,candidates,complete,scoreGap:complete?ranked[0].total-ranked[1].total:null,selected:complete&&candidates.length===1?candidates[0]:-1};
}
function classicalMatrixTotals(rows,edits={},manual=false){
  const totals=Array(7).fill(0);
  let complete=true;
  const values=rows.map(r=>Array.from({length:7},(_,k)=>{
    const base=r.auto?.[k],id=r.id+"_"+k;
    const custom=manual&&Object.hasOwn(edits,id);
    const v=custom?edits[id]:base;
    if(!Number.isInteger(base)||base<0||!Number.isInteger(v)||v<0||v>999)complete=false;
    if(!Number.isInteger(v)||v<0||v>999)return null;
    totals[k]+=v;return v;
  }));
  return {totals,complete,values};
}
function classicalDefaultBonus(){return [12,6,3,9,7,1,10,5,4,11,8,2,7,6];}

export {classicalTriplicity, classicalDignities, classicalWeights, classicalDignityScore, classicalHousePoints, classicalAccidentalV, classicalContactsW, classicalRelationsY, classicalLordCandidateU, classicalMatrixTotals, classicalDefaultBonus};

// Pure mutual reception records; presentation labels belong to the caller.
export function classicalReceptionPairs(positions,sect,mode=0){
 const rows=[];
 const ds=Array.from({length:7},(_,i)=>classicalDignities(positions[i],sect,mode));
 const roles=(i,j)=>Array.from({length:5},(_,k)=>k).filter(k=>ds[i]?.[k].includes(j));
 for(let a=0;a<7;a++)for(let b=a+1;b<7;b++){
  const rolesA=roles(a,b),rolesB=roles(b,a);
  if(rolesA.length&&rolesB.length)rows.push({a,b,rolesA,rolesB});
 }
 return rows;
}
export function classicalWinners(xs){
 const max=Math.max(...xs);
 return max>0?Array.from({length:7},(_,i)=>i).filter(i=>xs[i]===max):[];
}

// Plain data only; time provider and presentation remain outside this module.
export function prepareAlmutenRows({positions,indices,chart,sect,mode,weights,bonus,full,hours}){
 const rows=indices.map(index=>({id:'p'+index,kind:'point',index,auto:classicalDignityScore(positions[index],sect,mode,weights),dignities:classicalDignities(positions[index],sect,mode)}));
 if(full){
  const hp=classicalHousePoints(chart,bonus);
  rows.push({id:'ev',kind:'house',auto:hp?.points??null,houses:hp?.houses??null});
  for(const [id,ruler,w] of [['gun',hours?.lord,12],['saat',hours?.ruler,13]]){
   const ok=Number.isInteger(ruler)&&ruler>=0&&ruler<7;
   rows.push({id,kind:'time',ruler,hour:hours?.hour,weight:bonus[w],auto:ok?Array.from({length:7},(_,q)=>q===ruler?bonus[w]:0):null});
  }
 }
 return rows;
}

// Shared point and house Almuten records, without presentation labels.
export function preparePointAlmuten(positions,index,sect,mode,weights){
 const longitude=positions[index];
 if(index==null||!uValid(longitude))return null;
 const dignities=classicalDignities(longitude,sect,mode);
 const scores=classicalDignityScore(longitude,sect,mode,weights);
 if(!dignities||!scores)return null;
 return {index,longitude,dignities,scores,winners:classicalWinners(scores),max:Math.max(...scores)};
}
