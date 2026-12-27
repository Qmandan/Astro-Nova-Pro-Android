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
