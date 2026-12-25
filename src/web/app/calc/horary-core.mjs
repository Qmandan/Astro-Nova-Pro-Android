import {r29Valid} from './audit.mjs';

var rulers = [4, 3, 2, 1, 0, 2, 3, 4, 5, 6, 6, 5];
const R30_IDS=[0,1,2,3,4,5,6],R30_EPS=1/86400;
const R30_DIGNITY=["Yönetim","Yücelim","Üçlü","Terim","Yüz"];
const R30_TERMS=[
 [[5,6],[3,14],[2,21],[4,26],[6,30]],[[3,8],[2,15],[5,22],[6,26],[4,30]],
 [[2,7],[5,14],[3,21],[6,25],[4,30]],[[4,6],[5,13],[2,20],[3,27],[6,30]],
 [[6,6],[2,13],[3,19],[5,25],[4,30]],[[2,7],[3,13],[5,18],[6,24],[4,30]],
 [[6,6],[3,11],[5,19],[2,24],[4,30]],[[4,6],[5,14],[3,21],[2,27],[6,30]],
 [[5,8],[3,14],[2,19],[6,25],[4,30]],[[3,6],[2,12],[5,19],[4,25],[6,30]],
 [[6,6],[2,12],[3,20],[5,25],[4,30]],[[3,8],[5,14],[2,20],[4,26],[6,30]]
];
function r30Dignities(x,sect){
  if(!r29Valid(x)||![0,1,null].includes(sect))throw Error("Resepsiyon konumu / sekt bilgisi geçersiz.");
  const k=Math.floor(x/30),ex=[0,1,-1,5,-1,2,6,-1,-1,4,-1,3][k];
  const tri=[[5,1,2,4],[0,3,6,4]];
  return [rulers[k],ex<0?null:ex,sect===null?(k%4===3?4:null):tri[sect][k%4],R30_TERMS[k].find(v=>x-k*30<v[1])[0],[4,0,3,2,1,6,5][Math.floor(x/10)%7]];
}
function r30Reception(receiver,visitor,sect){
  return r30Dignities(visitor,sect).flatMap((id,k)=>id===receiver?[R30_DIGNITY[k]]:[]);
}

export {rulers, R30_IDS, R30_EPS, R30_DIGNITY, R30_TERMS, r30Dignities, r30Reception};
