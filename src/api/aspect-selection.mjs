import {pairKey} from './aspect-policy.mjs';
const own=(o,k)=>o&&Object.hasOwn(o,k)?o[k]:undefined;
function flag(v,fallback){if(v===undefined)return fallback;if(typeof v!=='boolean')throw new TypeError('Expected boolean selection');return v;}
export function bodySelection(policy,id){
 if(typeof id!=='string'||!id)throw new TypeError('Body ID required');
 const b=own(policy?.bodies,id);const calculate=flag(b?.calculate,flag(policy?.defaultCalculate,true));
 return {calculate,show:calculate&&flag(b?.show,true),analyze:calculate&&flag(b?.analyze,true)};
}
export function aspectAllowed(policy,aspect,a,b){
 if(a===b||!bodySelection(policy,a).analyze||!bodySelection(policy,b).analyze)return false;
 const pair=own(policy?.pairs,pairKey(a,b));
 return flag(own(pair?.enabledAspects,aspect.id),flag(own(policy?.enabledAspects,aspect.id),flag(aspect.enabled,false)));
}
