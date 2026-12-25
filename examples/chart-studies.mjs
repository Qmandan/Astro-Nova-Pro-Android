import {createStudyRuntime} from '../src/api/study-runtime.mjs';
const runtime=await createStudyRuntime();
const base={J:2451545,T:2451900,engine:0,node:'Gerçek',z:'Tropikal',h:'Placidus',lat:51.48,lon:0,birthTimeStatus:'Biliniyor'};
const solar={year:2001,birthDate:'01.01.2000'};
for(const [module,params] of [[21,solar],[23,{}],[24,{}],[25,{age:30.5,minorMonth:true}],
  [37,solar],[61,{step:2,frame:1,orb:3}],[66,{...solar,panes:[5,4,6,5]}]]){
  const result=runtime.execute({module,input:{...base,...params}});
  if(!result.success)throw Error(JSON.stringify(result.errors));
  console.log(JSON.stringify(result));
}
