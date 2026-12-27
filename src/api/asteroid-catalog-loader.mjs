import {
 searchAsteroidCatalog
} from './asteroid-catalog.mjs';

import {
 createAsteroidSearch
} from './asteroid-search.mjs';

export function createAsteroidCatalogLoader({
 url=new URL(
  '../app/data/asteroid-catalog.json',
  import.meta.url
 ),
 fetcher=globalThis.fetch
}={}){
 let pending=null;

 function load(){
  if(pending)return pending;

  pending=Promise.resolve().then(async()=>{
   const response=await fetcher(url);

   if(!response.ok)
    throw Error(
     'Asteroid catalog HTTP '+response.status
    );

   const data=await response.json();
   const search=searchAsteroidCatalog(data);

   return {data,search};

  }).catch(error=>{
   pending=null;
   throw error;
  });

  return pending;
 }

 return {
  async search(query,options){
   const {search}=await load();
   return search.search(query,options);
  },

  async get(id){
   const {search}=await load();
   return search.get(id);
  },

  async status(){
   try{
    const {data,search}=await load();

    return {
     available:true,
     count:search.size,
     metadata:{...data.metadata}
    };

   }catch(error){
    return {
     available:false,
     count:0,
     error:String(error.message??error)
    };
   }
  },

  async withCustom(custom=[]){
   const {data}=await load();
   return searchAsteroidCatalog(data,custom);
  },

  async withFallback(builtIn=[],custom=[]){
   try{
    const {data}=await load();

    return {
     available:true,
     search:searchAsteroidCatalog(
      data,[...builtIn,...custom]
     )
    };

   }catch(error){
    return {
     available:false,
     error:String(error.message??error),
     search:createAsteroidSearch(
      builtIn,custom
     )
    };
   }
  },

  clear(){
   pending=null;
  }
 };
}
