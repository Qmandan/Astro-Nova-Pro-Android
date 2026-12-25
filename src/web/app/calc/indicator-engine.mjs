import {diff, mod2} from './angular-format.mjs';

function shortArcMidpoint(a,b){
 if(!Number.isFinite(a)||!Number.isFinite(b))return null;
 const d=diff(b,a);
 return Math.abs(Math.abs(d)-180)<=1e-10?null:mod2(a+d/2);
}

export {shortArcMidpoint};
