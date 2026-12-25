import {jd} from './calendar-core.mjs';
import {r34Mod, r34Part, r34Sign, r34Valid, r34Varga} from './audit.mjs';
import {names, signNames} from './symbol-catalog.mjs';

const R35_AV_IDS=[0,1,4,2,5,3,6,29];
const R35_AV_TOTAL=[48,49,39,54,56,52,39,49];
const R35_AV_RULES=[
 [[1,2,4,7,8,9,10,11],[3,6,10,11],[1,2,4,7,8,9,10,11],[3,5,6,9,10,11,12],[5,6,9,11],[6,7,12],[1,2,4,7,8,9,10,11],[3,4,6,10,11,12]],
 [[3,6,7,8,10,11],[1,3,6,7,9,10,11],[2,3,5,6,10,11],[1,3,4,5,7,8,10,11],[1,2,4,7,8,10,11],[3,4,5,7,9,10,11],[3,5,6,11],[3,6,10,11]],
 [[3,5,6,10,11],[3,6,11],[1,2,4,7,8,10,11],[3,5,6,11],[6,10,11,12],[6,8,11,12],[1,4,7,8,9,10,11],[1,3,6,10,11]],
 [[5,6,9,11,12],[2,4,6,8,10,11],[1,2,4,7,8,9,10,11],[1,3,5,6,9,10,11,12],[6,8,11,12],[1,2,3,4,5,8,9,11],[1,2,4,7,8,9,10,11],[1,2,4,6,8,10,11]],
 [[1,2,3,4,7,8,9,10,11],[2,5,7,9,11],[1,2,4,7,8,10,11],[1,2,4,5,6,9,10,11],[1,2,3,4,7,8,10,11],[2,5,6,9,10,11],[3,5,6,12],[1,2,4,5,6,7,9,10,11]],
 [[8,11,12],[1,2,3,4,5,8,9,11,12],[3,4,6,9,11,12],[3,5,6,9,11],[5,8,9,10,11],[1,2,3,4,5,8,9,10,11],[3,4,5,8,9,10,11],[1,2,3,4,5,8,9,11]],
 [[1,2,4,7,8,10,11],[3,6,11],[3,5,6,10,11,12],[6,8,9,10,11,12],[5,6,11,12],[6,11,12],[3,5,6,11],[1,3,4,6,10,11]],
 [[3,4,6,10,11,12],[3,6,10,11,12],[1,3,6,10,11],[1,2,4,6,8,10,11],[1,2,4,5,6,7,9,10,11],[1,2,3,4,5,8,9],[1,3,4,6,10,11],[3,6,10,11]]
];
const R35_RASI_MULT=[7,10,8,4,10,6,7,8,9,5,11,12],R35_GRAHA_MULT=[5,5,8,5,10,7,5];
const R35_PAIRS=[[0,7],[1,6],[2,5],[8,11],[9,10]];
const r35Sum=x=>x.reduce((a,b)=>a+b,0);
function r35AVRow(v){return Array.isArray(v)&&v.length===12&&v.every(x=>Number.isInteger(x)&&x>=0&&x<=8);}
function r35Trikona(row){
 if(!r35AVRow(row))return null;
 const v=row.slice();
 for(let i=0;i<4;i++){const ids=[i,i+4,i+8],m=Math.min(...ids.map(j=>v[j]));for(const j of ids)v[j]-=m;}
 return v;
}
function r35CoOwned(row,occupied){
 if(!r35AVRow(row)||!Array.isArray(occupied)||occupied.length!==12||!occupied.every(x=>typeof x==='boolean'))return null;
 const v=row.slice();
 for(const [a,b] of R35_PAIRS){
  if(!v[a]||!v[b]||occupied[a]&&occupied[b])continue;
  if(!occupied[a]&&!occupied[b])v[a]=v[b]=v[a]===v[b]?0:Math.min(v[a],v[b]);
  else{const x=occupied[a]?a:b,y=occupied[a]?b:a;v[y]=v[y]<=v[x]?0:v[x];}
 }
 return v;
}
function r35Pinda(row,signs){
 if(!r35AVRow(row)||!Array.isArray(signs)||signs.length!==7||!signs.every(x=>Number.isInteger(x)&&x>=0&&x<12))return null;
 const rasi=r35Sum(row.map((x,i)=>x*R35_RASI_MULT[i])),graha=r35Sum(signs.map((x,i)=>row[x]*R35_GRAHA_MULT[i]));
 return {rasi,graha,total:rasi+graha};
}
function r35Ashtakavarga(longitudes,occupancy=0){
 if(!Array.isArray(longitudes)||longitudes.length!==8||!longitudes.every(r34Valid)||![0,1].includes(occupancy))return null;
 const signs=longitudes.map(r34Sign),occupied=Array.from({length:12},(_,i)=>signs.slice(0,occupancy?8:7).includes(i));
 const pav=R35_AV_RULES.map(refs=>refs.map((offsets,i)=>Array.from({length:12},(_,j)=>+offsets.includes(r34Mod(j-signs[i],12)+1))));
 const bav=pav.map(refs=>Array.from({length:12},(_,j)=>r35Sum(refs.map(r=>r[j]))));
 const totals=bav.map(r35Sum);
 if(totals.some((x,i)=>x!==R35_AV_TOTAL[i]))return null;
 const sav=Array.from({length:12},(_,j)=>r35Sum(bav.slice(0,7).map(row=>row[j])));
 if(r35Sum(sav)!==337)return null;
 const trikona=bav.map(r35Trikona),reduced=trikona.map(row=>r35CoOwned(row,occupied)),pindas=reduced.map(row=>r35Pinda(row,signs.slice(0,7)));
 return {signs,occupied,occupancy,pav,bav,totals,sav,trikona,reduced,pindas};
}
function r35GrahaDrishti(i,sign){
 if(!Number.isInteger(sign)||sign<0||sign>11||!Number.isInteger(i)||i<0||i>6)return null;
 return [6,...({4:[3,7],5:[4,8],6:[2,9]}[i]||[])].map(a=>(sign+a)%12).sort((a,b)=>a-b);
}
function r35RashiDrishti(sign){
 if(!Number.isInteger(sign)||sign<0||sign>11)return null;
 return Array.from({length:12},(_,i)=>i).filter(j=>j!==sign&&(sign%3===2?j%3===2:j%3===1-sign%3&&![1,11].includes(r34Mod(j-sign,12))));
}
const R35_EXALT=[10,33,298,165,95,357,200];
const R35_NATURAL_RANK=[7,6,2,3,4,5,1];
function r35VirupaArc(a,b){
 if(!r34Valid(a)||!r34Valid(b))return null;
 const d=Math.abs(a-b);return Math.min(d,360-d)/3;
}
function r35StrengthParts(longitudes,asc,mc){
 if(!Array.isArray(longitudes)||longitudes.length!==7||!longitudes.every(r34Valid))return null;
 const axes=r34Valid(asc)&&r34Valid(mc)?[r34Mod(mc+180),mc,r34Mod(mc+180),r34Mod(asc+180),r34Mod(asc+180),mc,asc]:null;
 return longitudes.map((x,i)=>({uchcha:r35VirupaArc(x,r34Mod(R35_EXALT[i]+180)),naisargika:60*R35_NATURAL_RANK[i]/7,dig:axes?r35VirupaArc(x,axes[i]):null,powerless:axes?.[i]??null}));
}
const R36_D=[1,2,3,7,9,12,30],R36_IDS=R35_AV_IDS.slice(0,7);
const R36_LORD=[2,5,3,1,0,3,5,2,4,6,6,4],R36_MOOL=[4,1,0,5,8,6,10];
const R36_NAT=[
 [null,1,1,0,1,-1,-1],
 [1,null,0,1,0,0,0],
 [1,1,null,-1,1,0,0],
 [1,-1,0,null,0,1,0],
 [1,1,1,-1,null,-1,0],
 [-1,-1,0,1,0,null,1],
 [-1,-1,-1,1,0,1,null]
];
const R36_VALUES=[1.875,3.75,7.5,15,22.5],R36_REL=['Büyük düşman','Düşman','Nötr','Dost','Büyük dost'];
const r36Mod=(x,n=360)=>{const r=x%n;return r<0?r+n:r===0?0:r;};
const r36Valid=v=>Array.isArray(v)&&v.length===7&&v.every(r34Valid);
const r36Signed=x=>r36Mod(x+180)-180;
const r36Array=f=>Array.from({length:7},(_,i)=>f(i));
const r36Sum=x=>x.every(Number.isFinite)?x.reduce((a,b)=>a+b,0):null;
const R38_IDS=Object.freeze([0,1,2,3,4,5,6]);
const R38_LORD=Object.freeze([4,3,2,1,0,2,3,4,5,6,6,5]);
const R38_EX=Object.freeze([0,1,5,11,9,3,6]);
const R38_COMB_D=Object.freeze([null,12,14,10,17,11,16]);
const R38_COMB_R=Object.freeze([null,12,12,8,8,11,16]);
const R38_KENDRA=Object.freeze([0,3,6,9]);
const R38_KAR8=Object.freeze(['AK','AmK','BK','MK','PiK','PK','GK','DK']);
const R38_KAR7=Object.freeze(['AK','AmK','BK','MK/PK','PiK','GK','DK']);
const R38_KARNAME={AK:'Atma · benlik',AmK:'Amatya · danışman',BK:'Bhratri · kardeş',MK:'Matri · anne',PiK:'Pitri · baba',PK:'Putra · çocuk',GK:'Gnati · akraba',DK:'Dara · eş','MK/PK':'Matri/Putra · anne ve çocuk'};
const r38Mod12=x=>((x%12)+12)%12;
const r38Kendra=(a,b)=>R38_KENDRA.includes(r38Mod12(a-b));
const r38Dist=(a,b)=>Math.abs(r36Signed(a-b));
const r38Valid=v=>Array.isArray(v)&&v.length===7&&v.every(r34Valid);
function r38Combust(v,spd,i){
 if(!r38Valid(v)||!R38_IDS.includes(i)||i===0)return null;
 const sep=r38Dist(v[i],v[0]),d=R38_COMB_D[i],r=R38_COMB_R[i],speed=spd?.[i];
 // Santhanam commentary longitude belts; missing or exact stationary velocity
 // with unequal direct/retro limits must not give a false definite result.
 const limit=d===r?d:!Number.isFinite(speed)||speed===0?null:speed<0?r:d;
 const combust=limit!==null?sep<=limit:sep<=Math.min(d,r)?true:sep>Math.max(d,r)?false:null;
 return {sep,limit,combust,direct:d,retro:r};
}
function r38Natural(v,mercury){
 if(!r38Valid(v)||![0,1,2].includes(mercury))return null;
 const d=r34Mod(v[1]-v[0]);
 return [-1,d===0||d===180?null:d<180?1:-1,mercury===0?null:mercury===1?1:-1,1,-1,1,-1];
}
function r38Karaka(v,rahu,mode=0){
 if(!r38Valid(v)||![0,1].includes(mode)||mode===1&&!r34Valid(rahu))return null;
 const ids=mode===1?[...R38_IDS,10]:R38_IDS,roles=mode===1?R38_KAR8:R38_KAR7;
 const rank=ids.map(i=>{const x=i===10?rahu:v[i],inside=x-r34Sign(x)*30;return {i,x,inside,advance:i===10?30-inside:inside,d9:r34Varga(x,9)?.sign??r34Sign(r34Varga(x,9)?.longitude)};}).sort((a,b)=>b.advance-a.advance||a.i-b.i);
 // A 1e-9° numerical equality guard only (3.6 microarcseconds).
 // Full-precision rank, not rounded screen DMS; shared role and following vacancy.
 const rows=roles.map(role=>({role,members:[]}));
 for(let n=0;n<rank.length;){let end=n+1;while(end<rank.length&&Math.abs(rank[end].advance-rank[n].advance)<=1e-9)end++;
  rows[n].members=rank.slice(n,end);n=end;}
 const near=[];for(let k=1;k<rank.length;k++){const d=rank[k-1].advance-rank[k].advance;if(d>1e-9&&d<=1/3600)near.push([rank[k-1].i,rank[k].i]);}
 return {mode,rank,rows,near,ak:rows[0].members.length===1?rows[0].members[0]:null};
}
function r38Yoga(v,asc,spd=[],mercury=0,gajaMode=0,kemaMode=0){
 if(!r38Valid(v)||!r34Valid(asc)||![0,1,2].includes(mercury)||![0,1,2].includes(gajaMode)||![0,1].includes(kemaMode))return null;
 const s=v.map(r34Sign),a=r34Sign(asc),house=i=>r38Mod12(s[i]-a)+1,L=h=>R38_LORD[(a+h-1)%12],same=(i,j)=>s[i]===s[j],look=(i,j)=>i!==j&&r35GrahaDrishti(i,s[i]).includes(s[j]),rel=(i,j)=>i!==j&&(same(i,j)||look(i,j)&&look(j,i)||R38_LORD[s[i]]===j&&R38_LORD[s[j]]===i);
 const aspect=(i,j)=>same(i,j)?'Aynı burç':look(i,j)&&look(j,i)?'Karşılıklı Graha Drishti':'Karşılıklı yönetim';
 const natural=r38Natural(v,mercury),comb=R38_IDS.map(i=>r38Combust(v,spd,i)),dignity=R38_IDS.map(i=>{const ix=R35_AV_IDS.indexOf(i),own=R38_LORD[s[i]]===i,ex=s[i]===R38_EX[i],fall=s[i]===(R38_EX[i]+6)%12;
  return {own,ex,fall,enemy:!own&&!ex&&R36_NAT[ix][R35_AV_IDS.indexOf(R38_LORD[s[i]])]===-1};});
 const rows=[];
 const add=(id,name,family,status,ids,why,source)=>rows.push({id,name,family,status,ids:[...new Set(ids)],why,source});
 const cfg=(ok)=>ok?'Oluşum':'Yok';
 const impair=i=>[comb[i]?.combust===true?'Yanık':comb[i]?.combust===null?'Yanıklık belirsiz':null,dignity[i].fall?'Düşüş':dignity[i].enemy?'Doğal düşman burcu':null].filter(Boolean);
 const afflicted=(i)=>R38_IDS.filter(j=>j!==i&&same(i,j)&&natural[j]===-1);
 const effect=(ids)=>ids.flatMap(i=>[...impair(i),...(afflicted(i).length?['Malefik eşliği']:[])].map(x=>r34Nm(i)+': '+x));
 const flank=(center,d)=>R38_IDS.filter(i=>i>1&&r38Mod12(s[i]-s[center])===d);
 // BPHS lunar and solar side combinations; each family mutually exclusive as named here.
 for(const [center,group,labels] of [[1,'Ay',['Sunapha','Anapha','Durudhara']],[0,'Güneş',['Vesi','Vosi','Ubhayachari']]]){
  const left=flank(center,1),right=flank(center,11),cases=[[left.length>0&&!right.length,left,'2. burç tek taraf'],[right.length>0&&!left.length,right,'12. burç tek taraf'],[!!left.length&&!!right.length,[...left,...right],'2. ve 12. burç birlikte']];
  cases.forEach(([ok,ids,rule],n)=>add(labels[n],labels[n],group,cfg(ok),ids,[rule],'BPHS Ay/Güneş yogaları · Rao §11.2–3'));
 }
 const adjacent=[...flank(1,1),...flank(1,11)],join=flank(1,0),ascAngles=R38_IDS.filter(i=>i!==1&&r38Kendra(s[i],a)),moonAngles=R38_IDS.filter(i=>i>1&&r38Kendra(s[i],s[1]));
 const extraKema=kemaMode===1&&(moonAngles.length||r38Kendra(s[1],a));
 const cancel=[...(join.length?['Ay ile klasik gezegen']:[]),...(ascAngles.length?['Lagna açılarında Ay dışında gezegen']:[]),...(kemaMode===1&&moonAngles.length?['Ay açısında klasik gezegen']:[]),...(kemaMode===1&&r38Kendra(s[1],a)?['Ay Lagna açısında']:[])];
 add('Kemadruma','Kemadruma','Ay',adjacent.length?'Yok':cancel.length||extraKema?'İptal':'Oluşum',[...adjacent,...join,...ascAngles,...(kemaMode?moonAngles:[])],adjacent.length?['Ay komşu burcunda gezegen']:cancel.length?cancel:['Ay çevresi ve seçili açı iptal koşulları boş'],kemaMode?'Rao + Phaladeepika 6.5 yorum ek koşulları':'Rao §11.3.4');
 const budha=same(0,2),bw=impair(2);add('BudhaAditya','Budha Aditya','Güneş',!budha?'Yok':comb[2].combust===null?'Belirsiz':bw.length?'Zayıflatıcı var':'Oluşum',[0,2],['Güneş ve Merkür aynı burç',...(budha?bw:[])],'Rao §11.2.4');
 add('ChandraMangala','Chandra Mangala','Ay',cfg(same(1,4)),[1,4],['Ay ve Mars aynı burç'],'Rao §11.3.5');
 add('GuruMangala','Guru Mangala','Diğer',cfg(same(4,5)||r38Mod12(s[4]-s[5])===6),[4,5],['Mars ve Jüpiter aynı veya karşı burç'],'Rao §11.6');
 const angleMoon=r38Kendra(s[5],s[1]),angleAsc=r38Kendra(s[5],a),angle=angleMoon||(gajaMode===1&&angleAsc);
 const supporters=R38_IDS.filter(i=>i!==5&&(same(i,5)||look(i,5))&&natural[i]===1),unknown=R38_IDS.filter(i=>i!==5&&(same(i,5)||look(i,5))&&natural[i]===null),jBad=impair(5);
 let gStatus=!angle?'Yok':comb[5].combust===true||dignity[5].fall||dignity[5].enemy?'İptal':!supporters.length?unknown.length?'Belirsiz':'Yok':comb[5].combust===null?'Belirsiz':'Oluşum';
 if(gajaMode===2){
  const w=effect([1,5]);gStatus=!angleMoon?'Yok':w.length?'Zayıflatıcı var':'Oluşum';
  add('GajaKesari','Gaja Kesari','Diğer',gStatus,[1,5],['Ay ve Jüpiter karşılıklı kendra; Raman geometrik tanımı',...(angleMoon?w:[])],'Raman · 300 Combinations #1, s.13–16');
 }else add('GajaKesari','Gaja Kesari','Diğer',gStatus,[5,...supporters,...unknown],[(angleMoon?'Ay açısı var':'Ay açısı yok')+', '+(angleAsc?'Lagna açısı var':'Lagna açısı yok'),supporters.length?'Olumlu destek: '+supporters.map(r34Nm).join(', '):unknown.length?'Destek doğası belirsiz':'Olumlu destek yok',...jBad],gajaMode?'BPHS 36.3–4 (Santhanam)':'Rao §11.6');
 for(const [i,n] of [[4,'Ruchaka'],[2,'Bhadra'],[5,'Hamsa'],[3,'Malavya'],[6,'Sasa']]){
  const ok=r38Kendra(s[i],a)&&(dignity[i].own||dignity[i].ex),warn=effect([i]);
  // Text distinguishes geometric formation from magnitude; not blanket cancellation.
  add(n,n,'Mahapurusha',!ok?'Yok':comb[i].combust===null?'Belirsiz':warn.length?'Zayıflatıcı var':'Oluşum',[i],['Ev '+house(i)+' · '+signNames[s[i]],...(ok?warn:[])],'Phaladeepika 6.1; Rao §11.4');
 }
 // Cross-lord associations: de-duplicate by physical planet pair; list all house-pair reasons.
 const pairRows=(g,h)=>{const out=new Map();for(const x of g)for(const y of h){const i=L(x),j=L(y);if(i===j||!rel(i,j))continue;
  const k=[i,j].sort((a,b)=>a-b).join('-'),old=out.get(k)??{ids:[i,j],pairs:new Set(),why:aspect(i,j)};old.pairs.add([x,y].sort((a,b)=>a-b).join('–'));out.set(k,old);}return [...out.values()];};
 const raj=pairRows([1,4,7,10],[1,5,9]);
 for(const x of raj){const hs=[...x.pairs];add('Raja:'+x.ids.slice().sort().join('-'),hs.includes('9–10')?'Raja · Dharma-Karmadhipati':'Raja','Yönetici','Aday',x.ids,[x.why,hs.join(', ')+' ev yöneticileri',...effect(x.ids)],'Rao §11.7.1–2');}
 if(!raj.length)add('Raja','Raja','Yönetici','Yok',[],['Ayrı kendra/trikona yöneticilerinde ilişki yok'],'Rao §11.7.1');
 // Single-lord kendra/trikona identity is displayed separately, not a fabricated pair.
 for(const i of R38_IDS){const k=[4,7,10].filter(h=>L(h)===i),tr=[5,9].filter(h=>L(h)===i);if(k.length&&tr.length)add('Yogakaraka:'+i,'Yogakaraka','Yönetici','Aday',[i],[k.join('/')+' kendra ve '+tr.join('/')+' trikona aynı yönetici',...effect([i])],'Rao §13.2');}
 // Legacy broad Dhana candidate remains labelled, not presented as full canonical Dhana.
 const dhan=pairRows([2,11],[5,9]);
 for(const x of dhan)add('Dhana:'+x.ids.slice().sort().join('-'),'Dhana · yönetici ilişkisi','Yönetici','Aday',x.ids,[x.why,[...x.pairs].join(', ')+' ev yöneticileri','Genel ilişki; özel Dhana hükmü değil',...effect(x.ids)],'Rao §11.9 genel ilke / ANP aday');
 if(!dhan.length)add('Dhana','Dhana · yönetici ilişkisi','Yönetici','Yok',[],['İlgili farklı yöneticiler arasında ilişki yok'],'Rao §11.9 genel ilke / ANP aday');
 const ex2=[1,2,3,5].filter(i=>house(i)===2&&dignity[i].ex);add('DhanaEx2','Dhana · 2. ev yücelim','Yönetici',cfg(ex2.length>0),ex2,['Ay, Merkür, Venüs veya Jüpiter 2. evde yücelim'],'Rao §11.9; BPHS 39.18');
 for(let i=0;i<7;i++)for(let j=i+1;j<7;j++)if(R38_LORD[s[i]]===j&&R38_LORD[s[j]]===i){const x=house(i),y=house(j),type=[6,8,12].some(h=>h===x||h===y)?'Dainya':[x,y].includes(3)?'Khala':'Maha';
  add('Parivartana:'+i+'-'+j,'Parivartana · '+type,'Yönetici','Oluşum',[i,j],[x+' ↔ '+y+'. ev; gerçek karşılıklı yer değişimi'],'Phaladeepika 6.32');}
 for(const [h,n] of [[6,'Harsha'],[8,'Sarala'],[12,'Vimala']])add(n,n,'Yönetici',cfg(house(L(h))===h),[L(h)],[h+'. ev yöneticisi kendi evinde (dar profil)'],'Rao §11.6');
 // Phaladeepika 7.26–30: distinct conditions, NOT replacement of debilitation dignity.
 for(const i of R38_IDS.filter(i=>dignity[i].fall)){const d=R38_LORD[s[i]],e=R38_LORD[R38_EX[i]],u=R38_EX.indexOf(s[i]),k=j=>r38Kendra(s[j],a)||r38Kendra(s[j],s[1]),conditions=[
  [k(d)||u>=0&&k(u),'7.26 · düşüş burcu yöneticisi veya orada yücelen gezegen açısal'],
  [r38Kendra(s[d],s[e]),'7.27 · düşüş ve yücelim yöneticileri karşılıklı kendra'],
  [look(d,i),'7.28 · düşüş burcu yöneticisinin tam Graha Drishti bakışı'],
  [k(d)||k(e),'7.29 · düşüş/yücelim burcu yöneticisi açısal'],
  [k(i),'7.30 · düşüşteki gezegen açısal']];
  const hit=conditions.filter(x=>x[0]).map(x=>x[1]);
  add('Neecha:'+i,'Neecha Bhanga','İptal',hit.length?'Oluşum':'Yok',[i,d,e,...(u>=0?[u]:[])],hit.length?hit:['Beş seçili koşul sağlanmadı'],'Phaladeepika 7.26–30');}
 return {rows,natural,comb,dignity,signs:s,asc:a};
}

export {R35_AV_IDS, R35_AV_TOTAL, R35_AV_RULES, R35_RASI_MULT, R35_GRAHA_MULT, R35_PAIRS, r35Sum, r35AVRow, r35Trikona, r35CoOwned, r35Pinda, r35Ashtakavarga, r35GrahaDrishti, r35RashiDrishti, R35_EXALT, R35_NATURAL_RANK, r35VirupaArc, r35StrengthParts, R36_D, R36_IDS, R36_LORD, R36_MOOL, R36_NAT, R36_VALUES, R36_REL, r36Mod, r36Valid, r36Signed, r36Array, r36Sum, R38_IDS, R38_LORD, R38_EX, R38_COMB_D, R38_COMB_R, R38_KENDRA, R38_KAR8, R38_KAR7, R38_KARNAME, r38Mod12, r38Kendra, r38Dist, r38Valid, r38Combust, r38Natural, r38Karaka, r38Yoga};

import {R34_MODES,r34LunarFraction,r34Nak} from './audit.mjs';
import {birthTimeUncertain} from './birth-time-policy.mjs';
import {withSiderealMode} from './sidereal-mode.mjs';
export function resolveVedicSidereal(J,engine,mode,profile,sw,checkedEphemeris,restore){
 if(!Number.isFinite(J)||![0,1].includes(engine)||!R34_MODES.some(x=>x[1]===mode))return null;
 return withSiderealMode(sw,mode,restore,()=>{
  let mc=null;const V=Array(31).fill(null),speeds=Array(31).fill(null),missing=[],nodes=profile.node==="Gerçek"?11:10;
  for(const i of [0,1,2,3,4,5,6,10]){
   // Higher vargas and exact nakshatra labels cannot rely on approximate Moshier true node.
   if(i===10&&engine===1&&nodes===11){missing.push(i);continue;}
   try{const q=checkedEphemeris(J,i===10?nodes:i,engine,65536);if(r34Valid(q[0])){V[i]=q[0];speeds[i]=q[3];}else missing.push(i);}catch{missing.push(i);}
  }
  V[11]=V[10]===null?null:r34Mod(V[10]+180);
  if(!birthTimeUncertain(profile.birthTimeStatus)){
   try{
    const h=sw.swe_houses_ex(J,65536,+profile.lat,+profile.lon,"W");
    const asc=h.ascmc[0];
    if(r34Valid(asc)&&r34Valid(h.ascmc[1]))mc=h.ascmc[1];
    if(r34Valid(asc)){V[29]=asc;for(let k=0;k<12;k++)V[17+k]=r34Mod(r34Sign(asc)*30+k*30);}
   }catch{}
   if(V[29]===null)missing.push(29);
  }
  let ayan=null;
  try{const a=sw.swe_get_ayanamsa_ex_checked_ut(J,engine?4:2);if(Number.isFinite(a.value)&&(a.flags&7)===(engine?4:2))ayan=a.value;}catch{}
  return {V,speeds,missing,ayan,mode,mc};
 });
}
export function resolveVedicMoonTime(J,moon,engine,mode,sw,checkedEphemeris,restore){
 return withSiderealMode(sw,mode,restore,()=>r34LunarFraction(j=>checkedEphemeris(j,1,engine,65536)[0],J,moon));
}

export function prepareVargaChart(V,d,d60=0){
 const res=V.map(x=>r34Varga(x,d,d60)),asc=res[29]?.longitude??null;
 const W=Array(31).fill(null);for(const i of [0,1,2,3,4,5,6,10,11,29])W[i]=res[i]?.longitude??null;
 if(r34Valid(V[29]))for(let h=0;h<12;h++)W[17+h]=r34Mod(r34Sign(asc)*30+h*30);
 return {res,asc,W};
}
export function prepareNakshatraRows(V,ids){return ids.map(i=>({i,longitude:V[i],nakshatra:r34Nak(V[i])}));}

import {r34Vimshottari} from './audit.mjs';
export function prepareVedicDasha({J,T,moon,unknown,yearIndex,method,picks},readMoonTime){
 const unit=[365.25,365.2422,360,365.2425][[0,1,2,3].includes(yearIndex)?yearIndex:0],byTime=method===1;
 if(unknown)return {error:'unknown'};
 if(T<J)return {error:'before'};
 if(!r34Valid(moon))return {error:'moon'};
 const q=byTime?readMoonTime(J,moon):null;
 if(byTime&&!q)return {error:'roots'};
 const v=r34Vimshottari(J,moon,T,unit,picks,q?.f??null);
 return v?{unit,q,v}:{error:'invalid'};
}

export function prepareAshtakavarga(V,occupancyOption){
 const occupancy=occupancyOption===1?1:0;
 const a=r35Ashtakavarga(R35_AV_IDS.map(i=>V[i]),occupancy);
 return {a,occupancy};
}
export function prepareDrishti(V,modeOption){
 const ids=[0,1,4,2,5,3,6,10,11],mode=modeOption===1?1:0,asc=r34Sign(V[29]);
 return {mode,rows:ids.map(i=>{const z=r34Sign(V[i]),d=mode?r35RashiDrishti(z):r35GrahaDrishti(i,z);return {i,z,d,houses:d&&asc!==null?d.map(j=>r34Mod(j-asc,12)+1):null,bodies:d?ids.filter(j=>d.includes(r34Sign(V[j]))):null};})};
}

export function resolveKalaAt(J,v,engine,profile,mercury,provider){
 if(!r36Valid(v)||!Number.isFinite(J))return null;
 let sun=null,trop=null,solar=null;const lon=Number(profile.lon),lat=Number(profile.lat);
 if(Number.isFinite(lon)&&Math.abs(lon)<=180){
  try{const eq=provider.read(J,0,engine,2048),H=r36Signed(provider.sidtime(J)*15+lon-eq[0]);sun={H,values:r36Nathonnata(H)};}catch{}
 }
 try{trop=R36_IDS.map(i=>provider.read(J,i,engine)[0]);}catch{}
 if(Number.isFinite(lat)&&Math.abs(lat)<90&&Number.isFinite(lon)&&Math.abs(lon)<=180){
  try{const offset=r31Offset(profile.date,profile.zone);const h=provider.hours(J,engine,lon,lat,offset);if(h)solar={...r36SolarTime(J,h.day,offset),day:h.day};}catch{}
 }
 const k={sun,trop,ayana:r36Ayana(trop),solar,paksha:r36Paksha(v,mercury),wars:r36WarCandidates(v)};
 return {...k,totals:r36KalaTotals(k)};
}
export function resolveStrengthAt(J,v,asc,mc,engine,profile,mercury,extended=false,provider){
 if(!r36Valid(v)||!Number.isFinite(J)||![0,1].includes(engine)||![0,1,2].includes(mercury)||!profile||typeof profile!=="object")return null;
 const sthana=r36Sthana(v,asc,mc),k=resolveKalaAt(J,v,engine,profile,mercury,provider),kala=r37Kala(v,sthana,k),cheshta=r37CheshtaAt(J,v),drik=r36Drik(v,mercury);
 const eraAllowed=cheshta&&(cheshta.era||extended===true),why=[];
 if(r37Unknown(profile))why.push('Kesin doğum zamanı gerekli');
 if(mercury===0)why.push('Merkür doğası belirlenmeli');
 if(!cheshta)why.push('Cheshta için klasik tablo tarih sınırı dışında');
 else if(!eraAllowed)why.push('1900–2000 dışı klasik tablo uzatımı; açık onay gerekli');
 if(!kala?.totals)why.push('Kala veya Yuddha bileşeni eksik/belirsiz');
 if(!r37Numeric7(sthana?.map(x=>x.sthana))||!r37Numeric7(sthana?.map(x=>x.dig)))why.push('Sthana / Dig verisi eksik');
 if(!r37Numeric7(drik?.values))why.push('Drik bileşeni eksik/belirsiz');
 if(cheshta&&!r37Numeric7(cheshta.values))why.push('Cheshta bileşeni eksik/belirsiz');
 const result=why.length?null:r37Combine(sthana.map(x=>x.sthana),sthana.map(x=>x.dig),kala.totals,cheshta.values,sthana.map(x=>x.naisargika),drik.values);
 return {sthana,kala,cheshta,drik,result,why};
}
export function resolvePhalaAt(J,v,engine,profile,extended=false,provider){
 const fail=reason=>({ok:false,reason,rows:null});
 if(!Number.isFinite(J)||![0,1].includes(engine)||!r36Valid(v))return fail('Yedi gezegen boylamı veya efemeris girdisi eksik/geçersiz.');
 if(r37Unknown(profile))return fail('Kesin doğum zamanı gerekli; yaklaşık referans anı kesin Phala değeri olarak sunulmaz.');
 const model=r37CheshtaAt(J,v);
 if(!model)return fail('Klasik hareket modeli 1800–2100 tarih aralığı dışında.');
 if(!model.era&&extended!==true)return fail('1900–2000 dışındaki klasik model uzatımı için açık seçim gerekli.');
 let tropSun=null;
 try{const q=provider.read(J,0,engine,0);tropSun=r34Valid(q[0])?q[0]:null;}catch{}
 if(tropSun===null)return fail('Seçilen efemeriste tropikal Güneş boylamı doğrulanamadı.');
 const out=r41FromInputs(v,tropSun,model.values);
 if(!out)return fail('Uchcha/Cheshta verisi eksik veya 0–60 Virupa aralığı dışında; toplam uydurulmaz.');
 return {ok:true,...out,model,extended:!model.era};
}

export function prepareBhava(V,mc,J,engine,profile,mercury,extended,strength){
 if(r37Unknown(profile))return {error:'time'};
 if(!r39Madhya(V[29],mc))return {error:'geometry'};
 const v=R36_IDS.map(i=>V[i]),f=strength(J,v,V[29],mc,engine,profile,mercury,extended),r=r39Bhava(v,V[29],mc,f?.result?.map(x=>x.total));
 return r?{f,r}:{error:'positions'};
}
export function prepareYoga(V,speeds,options){
 const merc=[1,2].includes(options.r36Mercury)?options.r36Mercury:0,g=[1,2].includes(options.r38Gaja)?options.r38Gaja:0,k=options.r38Kema===1?1:0;
 const q=r38Yoga(V.slice(0,7),V[29],speeds,merc,g,k);
 return q?{q,rs:q.rows.filter(r=>options.r38YogaAll===1||r.status!=='Yok')}:null;
}
export function prepareKaraka(V,mode){return r38Karaka(V.slice(0,7),V[10],mode===1?1:0);}

export function prepareNabhasa(V,mc,options){
 const mode=options.r42House===1?1:0,merc=[1,2].includes(options.r36Mercury)?options.r36Mercury:0,v=V.slice(0,7),asc=V[29];
 const q=r42Nabhasa(v,asc,mc,mode,merc);
 if(!q)return {mode,v,asc,q:null};
 const selectable=q.rows.filter(r=>r.status!=='Yok'),focus=selectable.find(r=>R42_META.findIndex(x=>x[0]===r.id)+1===options.r42Focus)||q.active[0]||selectable[0];
 return {mode,v,asc,q,selectable,focus};
}

// R275: bind all reads to the same explicit backend, not a UI-global callback.
import {readCheckedEphemeris} from "./ephemeris-core.mjs";
export function createVedicProvider(backend,restore){
 const read=(...args)=>readCheckedEphemeris(backend,...args);
 return Object.freeze({sidereal:(J,engine,mode,profile)=>resolveVedicSidereal(J,engine,mode,profile,backend,read,restore),moonTime:(J,moon,engine,mode)=>resolveVedicMoonTime(J,moon,engine,mode,backend,read,restore)});
}

import {readSiderealHours} from "./ephemeris-core.mjs";
import {createClassicalProvider} from "./classical-provider.mjs";
export function createVedicStrengthProvider(backend){
 return Object.freeze({read:(...args)=>readCheckedEphemeris(backend,...args),sidtime:J=>readSiderealHours(backend,J),hours:(J,engine,lon,lat,offset)=>createClassicalProvider(backend,{engine,lon,lat,offset}).hours().at(J)});
}

function r31Offset(date,zone){return Math.round((jd(date,"00:00","+00:00")-jd(date,"00:00",zone))*86400)/86400;}
function r34Nm(i){return i===10?"Rahu":i===11?"Ketu":names[i];}
function r36Relations(v){
 if(!r36Valid(v))return null;
 const signs=v.map(r34Sign);
 return r36Array(i=>r36Array(j=>{
  if(i===j)return null;
  const offset=r36Mod(signs[j]-signs[i],12),temp=[1,2,3,9,10,11].includes(offset)?1:-1;
  return {natural:R36_NAT[i][j],temp,combined:R36_NAT[i][j]+temp};
 }));
}
function r36Sthana(v,asc,mc){
 const rel=r36Relations(v),base=r35StrengthParts(v,asc,mc);if(!rel||!base)return null;
 const lagna=r34Sign(asc);
 return v.map((x,i)=>{
  const parts=R36_D.map(n=>{
   const sign=r34Varga(x,n).sign,lord=R36_LORD[sign],self=i===lord,moola=n===1&&sign===R36_MOOL[i];
   const score=moola?45:self?30:R36_VALUES[rel[i][lord].combined+2];
   return {n,sign,lord,score,relation:moola?'Moolatrikona':self?'Kendi burcu':R36_REL[rel[i][lord].combined+2]};
  });
  const parity=[1,5].includes(i)?1:0,sign=parts[0].sign,d9=parts[4].sign;
  const ojayugma=15*((sign%2===parity?1:0)+(d9%2===parity?1:0));
  const kendra=lagna===null?null:[60,30,15][r36Mod(sign-lagna,12)%3];
  const drekkana=r34Part(x,sign*30,30,3).index===[0,2,0,1,0,2,1][i]?15:0;
  const saptavargaja=r36Sum(parts.map(q=>q.score));
  return {...base[i],parts,saptavargaja,ojayugma,kendra,drekkana,sthana:r36Sum([base[i].uchcha,saptavargaja,ojayugma,kendra,drekkana])};
 });
}
function r36Nathonnata(H){
 if(!Number.isFinite(H))return null;
 const day=(180-Math.abs(r36Signed(H)))/3,night=60-day;
 return [day,night,night,60,day,day,night];
}
function r36Paksha(v,mercury=0){
 if(!r36Valid(v)||![0,1,2].includes(mercury))return null;
 const d=r36Mod(v[1]-v[0]),light=Math.min(d,360-d)/3,dark=60-light,bright=d>=84&&d<276;
 return {elongation:d,bright,values:[dark,2*(bright?light:dark),dark,mercury===0?null:mercury===1?light:dark,light,light,dark]};
}
const R36_EPOCH=2388478.5;
const R36_ORDER=[6,4,2,0,5,3,1];
function r36Ahargana(day,offset){
 if(!day||!Number.isFinite(day.day0)||!Number.isFinite(offset)||!Number.isInteger(day.weekday)||day.weekday<0||day.weekday>6)return null;
 const elapsed=day.day0+offset-R36_EPOCH,days=Math.round(elapsed),A=714404096641+days;
 if(Math.abs(elapsed-days)>1e-7||!Number.isSafeInteger(A)||A<1||r36Mod(A-1,7)!==day.weekday)return null;
 const year=r36Mod(Math.floor(A/360)*3,7),month=r36Mod(Math.floor(A/30)*2,7),week=day.weekday;
 return {A,year,month,week,abda:r36Array(i=>i===year?15:0),masa:r36Array(i=>i===month?30:0),vara:r36Array(i=>i===week?45:0)};
}
function r36SolarTime(J,day,offset){
 if(!day||![J,day.rise,day.set,day.next].every(Number.isFinite)||!(day.rise<=J&&J<day.next&&day.rise<day.set&&day.set<day.next)||!Number.isInteger(day.weekday)||day.weekday<0||day.weekday>6)return null;
 const isDay=J<day.set,a=isDay?day.rise:day.set,b=isDay?day.set:day.next;
 const third=J>=a+2*(b-a)/3?2:J>=a+(b-a)/3?1:0;
 const ruler=(isDay?[3,0,6]:[1,5,2])[third],tribhaga=r36Array(i=>i===4||i===ruler?60:0);
 // Equal one-clock-hour intervals from local sunrise, not R31 unequal hours.
 let h=Math.floor((J-day.rise)*24);
 if(h>=0&&h<24){while(h<23&&J>=day.rise+(h+1)/24)h++;while(h>0&&J<day.rise+h/24)h--;}
 const horaLord=h>=0&&h<24?R36_ORDER[r36Mod(R36_ORDER.indexOf(day.weekday)+h,7)]:null;
 return {isDay,third,ruler,tribhaga,horaLord,horaIndex:horaLord===null?null:h,hora:horaLord===null?null:r36Array(i=>i===horaLord?60:0),...r36Ahargana(day,offset)};
}
const R36_KRANTI=[362,341,299,236,150,52];
function r36Kranti(x){
 if(!r34Valid(x))return null;
 const h=r36Mod(x,180),a=Math.min(h,180-h),k=Math.min(6,Math.floor(a/15));
 const arc=R36_KRANTI.slice(0,k).reduce((a,b)=>a+b,0)+(k===6?0:R36_KRANTI[k]*(a-15*k)/15);
 return (x<180?1:-1)*arc/60;
}
function r36Ayana(v){
 if(!r36Valid(v))return null;
 return v.map((x,i)=>{
  const kranti=r36Kranti(x),effective=[1,6].includes(i)?-kranti:i===3?Math.abs(kranti):kranti;
  return {kranti,bala:(24+effective)*60/48*(i===0?2:1)};
 });
}
function r36WarCandidates(v){
 if(!r36Valid(v))return null;
 const out=[];for(let i=2;i<7;i++)for(let j=i+1;j<7;j++){
  const distance=Math.abs(r36Signed(v[j]-v[i]));if(distance<1)out.push({i,j,distance});
 }
 return out;
}
function r36Drishti(d,source){
 if(!Number.isFinite(d)||d<0||d>=360||!Number.isInteger(source)||source<0||source>6)return null;
 let q=d<30?0:d<60?(d-30)/2:d<90?d-60+15:d<120?(120-d)/2+30:d<150?150-d:d<180?(d-150)*2:d<300?(300-d)/2:0;
 if(source===2&&((d>=90&&d<120)||(d>=210&&d<240)))q+=15;
 if(source===4&&((d>=120&&d<150)||(d>=240&&d<270)))q+=30;
 if(source===6&&((d>=60&&d<90)||(d>=270&&d<300)))q+=45;
 return q;
}
function r36Drik(v,mercury=0){
 if(!r36Valid(v)||![0,1,2].includes(mercury))return null;
 const elong=r36Mod(v[1]-v[0]),signs=[-1,elong>0&&elong<180?1:elong===0||elong===180?null:-1,-1,mercury===0?null:mercury===1?1:-1,1,1,-1];
 const matrix=r36Array(i=>r36Array(j=>{
  if(i===j)return 0;
  const q=r36Drishti(r36Mod(v[i]-v[j]),j);
  return q===0?0:signs[j]===null?null:q*signs[j];
 }));
 return {matrix,signs,values:matrix.map(row=>{const t=r36Sum(row);return t===null?null:t/4;})};
}
function r36Cheshta(trueLon,mean,seeghra){
 if(![trueLon,mean,seeghra].every(r34Valid))return null;
 // shortest circular midpoint; opposite positions have no unique midpoint.
 const arc=r36Signed(mean-trueLon);if(Math.abs(arc)===180)return null;
 const mid=r36Mod(trueLon+arc/2),kendra=Math.abs(r36Signed(seeghra-mid));
 return {mid,kendra,bala:kendra/3};
}
function r36KalaTotals(k){
 if(!k||!k.solar||!k.paksha||!k.ayana||!k.sun||!Array.isArray(k.wars)||k.wars.length||k.paksha.values[3]===null)return null;
 const z=k.solar;const rows=r36Array(i=>r36Sum([k.sun.values[i],k.paksha.values[i],z.tribhaga?.[i],z.abda?.[i],z.masa?.[i],z.vara?.[i],z.hora?.[i],k.ayana[i]?.bala,0]));
 return rows.every(Number.isFinite)?rows:null;
}
const R37_EPOCH=2415020.5-76/360;
const R37_MEAN_RATE=Object.freeze([.985602655,.5240194,.08309633,.03343936,4.092318,1.6021464]);
const R37_MEAN_EPOCH=Object.freeze([257.4568,270.22,220.04,236.74,164,328.51]);
const R37_DISC=Object.freeze([null,null,9.4,6.6,190.4,16.6,158]);
const R37_MIN=Object.freeze([5,6,5,7,6.5,5.5,5]);
const r37Numeric7=v=>Array.isArray(v)&&v.length===7&&v.every(Number.isFinite);
function r37MeanAt(J){
 if(!Number.isFinite(J))return null;
 const elapsed=J-R37_EPOCH;
 // Proleptic Gregorian local mean date at 76 E, independent of user's timezone.
 const year=new Date((J+76/360-2440587.5)*86400000).getUTCFullYear();
 // Deliberately bounded classical extension; no astronomical long-term accuracy claim.
 if(!Number.isInteger(year)||year<1800||year>2100)return null;
 const t=year-1900,correction=[0,0,-(3.33+.0067*t),5+.001*t,6.67-.00133*t,-(5+.0001*t)];
 const model=R37_MEAN_RATE.map((r,i)=>r36Mod(R37_MEAN_EPOCH[i]+elapsed*r+correction[i]));
 const [s,ma,ju,sa,me,ve]=model;
 return {year,elapsed,correction,model,era:year>=1900&&year<=2000,mean:[s,null,ma,s,ju,s,sa],see:[null,null,s,me,s,ve,s]};
}
function r37CheshtaAt(J,v){
 if(!r36Valid(v))return null;
 const q=r37MeanAt(J);if(!q)return null;
 // Raman 1918 and Jain 1981 use their published sidereal true longitude directly
 // with the same 1900 table; it is a classical convention, not modern orbital elements.
 const rows=r36Array(i=>i<2?{mean:q.mean[i],see:null,real:v[i],mid:null,kendra:null,bala:0,notApplicable:true}:
  {mean:q.mean[i],see:q.see[i],real:v[i],...(r36Cheshta(v[i],q.mean[i],q.see[i])??{mid:null,kendra:null,bala:null})});
 return {...q,rows,values:rows.map(r=>r.bala)};
}
function r37PreKala(k){
 if(!k?.solar||!k?.paksha||!k?.sun)return null;
 const z=k.solar;
 return r36Array(i=>r36Sum([k.sun.values?.[i],k.paksha.values?.[i],z.tribhaga?.[i],z.abda?.[i],z.masa?.[i],z.vara?.[i],z.hora?.[i]]));
}
function r37Yuddha(v,base){
 if(!r36Valid(v))return null;
 const pairs=r36WarCandidates(v),values=Array(7).fill(0),detail=[];
 if(!pairs.length)return {pairs:detail,values,complete:true,reason:null};
 const count=Array(7).fill(0);for(const {i,j} of pairs){count[i]++;count[j]++;}
 for(const {i,j,distance} of pairs){
  const diameter=Math.abs(R37_DISC[i]-R37_DISC[j]);
  let reason=null;
  // Sources specify lesser longitude, but do not resolve equality, seam, or
  // overlapping wars. Fail closed there rather than invent winners or double-count.
  if(count[i]>1||count[j]>1)reason='Çoklu/örtüşen gezegen savaşı';
  else if(v[i]===v[j])reason='Eşit boylam; galip belirsiz';
  else if(Math.abs(v[i]-v[j])>180)reason='0°/360° geçişi; kaynak galibi tanımlamıyor';
  else if(!Array.isArray(base)||base.length!==7||![base[i],base[j]].every(Number.isFinite))reason='Sthana/Dig/Hora öncesi güç eksik';
  else if(!(diameter>0))reason='Disk farkı geçersiz';
  if(reason){values[i]=values[j]=null;detail.push({i,j,distance,diameter,winner:null,loser:null,delta:null,reason});continue;}
  const winner=v[i]<v[j]?i:j,loser=winner===i?j:i,delta=Math.abs(base[i]-base[j])/diameter;
  if(!Number.isFinite(delta)){values[i]=values[j]=null;detail.push({i,j,distance,diameter,winner:null,loser:null,delta:null,reason:'Bölme sonucu geçersiz'});continue;}
  values[winner]=delta;values[loser]=-delta;
  detail.push({i,j,distance,diameter,winner,loser,delta,base1:base[i],base2:base[j],reason:null});
 }
 const complete=detail.every(x=>x.reason===null);
 return {pairs:detail,values,complete,reason:complete?null:'Bir veya daha fazla savaş sonucu belirsiz'};
}
function r37Kala(v,sthana,k){
 if(!r36Valid(v)||!Array.isArray(sthana)||sthana.length!==7||!k)return null;
 const pre=r37PreKala(k),base=r36Array(i=>r36Sum([sthana[i]?.sthana,sthana[i]?.dig,pre?.[i]]));
 const war=r37Yuddha(v,base);
 const row=r36Array(i=>r36Sum([pre?.[i],k.ayana?.[i]?.bala,war?.values[i]]));
 // All-or-none aggregate. If any war ambiguity or time component missing do not
 // offer a full partial ranking of Kala or Shadbala.
 const totals=war?.complete&&r37Numeric7(row)?row:null;
 return {...k,pre,base,war,totals};
}
function r37Combine(sthana,dig,kala,cheshta,naisargika,drik){
 if(![sthana,dig,kala,cheshta,naisargika,drik].every(r37Numeric7))return null;
 const rows=r36Array(i=>{
  const total=sthana[i]+dig[i]+kala[i]+cheshta[i]+naisargika[i]+drik[i],rupa=total/60,required=R37_MIN[i],ratio=rupa/required;
  return {total,rupa,required,ratio,adequate:rupa>=required};
 });
 if(rows.some(x=>![x.total,x.rupa,x.ratio].every(Number.isFinite)))return null;
 return rows.map(x=>({...x,rank:1+rows.filter(y=>y.ratio>x.ratio).length}));
}
function r37Unknown(profile){return !profile||profile.birthTimeStatus!=="Biliniyor"||birthTimeUncertain(profile.birthTimeStatus);}
const R39_TYPES=['Nara (insan)','Jalachara (su)','Chatushpada (dört ayaklı)','Keeta (Akrep)'];
const R39_ZERO=[7,10,4,1],R39_WEIGHTS=[.25,.25,.25,1,1,.25,.25];
const r39Mod=x=>{const r=r36Mod(x);return r===360?0:r;};
function r39Madhya(asc,mc){
 if(![asc,mc].every(r34Valid))return null;
 const axes=[asc,r39Mod(mc+180),r39Mod(asc+180),mc,asc];
 const arcs=axes.slice(0,4).map((x,i)=>r39Mod(axes[i+1]-x));
 // Degenerate or reversed cardinal axis geometry is not a usable Sripati chart.
 if(arcs.some(x=>x<=1e-9||x>=180-1e-9)||Math.abs(arcs.reduce((a,b)=>a+b,0)-360)>1e-7)return null;
 const mid=axes.slice(0,4).flatMap((x,i)=>[0,1,2].map(k=>r39Mod(x+arcs[i]*k/3)));
 const start=mid.map((x,i)=>{const prev=mid[(i+11)%12];return r39Mod(prev+r39Mod(x-prev)/2);});
 return {mid,start,arcs};
}
function r39Type(x){
 if(!r34Valid(x))return null;
 const s=r34Sign(x);
 if(s===7)return 3;
 if([3,11].includes(s)||(s===9&&x>=285))return 1;
 if([0,1,4].includes(s)||(s===8&&x>=255)||(s===9&&x<285))return 2;
 return 0;
}
function r39Dig(h,x){
 const type=r39Type(x);
 if(!Number.isInteger(h)||h<1||h>12||type===null)return null;
 const d=Math.abs(h-R39_ZERO[type]);
 return {type,value:10*Math.min(d,12-d)};
}
function r39Bhava(v,asc,mc,totals=null){
 if(!r36Valid(v))return null;
 const geom=r39Madhya(asc,mc);if(!geom)return null;
 // Raman §132 footnote: Mercury is always positive in HOUSE aspects only.
 const elong=r39Mod(v[1]-v[0]),moon=elong>0&&elong<180?1:elong===0||elong===180?null:-1;
 const signs=[-1,moon,-1,1,1,1,-1],haveTotals=r37Numeric7(totals);
 const rows=geom.mid.map((mid,i)=>{
  const sign=r34Sign(mid),lord=R36_LORD[sign],dig=r39Dig(i+1,mid),lordBala=haveTotals?totals[lord]:null;
  const angles=v.map(x=>r39Mod(mid-x)),raw=angles.map((d,j)=>r36Drishti(d,j));
  const aspects=raw.map((q,j)=>!Number.isFinite(q)?null:q===0?0:signs[j]===null?null:q*signs[j]*R39_WEIGHTS[j]);
  const drik=r36Sum(aspects),positive=drik===null?null:aspects.filter(x=>x>0).reduce((a,b)=>a+b,0),negative=drik===null?null:aspects.filter(x=>x<0).reduce((a,b)=>a+b,0);
  const total=r36Sum([lordBala,dig.value,drik]);
  return {house:i+1,mid,start:geom.start[i],sign,lord,type:dig.type,lordBala,dig:dig.value,angles,raw,aspects,positive,negative,drik,total,rupa:total===null?null:total/60,rank:null};
 });
 // No misleading rank when a house is missing a component.
 if(rows.every(x=>Number.isFinite(x.total)))for(const r of rows)r.rank=1+rows.filter(x=>x.total>r.total).length;
 return {geometry:geom,signs,rows,complete:rows.every(x=>Number.isFinite(x.total))};
}
const R41_DASHA_TO_STRENGTH=Object.freeze([null,5,0,1,2,null,4,6,3]);
const r41Power=x=>Number.isFinite(x)&&x>=0&&x<=60;
function r41Pair(uchcha,cheshta){
 if(!r41Power(uchcha)||!r41Power(cheshta))return null;
 const ishta=Math.sqrt(uchcha*cheshta),kashta=Math.sqrt((60-uchcha)*(60-cheshta));
 const excess=ishta-kashta,comparison=Math.abs(uchcha+cheshta-60)<=1e-12?0:uchcha+cheshta>60?1:-1;
 return {uchcha,cheshta,ishta,kashta,excess,comparison};
}
function r41Luminaries(tropSun,sidSun,sidMoon){
 if(![tropSun,sidSun,sidMoon].every(r34Valid))return null;
 const sunKendra=Math.abs(r36Signed(tropSun+90)),moonKendra=Math.abs(r36Signed(sidMoon-sidSun));
 return {sunKendra,moonKendra,sun:sunKendra/3,moon:moonKendra/3};
}
function r41FromInputs(v,tropSun,cheshta){
 if(!r36Valid(v)||!Array.isArray(cheshta)||cheshta.length!==7)return null;
 const u=r35StrengthParts(v,null,null),l=r41Luminaries(tropSun,v[0],v[1]);
 if(!u||!l||!cheshta.slice(2).every(r41Power))return null;
 const movement=[l.sun,l.moon,...cheshta.slice(2)];
 const rows=u.map((a,i)=>r41Pair(a.uchcha,movement[i]));
 if(rows.some(x=>x===null))return null;
 return {rows,tropSun,...l};
}
const r41ScreenFmt=x=>Number.isFinite(x)?x.toFixed(3):"—";
const r41Cmp=x=>x.comparison===0?"Eşit":x.comparison>0?"Ishta > Kashta":"Kashta > Ishta";
const R42_K=[1,4,7,10],R42_GOOD=[2,3,5],R42_BAD=[0,4,6];
const R42_A=['Rajju','Musala','Nala'];
const R42_S=['Gola','Yuga','Sula','Kedara','Pasa','Damini','Vallaki'];
const R42_META=[
 ['Rajju','Ashraya','Tümü öncü burçlarda','7 / XII.2'],
 ['Musala','Ashraya','Tümü sabit burçlarda','7 / XII.2'],
 ['Nala','Ashraya','Tümü değişken burçlarda','7 / XII.2'],
 ['Mala','Dala','Merkür, Venüs ve Jüpiter üç ayrı kendra; Güneş, Mars, Satürn hiçbir kendrada değil','8 / XII.2'],
 ['Sarpa','Dala','Güneş, Mars ve Satürn üç ayrı kendra; Merkür, Venüs, Jüpiter hiçbir kendrada değil','8 / XII.2'],
 ['Gada','Akriti','Tam iki komşu kendra: 1–4, 4–7, 7–10 veya 10–1','9 / XII.4'],
 ['Sakata','Akriti','Tam 1 ve 7','9 / XII.4'],
 ['Vihaga','Akriti','Tam 4 ve 10','9 / XII.4'],
 ['Sringataka','Akriti','Tam 1, 5, 9','10 / XII.4'],
 ['Hala','Akriti','Tam 2,6,10 veya 3,7,11 veya 4,8,12','10 / XII.4'],
 ['Vajra','Akriti','Dört kendra; doğal olumlu 1/7, doğal olumsuz 4/10','11 / XII.5–6'],
 ['Yava','Akriti','Dört kendra; doğal olumsuz 1/7, doğal olumlu 4/10','11 / XII.5–6'],
 ['Kamala','Akriti','Tam 1, 4, 7, 10; Vajra/Yava değil','12 / XII.5'],
 ['Vapi','Akriti','Tam 2,5,8,11 veya 3,6,9,12','12 / XII.5'],
 ['Yupa','Akriti','Tam 1,2,3,4','13 / XII.7'],
 ['Sara','Akriti','Tam 4,5,6,7','13 / XII.7'],
 ['Shakti','Akriti','Tam 7,8,9,10','13 / XII.7'],
 ['Danda','Akriti','Tam 10,11,12,1','13 / XII.7'],
 ['Nauka','Akriti','Kesintisiz tam 7 ev, başlangıç 1','14 / XII.8'],
 ['Koota','Akriti','Kesintisiz tam 7 ev, başlangıç 4','14 / XII.8'],
 ['Chatra','Akriti','Kesintisiz tam 7 ev, başlangıç 7','14 / XII.8'],
 ['Chapa','Akriti','Kesintisiz tam 7 ev, başlangıç 10','14 / XII.8'],
 ['Ardha Chandra','Akriti','Kesintisiz tam 7 ev, başlangıç 2,3,5,6,8,9,11,12','14 / XII.8'],
 ['Chakra','Akriti','Tam 1,3,5,7,9,11','15 / XII.9'],
 ['Samudra','Akriti','Tam 2,4,6,8,10,12','15 / XII.9'],
 ...R42_S.map((n,i)=>[n,'Sankhya','Yedi gezegen tam '+(i+1)+' farklı burçta','16–17 / XII.10'])
];
const R42_ALIAS={Mala:'Srik / Maala',Sarpa:'Bhujanga',Sakata:'Shakata',Vihaga:'Vihanga / Andaja / Pakshi',Kamala:'Abja',Sara:'Ishu / Bana',Shakti:'Sakti',Nauka:'Nau',Koota:'Kuta',Chatra:'Chhatra',Chapa:'Dhanushi',Vallaki:'Veena',Damini:'Daama',Sula:'Shoola'};
const r42Seq=(start,n,step=1)=>Array.from({length:n},(_,i)=>(start-1+i*step)%12+1);
const r42Set=a=>[...new Set(a)].sort((x,y)=>x-y);
const r42Exact=(a,b)=>a.length===b.length&&b.every(x=>a.includes(x));
function r42HouseGeometry(v,asc,mc,mode){
 if(!r38Valid(v)||!r34Valid(asc)||![0,1].includes(mode))return null;
 if(mode===0){const a=r34Sign(asc);return {houses:v.map(x=>r38Mod12(r34Sign(x)-a)+1),start:r42Seq(1,12).map(h=>r38Mod12(a+h-1)*30)};}
 const g=r39Madhya(asc,mc);if(!g)return null;
 // Half-open sandhi intervals, no rounding and no substitution to whole signs.
 const houses=v.map(x=>{const h=g.start.findIndex((z,i)=>r39Mod(x-z)<r39Mod(g.start[(i+1)%12]-z));return h<0?null:h+1;});
 return houses.includes(null)?null:{houses,start:g.start,mid:g.mid};
}
function r42Nabhasa(v,asc,mc,mode=0,merc=0){
 if(!r38Valid(v)||!r34Valid(asc)||![0,1].includes(mode)||![0,1,2].includes(merc))return null;
 const geom=r42HouseGeometry(v,asc,mc,mode);if(!geom)return null;
 const {houses,start}=geom,signs=v.map(r34Sign),occupied=r42Set(houses),ss=r42Set(signs),n=ss.length;
 const rows=R42_META.map(([id,family,rule,source])=>({id,family,rule,source,alias:R42_ALIAS[id]||'',status:'Yok',houses:[],planets:[],reason:'Koşul sağlanmadı'}));
 const lookup=id=>rows.find(r=>r.id===id);
 function add(id,hs=occupied,planets=[0,1,2,3,4,5,6],reason='Tam koşul sağlandı',status='Oluşum'){
  Object.assign(lookup(id),{status,houses:r42Set(hs),planets,reason});
 }
 function match(id,sets){const hit=sets.find(x=>r42Exact(occupied,x));if(hit)add(id,hit);}
 const modal=ss.every(x=>x%3===ss[0]%3)?R42_A[ss[0]%3]:null;
 if(modal)add(modal,occupied,[0,1,2,3,4,5,6],'Yedi gezegen aynı burç niteliğinde');
 add(R42_S[n-1],occupied,[0,1,2,3,4,5,6],n+' ayrı D1 burcu');
 // Dala: explicit conservative Garga three named bodies + Badarayana purity.
 // Moon is NOT part of either Garga list; nodes never enter this source profile.
 for(const [id,own,opp] of [['Mala',R42_GOOD,R42_BAD],['Sarpa',R42_BAD,R42_GOOD]]){
  const hs=r42Set(own.map(i=>houses[i]));if(hs.length===3&&hs.every(h=>R42_K.includes(h))){
   const purity=opp.filter(i=>R42_K.includes(houses[i]));
   add(id,hs,own,purity.length?'Üç kendra sağlandı; karşı grubun kendra yerleşimi: '+purity.map(r34Nm).join(', ')+' — saf Dala değil':'Üç ayrı kendra, karşı üçlü açılarda yok',purity.length?'Zayıflatıcı var':'Oluşum');
  }
 }
 match('Gada',[1,4,7,10].map(h=>r42Seq(h,2,3)));
 match('Sakata',[[1,7]]);match('Vihaga',[[4,10]]);
 match('Sringataka',[[1,5,9]]);match('Hala',[2,3,4].map(h=>r42Seq(h,3,4)));
 match('Vapi',[[2,5,8,11],[3,6,9,12]]);
 for(const [i,id] of ['Yupa','Sara','Shakti','Danda'].entries())match(id,[r42Seq(1+3*i,4)]);
 for(const [i,id] of ['Nauka','Koota','Chatra','Chapa'].entries())match(id,[r42Seq(1+3*i,7)]);
 match('Ardha Chandra',[2,3,5,6,8,9,11,12].map(h=>r42Seq(h,7)));
 match('Chakra',[r42Seq(1,6,2)]);match('Samudra',[r42Seq(2,6,2)]);
 if(r42Exact(occupied,R42_K)){
  // Natural classes per shared R38 convention, with unknown Moon/Mercury not guessed.
  // A candidate requires every known body's required axis and at least one body on each angle.
  const nature=r38Natural(v,merc);
  for(const [id,flip] of [['Vajra',1],['Yava',-1]]){
   const need=houses.map(h=>([1,7].includes(h)?1:-1)*flip);
   if(nature.every((x,i)=>x===null||x===need[i]))
    add(id,R42_K,[0,1,2,3,4,5,6],nature.includes(null)?'Ay veya Merkür doğası belirsiz; kesin ayrım yapılmadı':'Dört kendra ve doğal sınıflar doğru eksenlerde',nature.includes(null)?'Belirsiz':'Oluşum');
  }
  if(['Vajra','Yava'].some(id=>lookup(id).status==='Oluşum'))add('Kamala',R42_K,[0,1,2,3,4,5,6],'Vajra/Yava daha özel','Bastırıldı');
  else if(['Vajra','Yava'].some(id=>lookup(id).status==='Belirsiz'))add('Kamala',R42_K,[0,1,2,3,4,5,6],'Vajra/Yava ayrımı belirsiz','Belirsiz');
  else add('Kamala',R42_K);
 }
 // Jataka XII final notes: special shape/Dala > Ashraya > numerical,
 // except Gola is retained instead of identical one-sign modality.
 const special=rows.filter(r=>['Akriti','Dala'].includes(r.family)&&r.status==='Oluşum');
 const possible=rows.filter(r=>['Akriti','Dala'].includes(r.family)&&r.status==='Belirsiz');
 const ash=modal?lookup(modal):null,sank=lookup(R42_S[n-1]);
 if(special.length){
   if(ash)Object.assign(ash,{status:'Bastırıldı',reason:'Daha özel '+special.map(r=>r.id).join(' / ')});
   Object.assign(sank,{status:'Bastırıldı',reason:'Daha özel '+special.map(r=>r.id).join(' / ')});
 }else if(possible.length){
   if(ash)Object.assign(ash,{status:'Belirsiz',reason:'Daha özel Akriti ayrımı bekleniyor'});
   Object.assign(sank,{status:'Belirsiz',reason:'Daha özel Akriti ayrımı bekleniyor'});
 }else if(ash&&n===1)Object.assign(ash,{status:'Bastırıldı',reason:'Brihat Jataka XII son notu: Gola istisnası'});
 else if(ash)Object.assign(sank,{status:'Bastırıldı',reason:'Brihat Jataka XII son notu: '+ash.id+' öncelikli'});
 const active=rows.filter(r=>r.status==='Oluşum');
 return {rows,active,signs,occupied,houses,start,mode,conflict:active.length>1};
}

export {r31Offset, r34Nm, r36Relations, r36Sthana, r36Nathonnata, r36Paksha, R36_EPOCH, R36_ORDER, r36Ahargana, r36SolarTime, R36_KRANTI, r36Kranti, r36Ayana, r36WarCandidates, r36Drishti, r36Drik, r36Cheshta, r36KalaTotals, R37_EPOCH, R37_MEAN_RATE, R37_MEAN_EPOCH, R37_DISC, R37_MIN, r37Numeric7, r37MeanAt, r37CheshtaAt, r37PreKala, r37Yuddha, r37Kala, r37Combine, r37Unknown, R39_TYPES, R39_ZERO, R39_WEIGHTS, r39Mod, r39Madhya, r39Type, r39Dig, r39Bhava, R41_DASHA_TO_STRENGTH, r41Power, r41Pair, r41Luminaries, r41FromInputs, r41ScreenFmt, r41Cmp, R42_K, R42_GOOD, R42_BAD, R42_A, R42_S, R42_META, R42_ALIAS, r42Seq, r42Set, r42Exact, r42HouseGeometry, r42Nabhasa};
