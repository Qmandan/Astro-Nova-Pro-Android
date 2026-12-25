import {createStudyRuntime} from '../src/api/study-runtime.mjs';
const runtime=await createStudyRuntime();
const base={J:2451545,engine:0,node:'Gerçek',z:'Tropikal',h:'Placidus',lat:51.48,lon:0};
const sensitivity=runtime.execute({module:63,input:{...base,body:1,birthTimeStatus:'Biliniyor',widthMinutes:15,stepMinutes:5}});
if(!sensitivity.success)throw Error(JSON.stringify(sensitivity.errors));
console.table(sensitivity.data.map(({offset,asc,mc,house})=>({offset,asc,mc,house})));
const scan=runtime.steps({module:69,input:{...base,widthMinutes:10,stepSeconds:60,orb:4,method:5,
  events:[{j:2452000,w:1},{j:2453000,w:2,category:'career'},{j:2454000,w:1,category:'personal'}]}});
let step=scan.next();
while(!step.done){
  console.log(step.value+'%');
  step=scan.next();
}
const result=step.value;
if(!result.success)throw Error(JSON.stringify(result.errors));
console.log('Aday sapmaları (saniye)',result.data.ranking);
console.log('Aday kaydırma kontrolü',result.data.chance);
