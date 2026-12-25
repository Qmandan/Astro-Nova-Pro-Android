var royal = ["Fomalhaut", "Regulus", "Aldebaran", "Antares"];
var behen = "Algol|Alcyone|Aldebaran|Capella|Sirius|Procyon|Regulus|Alkaid|Algorab|Spica|Arcturus|Alphecca|Antares|Vega|Deneb Algedi".split(
  "|"
);
function starCatalogNames(stars_default){return [
  ...new Set(
    stars_default.split("\n").filter((x) => /^[A-Za-z][^,]*,/.test(x)).map((x) => x.split(",")[0].trim())
  )
].sort();}

var themes2 = "Yoğunluk ve özdenetim|Duyarlılık ve kolektif hafıza|Dürüstlük ve kararlılık|Merak ve öğrenme|Görünürlük ve bağlılık|Hızlı fırsatlar|Liderlik ve ölçülülük|Sorumluluk ve kapanış|Strateji ve dikkat|Yetenek ve üretkenlik|Bağımsız bir yol|Yaratıcılık ve itibar|Cesaret ve dönüşüm|Sanat ve ifade|Sınırlar ve adalet".split(
  "|"
);

function starStudyList(id,starNames,search='',extraIndex=0){
 const extra=starNames.filter(n=>!behen.includes(n)),q=search.toLowerCase();
 const list=id===1?royal.slice():id===2?[...behen,...(extraIndex&&extra[extraIndex-1]?[extra[extraIndex-1]]:[])]:starNames.filter(n=>n.toLowerCase().includes(q)).slice(0,20);
 return {extra,list};
}
function starStudyData({id,starNames,search='',extraIndex=0,now,J,blocked,method,positions,ten,orb,readStar,readPlanet,home}){
 const {extra,list}=starStudyList(id,starNames,search,extraIndex);
 const vals=list.map(name=>{const zodiac=readStar(name,now,false),physical=readStar(name,now,true);return zodiac&&physical?{zodiac,physical}:null;});
 const planets=method&&!blocked?ten.map(i=>{try{return readPlanet(J,i);}catch{return null;}}):[];
 const rows=list.map((name,k)=>{const v=vals[k];const dists=ten.map(i=>({i,d:!v||blocked?null:method?r33Separation(v.physical.eq,planets[i]):Number.isFinite(positions[i])?Math.abs(r33Signed(v.zodiac.longitude-positions[i])):null})).filter(z=>Number.isFinite(z.d)).sort((a,b)=>a.d-b.d);return {name,v,dists,best:dists[0],contacts:dists.filter(z=>z.d<=orb),house:v&&!blocked?home(v.zodiac.longitude,positions):null,theme:themes2[behen.indexOf(name)]||(name==='Fomalhaut'?'İdealler ve yaratıcılık':'—')};});
 return {extra,list,vals,rows,missing:vals.filter(x=>!x).length};
}
