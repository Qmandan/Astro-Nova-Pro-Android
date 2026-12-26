// Orb units are integer arcminutes; zero is a valid override.
export function orbMinutes(degrees,minutes=0){if(!Number.isInteger(degrees)||degrees<0||!Number.isInteger(minutes)||minutes<0||minutes>59||degrees*60+minutes>10800)throw new RangeError('Invalid orb');return degrees*60+minutes;}
export function pairKey(a,b){if(typeof a!=='string'||typeof b!=='string'||!a||!b)throw new TypeError('Body IDs required');return JSON.stringify([a,b].sort());}
const own=(o,k)=>o&&Object.hasOwn(o,k)?o[k]:undefined;
function valid(v){if(!Number.isInteger(v)||v<0||v>10800)throw new RangeError('Invalid orb minutes');return v;}
// Solar Fire 9 User Guide p. 413. Opt-in, single-chart longitude only.
// No direction can be inferred at exactness, a turn, or a branch tie.
function phaseRule(policy,aspect,left,right){
 const rule=policy.phaseOrbs?.[aspect.id];
 if(!rule||aspect.coordinate!=='longitude'||!left||!right||
    (left.chartId!=null&&right.chartId!=null&&left.chartId!==right.chartId))return;
 const id=p=>p.bodyId??p.key??p.id;
 const speed=p=>['ax29','ax30','vertex','east','aries'].includes(id(p))?0:p.speed;
 const x=left.longitude??left.x,y=right.longitude??right.x;
 const u=speed(left),v=speed(right);
 if(![x,y,u,v].every(Number.isFinite)||Math.abs(u-v)<=1e-7)return;
 const wrap=d=>((d+180)%360+360)%360-180;
 const g=wrap(x-y-aspect.angle),h=wrap(x-y+aspect.angle);
 if(aspect.angle!==0&&aspect.angle!==180&&Math.abs(Math.abs(g)-Math.abs(h))<1e-8)return;
 const gap=Math.abs(g)<=Math.abs(h)?g:h;
 if(Math.abs(gap)<=1e-6||Math.abs(gap)>180-1e-8)return;
 const lum=[left,right].some(p=>['base:0','base:1'].includes(id(p)));
 const key=(lum?'luminary':'other')+(gap*(u-v)<0?'Applying':'Separating');
 return own(rule,key);
}
export function resolveOrb(policy,aspect,a,b,left,right){
 const pair=own(policy.pairs,pairKey(a,b)),x=own(policy.bodies,a),y=own(policy.bodies,b);
 const both=(u,v)=>{const vals=[u,v].filter(z=>z!==undefined).map(valid);return vals.length?Math.min(...vals):undefined;};
 const levels=[['pair-aspect',own(pair?.aspects,aspect.id)],['pair',pair?.orbMinutes],['body-aspect',both(own(x?.aspects,aspect.id),own(y?.aspects,aspect.id))],['body',both(x?.orbMinutes,y?.orbMinutes)],['phase',phaseRule(policy,aspect,left,right)],['aspect',own(policy.aspects,aspect.id)],['profile',policy.defaultOrbMinutes],['catalog',aspect.orbMinutes]];
 for(const [source,value] of levels)if(value!==undefined)return {minutes:valid(value),source};
 throw new RangeError('No orb defined');
}


// Reset orb overrides without changing calculation,
// visibility, analysis or aspect-selection preferences.
export function resetOrbOverrides(policy={}){
 const next=JSON.parse(JSON.stringify(policy));

 delete next.phaseOrbs;
 delete next.defaultOrbMinutes;
 delete next.aspects;

 for(const section of ['bodies','pairs']){
  if(!next[section])continue;

  for(const [id,entry] of Object.entries(next[section])){
   delete entry.orbMinutes;
   delete entry.aspects;

   if(!Object.keys(entry).length)
    delete next[section][id];
  }

  if(!Object.keys(next[section]).length)
   delete next[section];
 }

 return next;
}
