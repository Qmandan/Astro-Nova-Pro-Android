import {createStudyRuntime} from '../src/api/study-runtime.mjs';
const runtime=await createStudyRuntime();
const input={
  J:2451545, engine:0, node:'Gerçek', h:'Placidus', z:'Tropikal',
  lat:51+29/60, lon:0, birthTimeStatus:'Biliniyor'
};
for(const module of [8,9]){
  const response=runtime.execute({module,input});
  if(!response.success)throw Error(JSON.stringify(response.errors));
  console.log(JSON.stringify(response));
}
