function validId(id){
 return Number.isSafeInteger(id)&&id>0;
}

export function asteroidSelectionKey(id){
 if(!validId(id))
  throw Error('Invalid asteroid ID');

 return 'astId_'+id;
}

export function isAsteroidSelected(
 settings,id,index
){
 const key=asteroidSelectionKey(id);

 if(typeof settings[key]==='boolean')
  return settings[key];

 return settings['ast'+index]??index<8;
}

export function setAsteroidSelection(
 settings,id,selected
){
 if(typeof selected!=='boolean')
  throw Error('Invalid selection');

 settings[asteroidSelectionKey(id)]=selected;

 return settings;
}

export function migrateAsteroidSelections(
 settings,orderedIds
){
 if(!Array.isArray(orderedIds)||
    !orderedIds.every(validId)||
    new Set(orderedIds).size!==orderedIds.length)
  throw Error('Invalid asteroid order');

 const next={...settings};

 orderedIds.forEach((id,index)=>{
  const key=asteroidSelectionKey(id);

  if(typeof next[key]!=='boolean'){
   next[key]=Boolean(
    settings['ast'+index]??index<8
   );
  }
 });

 return next;
}

export function selectedAsteroidIds(
 settings,orderedIds
){
 return orderedIds.filter((id,index)=>
  isAsteroidSelected(settings,id,index)
 );
}
