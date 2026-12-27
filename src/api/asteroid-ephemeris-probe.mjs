export function asteroidProbeDates(preferred){
 const candidates=[
  preferred,
  2451545.0,
  2460000.5,
  2415020.5,
  2488069.5
 ];

 return [...new Set(
  candidates.filter(Number.isFinite)
 )];
}

export async function probeAsteroidPosition({
 id,
 preferred,
 calculate
}){
 if(!Number.isSafeInteger(id)||id<1)
  throw Error('Invalid asteroid ID');

 if(typeof calculate!=='function')
  throw Error('Missing calculation provider');

 const attempts=[];

 for(const jd of asteroidProbeDates(preferred)){
  try{
   const vector=await calculate(jd,id);
   const longitude=vector?.[0];

   if(Number.isFinite(longitude)&&
      longitude>=0&&longitude<360){

    return {
     available:true,
     id,
     jd,
     longitude,
     attempts
    };
   }

   attempts.push({
    jd,
    reason:'Position unavailable'
   });

  }catch(error){
   attempts.push({
    jd,
    reason:String(error.message||error)
   });
  }
 }

 return {
  available:false,
  id,
  jd:null,
  longitude:null,
  attempts
 };
}
