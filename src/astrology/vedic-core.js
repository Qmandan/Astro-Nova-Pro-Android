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
// Rao §10.2–3 and BPHS 8, 26; only full sign-based planetary aspects.
// Graha IDs use global body IDs, not Rao's order; nodes have no agreed Graha profile here.
function r35GrahaDrishti(i,sign){
 if(!Number.isInteger(sign)||sign<0||sign>11||!Number.isInteger(i)||i<0||i>6)return null;
 return [6,...({4:[3,7],5:[4,8],6:[2,9]}[i]||[])].map(a=>(sign+a)%12).sort((a,b)=>a-b);
}
function r35RashiDrishti(sign){
 if(!Number.isInteger(sign)||sign<0||sign>11)return null;
 return Array.from({length:12},(_,i)=>i).filter(j=>j!==sign&&(sign%3===2?j%3===2:j%3===1-sign%3&&![1,11].includes(r34Mod(j-sign,12))));
}
// BPHS ch.27.1,7 & Raman ex.3,14–15,52. Longitudes are sidereal;
// angular axes are geometric ASC/MC and antipodes, NOT whole-sign cusps.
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
function r38Yoga(v,asc,spd=[],mercury=0,gajaMode=0,kemaMode=0,labels){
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
 const effect=(ids)=>ids.flatMap(i=>[...impair(i),...(afflicted(i).length?['Malefik eşliği']:[])].map(x=>labels.name(i)+': '+x));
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
 }else add('GajaKesari','Gaja Kesari','Diğer',gStatus,[5,...supporters,...unknown],[(angleMoon?'Ay açısı var':'Ay açısı yok')+', '+(angleAsc?'Lagna açısı var':'Lagna açısı yok'),supporters.length?'Olumlu destek: '+supporters.map(labels.name).join(', '):unknown.length?'Destek doğası belirsiz':'Olumlu destek yok',...jBad],gajaMode?'BPHS 36.3–4 (Santhanam)':'Rao §11.6');
 for(const [i,n] of [[4,'Ruchaka'],[2,'Bhadra'],[5,'Hamsa'],[3,'Malavya'],[6,'Sasa']]){
  const ok=r38Kendra(s[i],a)&&(dignity[i].own||dignity[i].ex),warn=effect([i]);
  // Text distinguishes geometric formation from magnitude; not blanket cancellation.
  add(n,n,'Mahapurusha',!ok?'Yok':comb[i].combust===null?'Belirsiz':warn.length?'Zayıflatıcı var':'Oluşum',[i],['Ev '+house(i)+' · '+labels.signs[s[i]],...(ok?warn:[])],'Phaladeepika 6.1; Rao §11.4');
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

