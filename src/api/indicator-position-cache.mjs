export function createIndicatorPositionCache(
 {maxEntries=2048}={}
){
 if(!Number.isInteger(maxEntries)||maxEntries<1)
  throw new RangeError('Invalid cache capacity');

 const values=new Map();

 let context=null;
 let hits=0;
 let misses=0;
 let invalidations=0;

 function setContext(next){
  if(typeof next!=='string'||!next.length)
   throw new TypeError('Invalid calculation context');

  if(context===next)return false;

  values.clear();
  context=next;
  invalidations++;

  return true;
 }

 function get(key,calculate,cacheable=Number.isFinite){
  if(context===null)
   throw new Error('Calculation context required');

  if(typeof key!=='string'||!key.length)
   throw new TypeError('Indicator ID required');

  if(typeof calculate!=='function')
   throw new TypeError('Calculator required');

  if(values.has(key)){
   const value=values.get(key);

   values.delete(key);
   values.set(key,value);

   hits++;
   return value;
  }

  misses++;

  const value=calculate();

  // Missing or failed positions must not be cached.
  if(!cacheable(value))
   return value;

  values.set(key,value);

  if(values.size>maxEntries)
   values.delete(values.keys().next().value);

  return value;
 }

 return Object.freeze({
  setContext,
  get,

  invalidate(){
   values.clear();
   context=null;
   invalidations++;
  },

  stats(){
   return {
    hits,
    misses,
    invalidations,
    size:values.size,
    maxEntries
   };
  }
 });
}
