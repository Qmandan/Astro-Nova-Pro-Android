export function resolveContextIndicator(key,ctx){
 const norm=x=>((x%360)+360)%360;
 const valid=Number.isFinite;
 const read=i=>{
  const x=ctx.positions?.[i];
  return valid(x)?x:null;
 };
 const output=x=>valid(x)?norm(x):null;

 if(typeof key!=='string')return null;

 if(key==='aries')return 0;

 if(key==='south'){
  const x=read(10);
  return x===null?null:norm(x+180);
 }

 let m=/^mirror([01])-(\d+)$/.exec(key);
 if(m){
  const i=Number(m[2]);
  if(i>10)return null;
  const x=read(i);
  return x===null?null:
   norm((m[1]==='1'?0:180)-x);
 }

 m=/^(ax|opp)(29|30)$/.exec(key);
 if(m){
  const x=read(Number(m[2]));
  return x===null?null:
   norm(x+(m[1]==='opp'?180:0));
 }

 m=/^cusp(\d+)$/.exec(key);
 if(m){
  const i=Number(m[1]);
  return i<12?output(read(17+i)):null;
 }

 if(key.startsWith('minor:')){
  return output(ctx.minor?.(key));
 }

 m=/^hyp([0-7])$/.exec(key);
 if(m)return output(ctx.hypothetical?.(Number(m[1])));

 return null;
}
