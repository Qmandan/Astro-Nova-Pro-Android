import {readFile} from 'node:fs/promises';
import {createStudyRuntime} from '../src/api/study-runtime.mjs';
const file=process.argv[2];
const bytes=file?await readFile(file):null;
const api=await createStudyRuntime(bytes?{kernelBuffer:bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength)}:{});
const base={J:2451545,lat:51.48,lon:0,engine:0,node:'Gerçek',birthTimeStatus:'Biliniyor'};
const run=(module,input)=>{
  const response=api.execute({module,input});
  if(!response.success)throw Error(response.errors[0].message);
  console.log(JSON.stringify(response));
};
run(40,{...base,T:2451550,z:'Tropikal',h:'Placidus',orb:3,selected:[0,1,6],minorIds:[433]});
run(71,{...base,method:0,target:2,aspects:1,limit:90});
run(68,{cases:[{name:'Örnek',p:{date:'01.01.2000',time:'12:00',zone:'+00:00',lat:51.48,lon:0,place:'Greenwich',h:'Placidus',z:'Tropikal',node:'Gerçek',engine:'Swiss Eph.',birthTimeStatus:'Biliniyor'}}],findPlanet:0});
if(bytes)run(70,{J:base.J,tolerance:0.1});
