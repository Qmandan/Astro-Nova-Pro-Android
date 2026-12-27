import {
 normalizeAsteroid
} from './asteroid-registry.mjs';

export function normalizeAsteroidQuery(value){
 return String(value??'')
  .replace(/[ıİ]/g,'i')
  .normalize('NFKD')
  .replace(/\p{M}/gu,'')
  .toLowerCase()
  .replace(/[^\p{L}\p{N}]+/gu,' ')
  .trim();
}

export function createAsteroidSearch(
 catalog=[],
 custom=[]
){
 const records=new Map();

 for(const [source,items] of [
  ['catalog',catalog],
  ['custom',custom]
 ]){
  for(const raw of items){
   const item=normalizeAsteroid(raw);

   if(records.has(item.id))
    continue;

   records.set(item.id,{
    ...item,
    source,
    normalized:normalizeAsteroidQuery(
     item.name
    )
   });
  }
 }

 function search(query='',options={}){
  const q=normalizeAsteroidQuery(query);

  const limit=options.limit??50;

  if(!Number.isInteger(limit)||limit<1)
   throw new RangeError('Invalid limit');

  const words=q.split(' ').filter(Boolean);
  const rows=[];

  for(const item of records.values()){
   const id=String(item.id);
   const name=item.normalized;
   const full=id+' '+name;

   let score=0;

   if(!q)score=1;
   else if(q===id)score=100;
   else if(q===name)score=95;
   else if(q===full)score=90;
   else if(name.startsWith(q))score=80;
   else if(id.startsWith(q))score=75;
   else if(name.includes(q))score=60;
   else if(words.every(w=>full.includes(w)))
    score=50;

   if(score===0)continue;

   rows.push({
    id:item.id,
    name:item.name,
    source:item.source,
    score
   });
  }

  rows.sort(
   (a,b)=>b.score-a.score||a.id-b.id
  );

  return rows.slice(0,limit);
 }

 return {
  search,
  size:records.size,
  get(id){
   const item=records.get(Number(id));

   return item?{
    id:item.id,
    name:item.name,
    source:item.source
   }:null;
  }
 };
}
