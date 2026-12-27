const BASE=Object.freeze({
 0:'sun',
 1:'moon',
 2:'mercury',
 3:'venus',
 4:'mars',
 5:'jupiter',
 6:'saturn',
 7:'uranus',
 8:'neptune',
 9:'pluto',
 10:'north-node',
 29:'asc',
 30:'mc'
});

const HYP=Object.freeze([
 'cupido',
 'hades',
 'zeus',
 'kronos',
 'apollon',
 'admetos',
 'vulkanus',
 'poseidon'
]);

const SENSITIVE=Object.freeze({
 vertex:'point:vertex',
 antiV:'point:anti-vertex',
 south:'planet:south-node',
 east:'point:east',
 opp29:'point:descendant',
 opp30:'point:imum-coeli',
 mean:'point:mean-node',
 true:'point:true-node',
 apogee:'point:mean-apogee',
 osc:'point:osculating-apogee'
});

export function uranianSymbolismId(
 category,value
){
 if(category==='derived')return uranianDerivedId(value);
 if(category==='base'){
  if(!Number.isInteger(value))
   return null;

  return Object.hasOwn(BASE,value)
   ?'planet:'+BASE[value]
   :null;
 }

 if(category==='hypothetical'){
  if(!Number.isInteger(value))
   return null;

  return HYP[value]
   ?'planet:'+HYP[value]
   :null;
 }

 if(category==='asteroid'){
  if(!Number.isSafeInteger(value)||
     value<1)
   return null;

  return 'asteroid:'+value;
 }

 if(category==='aries')
  return 'planet:aries';

 if(category==='sensitive')
  return Object.hasOwn(SENSITIVE,value)
   ?SENSITIVE[value]
   :null;

 return null;
}

// Version-independent semantic IDs; no longitude, label, language or UI state.
const LOTS=Object.freeze(['fortune','spirit','eros','marriage-venus-saturn','courage','victory','nemesis','necessity']);
const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
export const isFormulaIdentity=value=>typeof value==='string'&&UUID.test(value);

export function uranianLotId(index,formulaId){
 if(!Number.isSafeInteger(index)||index<0)return null;
 if(index<LOTS.length)return 'lot:'+LOTS[index];
 return isFormulaIdentity(formulaId)?'formula:'+formulaId:null;
}

const validId=id=>typeof id==='string'&&id.length>0&&id.trim()===id;
const pair=(a,b)=>[a,b].sort();
const encode=(type,parts)=>type+':'+JSON.stringify(parts);

export function uranianMidpointId(a,b){
 return validId(a)&&validId(b)&&a!==b?encode('midpoint',pair(a,b)):null;
}

export function uranianDerivedId(key){
 if(typeof key!=='string')return null;
 let m=/^mirror([01])-(0|[1-9]|10)$/.exec(key);
 if(m)return encode(m[1]==='0'?'antiscia':'contra-antiscia',[uranianSymbolismId('base',Number(m[2]))]);
 m=/^cusp(0|[1-9]|10|11)$/.exec(key);
 if(m)return 'house-cusp:'+(Number(m[1])+1);
 m=/^mid(0|[1-9]|10|29|30)-(0|[1-9]|10|29|30)$/.exec(key);
 if(key==='midACMC')return uranianMidpointId(uranianSymbolismId('base',29),uranianSymbolismId('base',30));
 return m?uranianMidpointId(uranianSymbolismId('base',Number(m[1])),uranianSymbolismId('base',Number(m[2]))):null;
}

// Picture IDs retain operand roles; commutative pairs and equivalent
// midpoint-family modes share semantic IDs, not dial-dependent result IDs.
export function uranianPictureId(kind,focus,components){
 if(!validId(focus)||!Array.isArray(components)||!components.every(validId))return null;
 const [a,b,c]=components;
 if(new Set([focus,...components]).size!==components.length+1)return null;
 if(kind===0&&components.length===3)return encode('picture:sum-difference',[...pair(a,b),c,focus]);
 if(kind===1&&components.length===2)return encode('picture:double-difference',[a,b,focus]);
 if(kind===2&&components.length===3){
  const sides=[pair(a,b),pair(focus,c)].sort((x,y)=>JSON.stringify(x)<JSON.stringify(y)?-1:JSON.stringify(x)>JSON.stringify(y)?1:0);
  return encode('picture:midpoint-equality',sides);
 }
 if([3,4].includes(kind)&&components.length===2)return encode('picture:midpoint-family',[...pair(a,b),focus]);
 if(kind===5&&components.length===2)return encode('picture:alternate-sum',[...pair(a,b),focus]);
 return null;
}
