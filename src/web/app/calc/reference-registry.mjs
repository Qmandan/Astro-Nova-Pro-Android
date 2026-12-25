import {profileEntries, sourceEntries} from '../data/tables.mjs';

const profileVersion="ANP-KAYNAK-1.0";
function deepFreezeReference(x){
 if(x&&typeof x==="object"&&!Object.isFrozen(x)){Object.freeze(x);Object.values(x).forEach(deepFreezeReference)}
 return x;
}
const sourceRegistry=deepFreezeReference(sourceEntries.map(([id,author,title,edition,evidence,locator,url])=>({id,author,title,edition,evidence,locator,url})));
const referenceProfiles=deepFreezeReference(profileEntries.map(([id,pages,title,primary,support,status,rule])=>({id,pages,title,primary,support,status,rule})));
function referenceProfile(page){return referenceProfiles.find(v=>v.pages.includes(page))??null;}
function referenceSource(id){return sourceRegistry.find(v=>v.id===id)??null;}

export {profileVersion, deepFreezeReference, sourceRegistry, referenceProfiles, referenceProfile, referenceSource};
