// Consumes contact rows. No ephemeris, storage, DOM or orb calculations.
import {catalog,evidence,midpoint} from './uranian-evidence.mjs';
import {uranianMidpointId,uranianSymbolismId} from './uranian-symbolism-identity.mjs';
const dial={author:'Martha Lang-Wescott',reference:'Introduction to the 90 Degree Dial',source:'https://marthalangwescott.com/introduction-to-the-90-degree-dial/'};
const movement={author:'Bruce Scofield',reference:'An Outline of the Uranian System · Solar Arc Directions',source:'https://library.keplercollege.org/wp-content/uploads/2022/01/111-Week-9-Scofield_OutlineUranianSystem.pdf#page=2'};
const progress={author:'Astrodienst',reference:'AstroWiki · Secondary Progression',source:'https://www.astro.com/astrowiki/en/Secondary_Progression'};
const methods=new Map([['pair',dial],['transit',movement],['directed',movement],['progressed',progress]]);
const names=new Map(catalog().map(v=>[v.id,v.name]));
function member(id){
 const record=evidence(id)[0];
 return record?{id,name:names.get(id),record}:null;
}
const theme=m=>m.name+' ('+m.record.text.replace(/\.$/,'')+')';
export function contextReading(scope,focus,components){
 if(!methods.has(scope)||!Array.isArray(components)||components.length!==(scope==='pair'?1:2)||
   components[0]===components[1]||scope==='pair'&&focus===components[0])return null;
 const members=[focus,...components].map(member);
 if(members.some(m=>!m))return null;
 const [f,a,b]=members,mid=b?midpoint(a.id,b.id):null;
 const subject=mid?a.name+'/'+b.name+' ('+mid.text+')':b?theme(a)+' / '+theme(b):theme(a);
 const text=b?'Natal orta nokta teması '+subject+'. Bu temayı hareketli '+theme(f)+' ile birlikte değerlendirin.':
  theme(f)+' ile '+subject+' hangi koşullarda birbirini destekliyor, hangi koşullarda ayrışıyor?';
 return {scope,exact:false,text,refs:[...members.map(m=>m.record),...(mid?[mid]:[]),...new Set([dial,methods.get(scope)])].map(r=>({...r}))};
}
export function armThemes(rows){
 return rows.map(arm=>({id:arm.id,items:arm.contacts.map(p=>({label:p.n,record:member(p.symbolismId)?.record??null}))}));
}
// Existing provider prefixes asteroid labels with the MPC number. Never infer IDs from free text.
export function tagExtras(points){
 return points.flatMap(({n,x})=>{
  const m=/^Asteroid (\d+) · /.exec(n);
  const i=['Cupido','Hades','Zeus','Kronos','Apollon','Admetos','Vulkanus','Poseidon'].findIndex(v=>n==='Uranyen · '+v);
  const id=m?uranianSymbolismId('asteroid',Number(m[1])):uranianSymbolismId('hypothetical',i);
  return id?[{n:id,x}]:[];
 });
}
export function timedContacts(hits,layers,d,orb,match){
 const result=[];
 for(const row of hits){
  let pair;
  if(!row.symbolismId?.startsWith('midpoint:'))continue;
  try{pair=JSON.parse(row.symbolismId.slice(9));}catch{continue;}
  if(!Array.isArray(pair)||pair.length!==2||uranianMidpointId(...pair)!==row.symbolismId)continue;
  for(const scope of ['transit','directed','progressed']){
   for(const {n,gap} of match(row.mid,layers[scope],d,orb)){
    result.push({scope,focus:n,pair,mid:row.mid,gap});
   }
  }
 }
 return result.sort((a,b)=>Math.abs(a.gap)-Math.abs(b.gap));
}
