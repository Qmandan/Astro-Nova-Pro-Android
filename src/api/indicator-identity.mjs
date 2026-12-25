// Shared indicator identity.
// Preserve existing minor:<raw name> storage keys.

export function minorIndicatorKey(raw){
 if(typeof raw!=='string'||!raw.trim())
  return null;

 return 'minor:'+raw;
}

export function minorIndicatorIndex(key,names){
 if(typeof key!=='string'||
    !key.startsWith('minor:')||
    !Array.isArray(names))
  return -1;

 return names.indexOf(key.slice(6));
}

export function minorIndicatorAt(index,names){
 if(!Number.isInteger(index)||
    index<0||
    !Array.isArray(names))
  return null;

 return minorIndicatorKey(names[index]);
}

export function minorDisplayName(raw,id){
 if(typeof raw!=='string')
  return '';

 const suffix=' ('+id+')';

 return raw.endsWith(suffix)
  ?raw.slice(0,-suffix.length)
  :raw;
}
