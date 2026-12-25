// Orb units are integer arcminutes; zero is a valid override.
export function orbMinutes(degrees,minutes=0){if(!Number.isInteger(degrees)||degrees<0||!Number.isInteger(minutes)||minutes<0||minutes>59||degrees*60+minutes>10800)throw new RangeError('Invalid orb');return degrees*60+minutes;}
export function pairKey(a,b){if(typeof a!=='string'||typeof b!=='string'||!a||!b)throw new TypeError('Body IDs required');return JSON.stringify([a,b].sort());}
const own=(o,k)=>o&&Object.hasOwn(o,k)?o[k]:undefined;
function valid(v){if(!Number.isInteger(v)||v<0||v>10800)throw new RangeError('Invalid orb minutes');return v;}
export function resolveOrb(policy,aspect,a,b){
 const pair=own(policy.pairs,pairKey(a,b)),x=own(policy.bodies,a),y=own(policy.bodies,b);
 const both=(u,v)=>{const vals=[u,v].filter(z=>z!==undefined).map(valid);return vals.length?Math.min(...vals):undefined;};
 const levels=[['pair-aspect',own(pair?.aspects,aspect.id)],['pair',pair?.orbMinutes],['body-aspect',both(own(x?.aspects,aspect.id),own(y?.aspects,aspect.id))],['body',both(x?.orbMinutes,y?.orbMinutes)],['aspect',own(policy.aspects,aspect.id)],['catalog',aspect.orbMinutes],['profile',policy.defaultOrbMinutes]];
 for(const [source,value] of levels)if(value!==undefined)return {minutes:valid(value),source};
 throw new RangeError('No orb defined');
}
