function timeLordScreen(J,T,asc,sect,lots){
  if(![J,T].every(Number.isFinite)||T<J)return note("Hedef doğumdan önce; zaman lordu hesaplanmaz.");
  if(birthTimeStatus(p.birthTimeStatus)==="Bilinmiyor")return note("Doğum saati bilinmiyor; ASC, sekt ve lotlara bağlı zaman lordları hesaplanmaz.");
  let s="";
  if(birthTimeUncertain(p.birthTimeStatus))s+=note("Doğum saati yaklaşık veya belirtilmemiş: aşağıdaki zaman lordları geçici sonuçlardır.");
  s+=para("Hedef: "+stampUTC(T)+" UTC · "+esc(p.z)+" zodyak. Dönemler başlangıç dahil, bitiş hariçtir.");
  const signLord=i=>signNames[i]+" / "+names[rulers[i]];
  const displayLord=i=>i===10?"Kuzey Ay Düğümü":i===11?"Güney Ay Düğümü":body(i);
  const activeMark=(v,i)=>v===i?"★ Etkin":"";
  const prof=tlProfections(J,T,p.date,asc);
  s+=head("Yıllık ve aylık profeksiyonlar");
  if(!prof)s+=note("Yıllık profeksiyon için geçerli yükselen ve doğum tarihi gerekir.");
  else{
    const m=prof.months[prof.active];
    s+=head("Yıllık profeksiyon · "+signLord(prof.i))+
      para("Tamamlanan yaş "+prof.age+" · yaşamın "+(prof.age+1)+". yılı · "+prof.house+". tam burç evi. "+stampUTC(prof.start)+" — "+stampUTC(prof.end)+" UTC.")+
      para("Başlangıç, doğum tarihinin sabit doğum UTC farkıyla yıllık dönümü (29 Şubat, artık olmayan yılda 1 Mart). Tam burç sayımı; seçili çizim ev sisteminden bağımsızdır. Natal haritada Astrolojik Göstergeler → Profeksiyon · tam burç evleri grubundan yıllık ve aylık yayı açabilirsiniz.")+
      head("Aylık profeksiyon · "+signLord(m.i))+
      para("Aylık model: yıllık dönüm aralığını 12 eşit parçaya ayırır; bir ayda bir burç. Valens/Paulus işaret sayımı; başlangıç tarihlerinin bu eşit bölümü modern uygulama seçimidir, lunasyon veya Güneş burç giriş hesabı değildir.")+
      '<div id="tlProfections">'+table(["Ay","Tam burç evi","Burç","Yönetici","Başlangıç UTC","Bitiş UTC","Hedef"],prof.months.map((v,i)=>[v.num,v.house,signNames[v.i],body(rulers[v.i]),stampUTC(v.start),stampUTC(v.end),activeMark(prof.active,i)]))+"</div>";
  }
  s+=head("Firdaria")+box(choose("firdarNodes","Gece düğüm sırası",["Ebû Ma‘şer · Merkür’den sonra (70–75)","Alternatif · Mars’tan sonra (39–44)"]));
  const mode=[0,1].includes(cfg.firdarNodes)?cfg.firdarNodes:0;
  const f=tlFirdaria(J,T,sect,mode);
  if(!f)s+=note("Sekt belirlenemedi; Firdaria hesaplanamaz.");
  else{
    const row=f.rows[f.active],sub=row.parts[f.sub];
    s+=para((sect===1?"Gündüz":"Gece")+" · "+(sect===0&&mode===1?"Mars sonrası düğümler (alternatif)":"Ebû Ma‘şer · düğümler sonda")+
      " · 365,2422 gün/yıl · "+(f.cycle+1)+". döngü. "+(f.cycle?"75 yıl sonrası tekrar yazılım uzatmasıdır.":""));
    s+=head("Etkin: "+displayLord(row.i)+(sub?" / "+displayLord(sub.i):" · alt dönem yok"));
    s+='<div id="tlFirdaria">'+table(["Ana yönetici","Döngü yılı","Başlangıç UTC","Bitiş UTC","Hedef"],f.rows.map((v,i)=>[displayLord(v.i),(v.age-f.cycle*75)+"–"+(v.endAge-f.cycle*75),stampUTC(v.start),stampUTC(v.end),activeMark(f.active,i)]))+"</div>";
    s+=head("Firdaria alt dönemleri")+para("Ana gezegenin süresi yedi eşit parçadır. İlk alt yönetici kendisi, sonraki alt yöneticiler Kalde sırasındaki gezegenlerdir. Düğümler alt dönem almaz ve diğer alt dönemlere katılmaz.");
    s+='<div id="tlFirdariaSub">'+table(["Ana","Alt","Başlangıç UTC","Bitiş UTC","Hedef"],f.rows.flatMap((v,i)=>v.parts.length?v.parts.map((q,j)=>[displayLord(v.i),displayLord(q.i),stampUTC(q.start),stampUTC(q.end),i===f.active?activeMark(f.sub,j):""]):[[displayLord(v.i),"Alt dönem yok",stampUTC(v.start),stampUTC(v.end),activeMark(f.active,i)]]))+"</div>";
  }
  s+=head("Zodiacal Releasing · L1–L4")+box(choose("zr","Başlangıç noktası",["Şans · Valens","Ruh · Valens","Eros · modern genişletme"]));
  const kind=[0,1,2].includes(cfg.zr)?cfg.zr:0,root=tlZRRoot(lots,kind);
  if(!root)return s+note("Geçerli Şans ve seçilen lot konumu bulunamadı.");
  const context=JSON.stringify([J,T,p.z,p.engine,kind,root.i,root.fortune,root.raw]);
  if(cfg.zrContext!==context){cfg.zrContext=context;for(let l=1;l<=3;l++)delete cfg["zrLevel"+l];}
  const zr=tlZRLevels(J,T,root,[cfg.zrLevel1,cfg.zrLevel2,cfg.zrLevel3]);
  if(!zr)return s+note("Zodiacal Releasing dönemleri belirlenemedi.");
  const originLabel=["Şans","Ruh","Eros"][kind];
  s+=para(originLabel+" · natal "+signNames[root.raw]+" · hesap başlangıcı "+signNames[root.i]+
    (root.shifted?" (Şans ve Ruh aynı burç: Valens IV.4 gereği Ruh başlangıcı bir burç ileri alınır; natal lot değişmez).":"."));
  s+=para("Valens: 360 gün/yıl, 30 gün/ay, L3 birimi 2,5 gün, L4 birimi 5 saat. Alt düzey 12 burcu bitirirse karşıt burçtan devam eder (bağ çözülmesi). Üst dönem sonunda kesilir."+
    (kind===2?" Eros Valens IV.4'teki iki temel lotun dışındaki modern kullanım seçeneğidir.":"")+
    (zr.cycle?" 211 yıllık ilk toplamın ötesini tekrar etmek yazılım uzatmasıdır.":""));
  const chain=[];
  s+='<div id="tlZR">';
  for(let l=0;l<4;l++){
    const {rows,active,chosen}=zr.levels[l];const picked=rows[chosen];chain.push(signNames[picked.i]);
    s+=head("L"+(l+1)+" · "+chain.join(" → "))+ (l<3?choose("zrLevel"+(l+1),"Alt dönemleri aç",["Hedef tarih / ilk dönem",...rows.map(v=>signNames[v.i]+" · "+stampUTC(v.start))]):"");
    if(active<0)s+=para("Açılan üst dönem hedef tarihi içermiyor.");
    s+='<div class="zrTable">'+table(["Burç","Yönetici","Şans’a göre ev","Başlangıç UTC","Bitiş UTC","Durum"],rows.map((v,i)=>{
      const h=tlFortuneHouse(v.i,root.fortune);
      return [signNames[v.i],body(rulers[v.i]),h+([1,4,7,10].includes(h)?" · açısal":""),stampUTC(v.start),stampUTC(v.end),[activeMark(active,i),v.bond?"Bağ çözülmesi":v.opposite?"Karşıt burç":"",v.cut?"Üst sınır":"",i===chosen&&l<3?"Açık":""].filter(Boolean).join(" · ")];
    }))+"</div>";
  }
  s+="</div>";
  return s;
}

// R34 screen adapter: independent Vedik ayanamsha; only classical grahas,
// Rahu/Ketu and Lagna in the divisional chart. Avoid Ceres/Ketu index collision.
const R34_VI=[0,1,4,2,5,3,6,10,11,29];
const R34_VN=["Sun","Moon","Mars","Mercury","Jupiter","Venus","Saturn","Rahu","Ketu","Ascendant"];
function r34Nm(i){return i===10?"Rahu":i===11?"Ketu":names[i];}
function r34House(x,asc){const a=r34Sign(x),b=r34Sign(asc);return a===null||b===null?"—":r34Mod(a-b,12)+1;}
function r34Pos(x){
 const s=r34Sign(x);if(s===null)return "—";
 // Do not round across an actual nakshatra / varga border.
 const z=Math.max(0,Math.min(107999,Math.floor((x-s*30)*3600)));
 return signNames[s]+" "+Math.floor(z/3600)+"° "+pad(Math.floor(z/60)%60)+"′ "+pad(z%60)+"″";
}
// Nominal guide boundaries use integer arcseconds, rather than truncating
// a binary floating approximation to e.g. 3°20′ as 3°19′59″.
function r34PadaLabel(index){
 const v=index*12000,s=Math.floor(v/108000),z=v%108000;
 return signNames[s]+" "+Math.floor(z/3600)+"° "+pad(Math.floor(z/60)%60)+"′ 00″";
}
function r34Circular(W,d){
 // Use local classical glyphs and options. The shared svgLayers adapter merges
 // global Western aspect/layer options and cannot be used for a Varga chart.
 const n=names.slice(),g=glyph.slice(),c=colors.slice();
 n[10]="Rahu";n[11]="Ketu";g[11]="☋";c[11]="#704eb1";
 return ringSvg({layers:[{name:"D"+d+" · Vedik",v:W}],list:range(7).concat([10,11]),glyph:g,names:n,signs,element,colors:c,aspect:false,orb:0,labels:true,rounded:false,view:{retro:false}});
}
function r34Grid(res,asc,d){
 const sa=r34Sign(asc),rows=range(12).map(s=>{
  const list=R34_VI.map((i,k)=>({i,v:res[i]})).filter(q=>q.v?.sign===s);
  return '<div style="border:1px solid #aab6cc;border-radius:4px;padding:7px;min-height:64px"><b>'+signNames[s]+(sa!==null?' · '+(r34Mod(s-sa,12)+1)+'. ev':'')+'</b>'+list.map(q=>'<div style="font-size:12px;color:'+(q.i===11?'#704eb1':colors[q.i]||'#38547a')+'">'+esc(r34Nm(q.i))+' '+(Math.floor(q.v.degree*1e4)/1e4).toFixed(4).replace(".",",")+'°</div>').join("")+'</div>';
 });
 return '<div id="r34VargaChart" style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px">'+rows.join("")+'</div>';
}
// R35 · explicit Rao/Parasara AV tables (ch.12 tables 19–26), source order
// Sun, Moon, Mars, Mercury, Jupiter, Venus, Saturn, Lagna.
// Offsets are 1-based inclusive houses, never ecliptic degrees.
// R35 · shared auditable calculations, separate views; native source profiles.
function r35AVScreen(V){
 const occupancy=cfg.r35AVOccupancy===1?1:0,view=Number.isInteger(cfg.r35AVView)&&cfg.r35AVView>=0&&cfg.r35AVView<=3?cfg.r35AVView:0,selected=Number.isInteger(cfg.r35AVBody)&&cfg.r35AVBody>=0&&cfg.r35AVBody<8?cfg.r35AVBody:0;
 const a=r35Ashtakavarga(R35_AV_IDS.map(i=>V[i]),occupancy),nm=R35_AV_IDS.map(r34Nm);
 if(!a)return note("Ashtakavarga katkılarının tamamı doğrulanamadı. Eksik veya toplamı tutmayan tablo gösterilmez.");
 let s=box(choose("r35AVView","Görünüm",["BAV / SAV özeti","PAV kaynak katkıları","Shodhana indirgemeleri","Pinda"]));
 s+=para("Rao · §12.2–7 (BPHS 66–69 geleneği). D1 burçları. 1 = olumlu katkı (rekha), 0 = katkı yok (bindu); diğer kitaplarda işaret adları ters olabilir. Rahu/Ketu katkı tablosu yok.");
 if(view===0){
  s+='<div id="r35AVSummary">'+head("Bhinna ve Sarva Ashtakavarga")+para("Ham 7 gezegen BAV toplamı: "+r35Sum(a.sav)+" / 337 · Lagna 49 ayrı, SAV içine katılmaz.")+table(["Burç","Ev",...nm,"SAV"],[...signNames.map((n,k)=>[n,r34House(k*30,V[29]),...a.bav.map(row=>row[k]),a.sav[k]+bar(a.sav[k]*2)]),["Toplam","—",...a.totals,r35Sum(a.sav)]])+'</div>';
 }
 if(view===1){
  s+=box(choose("r35AVBody","Hedef",nm));
  const rows=a.pav[selected];
  s+='<div id="r35PAV">'+head(nm[selected]+" · Prastara Ashtakavarga")+table(["Kaynak",...signNames,"Toplam"],[...rows.map((row,k)=>[nm[k]+" · "+signNames[a.signs[k]],...row,r35Sum(row)]),["BAV",...a.bav[selected],a.totals[selected]]])+'</div>';
 }
 if(view===2||view===3){
  s+=box(choose("r35AVOccupancy","İndirgemede dolu burç",["7 klasik gezegen (metin kuralı)","7 gezegen + Lagna (Rao örnek 22 uyumu)"]));
  s+=para("Sadece indirgeme için: "+(occupancy?"Lagna da dolu sayılır.":"Yalnız klasik 7 gezegen doluluk oluşturur.")+" Ham BAV/SAV değişmez. Rahu/Ketu ve dış gezegenler dahil değil.");
 }
 if(view===2){
  s+=box(choose("r35AVBody","Hedef",nm));
  s+='<div id="r35Shodhana">'+head(nm[selected]+" · Trikona → Ekadhipatya")+table(["Burç","Dolu","BAV","Trikona","SoAV"],signNames.map((n,k)=>[n,a.occupied[k]?"Evet":"Hayır",a.bav[selected][k],a.trikona[selected][k],a.reduced[selected][k]]))+'</div>'+para("Üçlülerde minimum çıkarılır. Ortak yöneticilikte, sıfır veya iki dolu burç varsa değişiklik yok; iki boş pozitif burçta eşitse sıfır, farklıysa düşük sayı; bir dolu burçta boş değer düşük/eşitse sıfır, yüksekse dolu değeri.");
 }
 if(view===3){
  s+='<div id="r35Pinda">'+head("Sodhya Pinda · 7 klasik gezegen")+table(["Gezegen","Rashi Pinda","Graha Pinda","Toplam"],a.pindas.slice(0,7).map((q,i)=>[nm[i],q.rasi,q.graha,q.total]))+para("Rashi çarpanları (Koç→Balık): "+R35_RASI_MULT.join(", ")+". Graha çarpanları (Güneş→Satürn): "+R35_GRAHA_MULT.join(", ")+".")+'</div>'+note("Rao Tablo 28–29 çarpanları uygulanır. Alıştırma 22'nin yayımlanmış Rashi Pinda satırlarında aritmetik tutarsızlık bulunmuştur; basılı sonuçlara zorla eşitlenmez.");
 }
 return s;
}
function r35DrishtiScreen(V){
 const ids=[0,1,4,2,5,3,6,10,11],mode=cfg.r35Drishti===1?1:0,asc=r34Sign(V[29]);
 let s=box(choose("r35Drishti","Bakış sistemi",["Graha · tam gezegen bakışı","Rashi · burç bakışı"]));
 s+=para(mode?"BPHS 8, Rao §10.3 · öncü–sabit (komşu hariç), değişken–değişken. Karşılıklıdır.":"Rao §10.2 · yedi klasik gezegen 7.; Mars 4/8, Jüpiter 5/9, Satürn 3/10. Yönlüdür; hassas boylam gücü/Drik Bala veya Batı orb açısı değildir. Düğümlerin graha bakışı bu profilde hesaplanmaz.");
 return s+'<div id="r35Drishti">'+table(["Gösterge","Kaynak burç","Bakılan burçlar","Evler","Bakılan cisimler"],ids.map(i=>{
  const z=r34Sign(V[i]),d=mode?r35RashiDrishti(z):r35GrahaDrishti(i,z);
  return [r34Nm(i),z===null?"—":signNames[z],d?d.map(j=>signNames[j]).join(", "):"—",d&&asc!==null?d.map(j=>r34Mod(j-asc,12)+1).join(", "):"—",d?ids.filter(j=>d.includes(r34Sign(V[j]))).map(r34Nm).join(", ")||"—":"—"];
 }))+'</div>';
}
// R36 — Raman, Graha and Bhava Balas: source-specific, no unverified total.
// Body order Su Mo Ma Me Ju Ve Sa. All longitudes valid [0,360), never coerce missing.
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
// Ancient count calibrated by Raman Article 63 and independently his 1918 example.
const R36_EPOCH=2388478.5; // 1827-05-02 midnight UTC (verified below by tests)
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
function r36KalaAt(J,v,engine,profile,mercury){
 if(!r36Valid(v)||!Number.isFinite(J))return null;
 let sun=null,trop=null,solar=null;const lon=Number(profile.lon),lat=Number(profile.lat);
 if(Number.isFinite(lon)&&Math.abs(lon)<=180){
  try{const eq=checkedEphemeris(J,0,engine,2048),H=r36Signed(sw.swe_sidtime(J)*15+lon-eq[0]);sun={H,values:r36Nathonnata(H)};}catch{}
 }
 try{trop=R36_IDS.map(i=>checkedEphemeris(J,i,engine)[0]);}catch{}
 if(Number.isFinite(lat)&&Math.abs(lat)<90&&Number.isFinite(lon)&&Math.abs(lon)<=180){
  try{const offset=r31Offset(profile.date,profile.zone);const h=r31HoursAt(J,engine,lon,lat,offset);if(h)solar={...r36SolarTime(J,h.day,offset),day:h.day};}catch{}
 }
 const k={sun,trop,ayana:r36Ayana(trop),solar,paksha:r36Paksha(v,mercury),wars:r36WarCandidates(v)};
 return {...k,totals:r36KalaTotals(k)};
}

// R37: Raman / Sripati classical mean-table & disc-diameter profile.
// Consistent mean daily motions reconstructed from Tables IV–IX (degrees/day).
// Order Sun, Mars, Jupiter, Saturn, Mercury-Seeghra, Venus-Seeghra.
const R37_EPOCH=2415020.5-76/360; // 1900-01-01 00:00 Ujjain local mean time (76 E).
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
function r37StrengthAt(J,v,asc,mc,engine,profile,mercury,extended=false){
 if(!r36Valid(v)||!Number.isFinite(J)||![0,1].includes(engine)||![0,1,2].includes(mercury)||!profile||typeof profile!=="object")return null;
 const sthana=r36Sthana(v,asc,mc),k=r36KalaAt(J,v,engine,profile,mercury),kala=r37Kala(v,sthana,k),cheshta=r37CheshtaAt(J,v),drik=r36Drik(v,mercury);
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
function r37Unknown(profile){return !profile||profile.birthTimeStatus!=="Biliniyor"||birthTimeUncertain(profile.birthTimeStatus);}

// R39 · Bhava Bala — Raman IX §§124–133, Jain VIII. Separate from planet Drik.
const R39_TYPES=['Nara (insan)','Jalachara (su)','Chatushpada (dört ayaklı)','Keeta (Akrep)'];
const R39_ZERO=[7,10,4,1],R39_WEIGHTS=[.25,.25,.25,1,1,.25,.25];
// A tiny negative difference can round to 360 in binary floating point.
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
function r39BhavaScreen(V,mc,J,mercury,extended){
 const v=R36_IDS.map(i=>V[i]),nm=R36_IDS.map(r34Nm),fmt=x=>Number.isFinite(x)?x.toFixed(3):"—";
 let s=head("Bhava Bala · Ev gücü")+para("B. V. Raman IX §124–133; V. P. Jain VIII. 12 evin gerçek sideral Sripati merkezleri hesaplanır. Bu hesap, ana haritanın ev sisteminden bağımsızdır. 60 Virupa = 1 Rupa.");
 if(r37Unknown(p))return s+note("Ev güçleri için kesin doğum zamanı gerekli.");
 const geom=r39Madhya(V[29],mc);
 if(!geom)return s+note("Sripati eksen geometrisi geçersiz veya eksik. Ev güçleri hesaplanamaz.");
 const f=r37StrengthAt(J,v,V[29],mc,E2,p,mercury,extended),r=r39Bhava(v,V[29],mc,f?.result?.map(x=>x.total));
 if(!r)return s+note("Yedi klasik gezegenin konumları doğrulanamadı.");
 s+='<div id="r39Bhava">'+table(["Ev","Bhava-madhya","Sandhi (başlangıç)","Yönetici","Yönetici gücü","Yön gücü","Açı gücü","Toplam Virupa","Rupa","Sıra"],r.rows.map(x=>[x.house,r34Pos(x.mid),r34Pos(x.start),nm[x.lord],fmt(x.lordBala),fmt(x.dig),fmt(x.drik),fmt(x.total),fmt(x.rupa),x.rank??"—"]))+'</div>';
 if(!r.complete)s+=note("Tam Bhava Bala ve sıralama kapalı: "+(f?.why?.length?f.why.join(" · "):"Açı veya yönetici gücü belirsiz")+". Bağımsız bileşenler gösterilir; eksik değer sıfır sayılmaz.");
 if(f?.result&&!f.cheshta.era)s+=note("Shadbala klasik tablo uzatımı açık; 1800–2100 için yayımlanmış tam kapsam kabulü yok.");
 s+= '<details class="rcNotes" id="r39Drik"><summary>Ev açı gücü ve yön ayrıntıları</summary>'+table(["Ev","Burç türü",...nm,"Olumlu","Olumsuz","Net"],r.rows.map(x=>[x.house,R39_TYPES[x.type],...x.aspects.map(fmt),fmt(x.positive),fmt(x.negative),fmt(x.drik)]))+'</details>';
 s+=para("Ev yön gücü: insan/su/dört ayaklı/Akrep sınıfı, ev başına 10 Virupa. Yönetici, ev merkezinin bulunduğu burcun klasik yöneticisidir. Ev açı gücünde Merkür ve Jüpiter tam, diğerleri (özel açılar dahil) dörtte bir ağırlıkla alınır. Merkür yalnız ev açısında daima olumlu; yönetici Shadbala hesabında seçilen Merkür doğası aynen korunur. Ay büyüyen/küçülen; tam kavuşum/karşıtlıkta sıfır dışı katkı belirsiz.");
 return s+para("Sıra yalnız eksiksiz ve yuvarlanmamış ev toplamlarıyla hesaplanır. Bu geleneksel nicel güç göstergesidir; gerçekleşecek olay veya başarı garantisi değildir.");
}

// R41 — Raman X §§136–139 and Jain IX. Same Uchcha and five-planet Cheshta
// as existing Raman/Sripati calculations; luminary values are Ishta/Kashta ONLY.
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
function r41At(J,v,engine,profile,extended=false){
 const fail=reason=>({ok:false,reason,rows:null});
 if(!Number.isFinite(J)||![0,1].includes(engine)||!r36Valid(v))return fail('Yedi gezegen boylamı veya efemeris girdisi eksik/geçersiz.');
 if(r37Unknown(profile))return fail('Kesin doğum zamanı gerekli; yaklaşık referans anı kesin Phala değeri olarak sunulmaz.');
 const model=r37CheshtaAt(J,v);
 if(!model)return fail('Klasik hareket modeli 1800–2100 tarih aralığı dışında.');
 if(!model.era&&extended!==true)return fail('1900–2000 dışındaki klasik model uzatımı için açık seçim gerekli.');
 let tropSun=null;
 try{const q=checkedEphemeris(J,0,engine,0);tropSun=r34Valid(q[0])?q[0]:null;}catch{}
 if(tropSun===null)return fail('Seçilen efemeriste tropikal Güneş boylamı doğrulanamadı.');
 const out=r41FromInputs(v,tropSun,model.values);
 if(!out)return fail('Uchcha/Cheshta verisi eksik veya 0–60 Virupa aralığı dışında; toplam uydurulmaz.');
 return {ok:true,...out,model,extended:!model.era};
}
const r41ScreenFmt=x=>Number.isFinite(x)?x.toFixed(3):"—";
const r41Cmp=x=>x.comparison===0?"Eşit":x.comparison>0?"Ishta > Kashta":"Kashta > Ishta";
function r41ExtentChoice(){
 return box(choose("r37Extended","Klasik tablo kapsamı",["1900–2000 · varsayılan kaynak dönemi","1800–2100 · açık klasik uzatım"]));
}
function r41Screen(V,J){
 let s=head("Ishta Phala / Kashta Phala · 0–60 Virupa")+para("Raman X §§136–139 (örnek 60–63) · Jain IX, s.62–64. Ishta = √(Uchcha × Cheshta); Kashta = √((60 − Uchcha) × (60 − Cheshta)).")+r41ExtentChoice();
 s+=para("Bu iki geleneksel gösterge ayrı ayrı hesaplanır; toplamları zorunlu olarak 60 değildir. Yüzde, olay olasılığı veya kesin öngörü olarak kullanılmaz. Rahu ve Ketu bu yedi-klasik-gezegen modelinde yoktur.");
 const v=R36_IDS.map(i=>V[i]),q=r41At(J,v,E2,p,cfg.r37Extended===1),fmt=r41ScreenFmt,nm=R36_IDS.map(r34Nm);
 if(!q.ok)return s+note(q.reason);
 if(q.extended)s+=note("Açık klasik uzatım · 1900–2000 dışı; bu dönem gerçek yayımlanmış örneklerle bütünüyle kabul edilmemiştir.");
 s+='<div id="r41Phala">'+table(["Gezegen","Uchcha","Cheshta (Phala)","Ishta Phala","Kashta Phala","Fark I − K","Karşılaştırma"],q.rows.map((x,i)=>[nm[i],fmt(x.uchcha),fmt(x.cheshta),fmt(x.ishta),fmt(x.kashta),fmt(x.excess),r41Cmp(x)]))+'</div>';
 s+='<details class="rcNotes" id="r41Luminaries"><summary>Güneş ve Ay · özel Cheshta hesabı</summary>'+table(["Gösterge","Boylam / ayırma","Kendra","Virupa"],[[nm[0],"Tropikal Güneş "+deg(q.tropSun)+" + 90°",deg(q.sunKendra),fmt(q.sun)],[nm[1],"Sideral Ay − Güneş (kısa yay)",deg(q.moonKendra),fmt(q.moon)]])+para("Yedi gezegenin Uchcha Bala değeri seçili sideral D1 boylamından; Mars, Merkür, Jüpiter, Venüs ve Satürn Cheshta değeri mevcut Raman/Sripati 1900 ortalama hareket modelinden alınır. Güneş ve Ay'ın burada kullanılan özel Phala değeri Shadbala toplamına EKLENMEZ.")+'</details>';
 return s+para("Evler, ASC ve MC bu konumsal Phala hesabına girmez. Merkür doğası, Kala, Yuddha veya Bhava puanı gerekmez. Yalnız hesap göstergesidir; Dasha/Bhukti olay hükmü, Shadbala toplamı veya sağlık/başarı olasılığı değildir.")+para('Kaynaklar: <a href="https://astrojyotish.info/pdf/graha-bhava-balas.pdf#page=107" target="_blank" rel="noopener noreferrer">B. V. Raman, Graha and Bhava Balas, X</a> · <a href="https://pdfcoffee.com/jyotishtext-book-for-shadbala-and-bhavabalavp-jain-pdf-free.html" target="_blank" rel="noopener noreferrer">V. P. Jain, bölüm IX</a>.');
}
function r41Dasha(V,J,levels){
 if(!Array.isArray(levels)||levels.length!==5)return "";
 const q=r41At(J,R36_IDS.map(i=>V[i]),E2,p,cfg.r37Extended===1),fmt=r41ScreenFmt;
 let s='<details id="r41Dasha" class="rcNotes"><summary>Seçili dönem yöneticileri · Ishta / Kashta Phala</summary>'+r41ExtentChoice()+para("Natal göstergeler; seçili dal, hedef zamanda etkin olmayan dönem de olabilir. Dönem tarihleri veya sonuçları bu puanla değiştirilmez.");
 if(!q.ok)return s+note(q.reason)+'</details>';
 if(q.extended)s+=note("Açık klasik tablo uzatımı; tüm tarihlerde kaynak kabulü yok.");
 const labels=["Mahadasha","Antardasha","Pratyantardasha","Sookshma","Prana"];
 s+=table(["Düzey","Yönetici","Ishta","Kashta","Fark"],levels.map(({chosen},i)=>{
  const k=chosen?.k,j=R41_DASHA_TO_STRENGTH[k],r=Number.isInteger(j)?q.rows[j]:null;
  return [labels[i],R34_LORDS[k]??"—",r?fmt(r.ishta):"—",r?fmt(r.kashta):"—",r?fmt(r.excess):"—"];
 }));
 return s+para("Rahu/Ketu için —: bu kaynak profili kapsamında hesaplanmaz. Aynı natal Phala motoru Shadbala → Ishta/Kashta görünümünde ayrıntılıdır.")+'</details>';
}

function r37ShadbalaScreen(V,mc,J){
 const v=R36_IDS.map(i=>V[i]),q=r36Sthana(v,V[29],mc),fmt=x=>Number.isFinite(x)?x.toFixed(3):"—",nm=R36_IDS.map(r34Nm);
 if(!q)return note("Shadbala bileşenleri için gereken gezegen konumları eksik.");
 const view=[0,1,2,3,4,5,6,7].includes(cfg.r36View)?cfg.r36View:0,mercury=[1,2].includes(cfg.r36Mercury)?cfg.r36Mercury:0;
 let s=head("Shadbala · Raman / Sripati profili (Virupa)")+para("60 Virupa = 1 Rupa. B. V. Raman, Graha and Bhava Balas, böl. III–X. Parashara'nın farklı katsayıları bu yöntemle karıştırılmaz.")
 +box(choose("r36View","Görünüm",["Sthana / Dig / Naisargika","Yedi Varga ayrıntısı","Kala (zaman)","Drik (yönlü açı)","Cheshta (hareket)","Shadbala toplamı","Bhava Bala (12 ev gücü)","Ishta / Kashta Phala"]));
 if(view===7)return s+r41Screen(V,J);
 if(!r34Valid(V[29]))return s+note("Geçerli kesin Lagna olmadan ev temelli hesap üretilmez. Ishta / Kashta Phala görünümü ev ekseni kullanmaz.");
 if(view===0){
  s+='<div id="r35Strength">'+table(["Gezegen","Uchcha","Saptavargaja","Ojayugma","Kendra","Drekkana","Sthana","Dig","Naisargika"],q.map((x,i)=>[nm[i],fmt(x.uchcha),fmt(x.saptavargaja),fmt(x.ojayugma),fmt(x.kendra),fmt(x.drekkana),fmt(x.sthana),fmt(x.dig),fmt(x.naisargika)]))+'</div>';
  s+=para("Sthana = beş konumsal bileşenin toplamı. Kendra tam burçtan; Dig gerçek sideral ASC/MC ve karşıt eksenlerden bulunur.");
 }
 if(view===1){
  const k=Number.isInteger(cfg.r36Body)&&cfg.r36Body>=0&&cfg.r36Body<7?cfg.r36Body:0,rel=r36Relations(v);
  s+=box(choose("r36Body","Gezegen",nm))+'<div id="r36Vargas">'+table(["Varga","Burç","Yönetici","İlişki","Virupa"],q[k].parts.map(x=>["D"+x.n,signNames[x.sign],nm[x.lord],x.relation,fmt(x.score)]))+para("Saptavargaja: "+fmt(q[k].saptavargaja))+'</div>';
  s+=table(["Diğer gezegen","Doğal","Geçici","Birleşik"],rel[k].flatMap((x,i)=>x?[[nm[i],x.natural,x.temp,x.combined]]:[]))+para("Geçici dostluk D1'de göreli 2,3,4,10,11,12. Birleşik ilişki doğal ve geçici puanın toplamı. Raman burç temelli Moolatrikona (yalnız D1): 45; kendi burcu 30; büyük dost/dost/nötr/düşman/büyük düşman 22,5/15/7,5/3,75/1,875.");
 }
 if([2,3,5,6].includes(view))s+=box(choose("r36Mercury","Merkür doğası (kaynakta eşlik koşulu)",["Belirlenmedi · bağımlı değerler boş","Olumlu · kullanıcı seçimi","Olumsuz · kullanıcı seçimi"]));
 if(view===2){
  const k=r37Kala(v,q,r36KalaAt(J,v,E2,p,mercury));
  if(!k)return s+note("Kala verileri eksik.");
  const z=k.solar;
  if(z)s+=para("Güneş doğuşu "+stampUTC(z.day.rise)+" UTC · batış "+stampUTC(z.day.set)+" UTC · "+(z.isDay?"gündüz":"gece")+" "+(z.third+1)+". bölüm · Hora "+(z.horaIndex===null?"—":z.horaIndex+1)+" · Ahargana "+(z.A??"—")+".");
  else s+=note("Yerel doğuş/batış sınırları doğrulanamadı; ilgili puanlar boş. Kutup bölgelerinde sahte güneş doğuşu veya 12 saatlik gün kullanılmaz.");
  if(k.sun)s+=para("Güneş görünür saat açısı: "+fmt(k.sun.H)+"° · Nathonnata yerel görünür güneş zamanı.");
  s+='<div id="r36Kala">'+table(["Gezegen","Nathonnata","Paksha","Tribhaga","Abda","Masa","Vara","Hora","Ayana","Yuddha","Kala (Virupa)"],nm.map((n,i)=>[n,fmt(k.sun?.values[i]),fmt(k.paksha?.values[i]),fmt(z?.tribhaga[i]),fmt(z?.abda?.[i]),fmt(z?.masa?.[i]),fmt(z?.vara?.[i]),fmt(z?.hora?.[i]),fmt(k.ayana?.[i]?.bala),fmt(k.war?.values[i]),fmt(k.totals?.[i])]))+'</div>';
  s+=para("Hora: doğuştan eşit 60 dakikalık saatler (R31 eşit olmayan gezegen saatleri değildir). Abda/Masa: 360/30 günlük Raman Ahargana, 02.05.1827 epoku. Ayana: tropikal boylamdan klasik 15° Kranti tablosu, göksel enlem dikkate alınmaz. Paksha Ay eşiği 84° dâhil / 276° hariç; Ay puanı iki kat.");
  if(k.war?.pairs.length){
   s+='<div id="r37War">'+head("Yuddha · gezegen savaşı")+table(["Çift","Boylam farkı","Disk farkı (yay saniyesi)","Galip","Kazanç / kayıp","Durum"],k.war.pairs.map(x=>[nm[x.i]+"–"+nm[x.j],fmt(x.distance)+"°",fmt(x.diameter),x.winner===null?"—":nm[x.winner],x.delta===null?"—":"+"+fmt(x.delta)+" / −"+fmt(x.delta),x.reason??"Raman / Jain"]))+'</div>';
   s+=para("Beş klasik gezegen; boylam farkı 1°’den küçük. Sthana + Dig + Kala (Hora’ya kadar) farkı / klasik disk çapı farkı. Ayana hariç. Küçük boylamlı galibe eklenir, diğerinden aynı miktar çıkarılır.");
   if(!k.war.complete)s+=note("Savaş sonucu belirsiz: Kala ve tam Shadbala toplamı kapalı.");
  }
  else s+=para("Beş klasik savaş gezegeni arasında 1°'den küçük boylam teması yok; Yuddha düzeltmesi sıfır.");
  if(!k.totals)s+=note("Kala toplamı için tüm zaman bileşenleri, açık Merkür doğası ve çözülmüş Yuddha gerekir.");
  else s+=para("Kala toplamı yalnız bu açık Merkür doğası ve dokuz eksiksiz bileşen için geçerlidir; tam Shadbala değildir.");
 }
 if(view===3){
  const d=r36Drik(v,mercury);
  s+='<div id="r36Drik">'+table(["Hedef / Kaynak",...nm,"Drik (Σ / 4)"],d.matrix.map((row,i)=>[nm[i],...row.map((x,j)=>i===j?"—":fmt(x)),fmt(d.values[i])]))+'</div>';
  s+=para("Satırlar etkilenen, sütunlar etkileyen gezegenlerdir. Hedef − kaynak boylamı, 0–360°; Sripati parça fonksiyonu ve özel Mars/Jüpiter/Satürn ekleri. Olumlu/olumsuz yönlü puanlar / 4. Ay doğası burada büyüyen/küçülen (tam kavuşum/karşıtlıkta belirsiz). Batı açı orbu değildir.");
 }
 if(view===4){
  const c=r37CheshtaAt(J,v);
  s+=head("Kişisel Cheshta · kaynak ortalama hareket modeli");
  if(c){
   s+='<div id="r37PersonalCheshta">'+table(["Gezegen","Gerçek","Ortalama","Seeghrochcha","Kendra","Virupa"],c.rows.map((x,i)=>[nm[i],fmt(x.real),fmt(x.mean),fmt(x.see),fmt(x.kendra),x.notApplicable?"— (toplama 0)":fmt(x.bala)]))+'</div>';
   s+=para("76° doğu Ujjain yerel ortalama gece yarısı, 01.01.1900. Geçen gün "+fmt(c.elapsed)+" · Referans yılı "+c.year+". Raman IV–IX tablolarının tutarlı hareket katsayıları ve Jain dönem düzeltmeleri; gerçek boylam seçili Vedik ayanamşadan. Anlık hız, retro etiketi veya modern oskülatör elemanları değil.");
   if(!c.era)s+=note("1900–2000 dışı klasik model uzatımıdır. Doğrulanan örnekler 1918 ve 1981; tam güç toplamı için ayrıca açık uzatım seçimi gerekir.");
  }else s+=note("Klasik ortalama hareket modelinin uygulama aralığı 1800–2100. Bu tarih için kişisel Cheshta verilmez.");
  const names=[2,3,4,5,6],mean=[266.34,181.23,66.91,181.23,111.23],real=[229.50,181.52,84.01,171.16,124.39],see=[181.23,174.49,181.23,158.35,181.23];
  s+='<details class="rcNotes" id="r36Cheshta"><summary>Raman 1918 · kaynak kontrol örneği</summary>'+table(["Gezegen","Gerçek","Ortalama","Seeghrochcha","Kendra","Virupa"],names.map((i,j)=>{const r=r36Cheshta(real[j],mean[j],see[j]);return [nm[i],fmt(real[j]),fmt(mean[j]),fmt(see[j]),fmt(r.kendra),fmt(r.bala)];})) + para("Bu tablo doğum haritanız değil, kaynak kontrol örneğidir.")+'</details>';
 }
 if(view===6){
  const extended=cfg.r37Extended===1;
  s+=box(choose("r37Extended","Klasik tablo kapsamı",["1900–2000 · varsayılan kaynak dönemi","1800–2100 · açık klasik uzatım"]));
  return s+r39BhavaScreen(V,mc,J,mercury,extended);
 }
 if(view===5){
  const extended=cfg.r37Extended===1;
  s+=box(choose("r37Extended","Klasik tablo kapsamı",["1900–2000 · varsayılan kaynak dönemi","1800–2100 · açık klasik uzatım"]));
  const f=r37StrengthAt(J,v,V[29],mc,E2,p,mercury,extended);
  if(f?.result){
   const st=f.sthana,cl=f.kala,ce=f.cheshta,dr=f.drik,rows=f.result;
   s+='<div id="r37Total">'+head("Tam Shadbala toplamı · Raman / Sripati")+table(["Gezegen","Sthana","Dig","Kala","Cheshta","Naisargika","Drik","Virupa","Rupa","Gerekli Rupa","Oran %","Sıra"],rows.map((x,i)=>[nm[i],fmt(st[i].sthana),fmt(st[i].dig),fmt(cl.totals[i]),fmt(ce.values[i]),fmt(st[i].naisargika),fmt(dr.values[i]),fmt(x.total),fmt(x.rupa),fmt(x.required),fmt(x.ratio*100)+"%",x.rank]))+'</div>';
   s+=para("Raman §121–122: altı güç işaretli toplanır; 60 Virupa = 1 Rupa. Oran = Rupa / kaynakta gereken Rupa. Sıra yuvarlanmamış oran üzerinden. Güneş ve Ay için Cheshta bu profilde uygulanmaz (0); Ayana ve Paksha yeniden eklenmez.");
   if(!ce.era)s+=note("Açık kullanıcı seçimiyle klasik tablo uzatımı (1800–2100). Bu tarih aralığı için yayımlanmış tam örnek kabulü yok.");
  }else s+=note("Tam Shadbala toplamı gösterilemiyor: "+(f?.why.join(" · ")||"Gerekli veriler eksik")+". Eksik değer sıfır kabul edilmez.");
 }
 return s+para("Tam Shadbala toplamı ayrı 'Shadbala toplamı' görünümündedir. Klasik kaynak profili koşulludur; farklı Parashara katsayıları veya fiziksel hız modeliyle aynı değildir. — eksik, belirsiz ya da uygulanmaz.");
}

// R38: source-profiled D1 yoga formation; no predictive claims or automatic full-strength verdicts.
// App body order: Sun, Moon, Mercury, Venus, Mars, Jupiter, Saturn.
function r38YogaScreen(V,speeds){
 const merc=[1,2].includes(cfg.r36Mercury)?cfg.r36Mercury:0,g=[1,2].includes(cfg.r38Gaja)?cfg.r38Gaja:0,k=cfg.r38Kema===1?1:0,all=cfg.r38YogaAll===1;
 const q=r38YogaUI(V.slice(0,7),V[29],speeds,merc,g,k);
 if(!q)return note('Yoga kuralları için doğrulanmış yedi gezegen ve kesin Lagna gerekli.');
 let s=head('Vedik Yoga · D1 kaynak denetimi')+box(choose('r38Gaja','Gaja Kesari profili',['Rao · Ay açısı + destek','BPHS · Ay veya Lagna açısı + destek','Raman · Ay/Jüpiter geometrik kendra'])+choose('r38Kema','Kemadruma iptal profili',['Rao §11.3.4','Rao + Phaladeepika yorum ek iptalleri'])+choose('r38YogaAll','Liste',['Oluşum/aday/iptal/belirsiz','Tüm denetlenen kurallar']));
 const rs=q.rows.filter(r=>all||r.status!=='Yok');
 s+=para('D1 tam burçlar; klasik yedi gezegen. Düğümler bu Yoga çekirdeğinde kullanılmaz. Oluşum = seçili kaynak kuralı sağlandı, tam güç veya olay garantisi değil. Aday = ek hüküm gerekli. İptal = seçili engel/istisna. Zayıflatıcı var = geometrik oluşum, güç değerlendirmesi eksik.');
 s+='<div id="r38Yoga">'+table(['Yoga','Alan','Durum','Gezegenler','Koşul / gerekçe','Kaynak'],rs.map(r=>[r.name,r.family,r.status,r.ids.map(r34Nm).join(' / ')||'—',r.why.join(' · '),r.source]))+'</div>';
 s+='<details class="rcNotes"><summary>Gezegen denetim ayrıntıları</summary>'+table(['Gezegen','Doğa','Güneş farkı','Yanıklık sınırı','Yanıklık','Asalet'],R38_IDS.map(i=>{const c=q.comb[i],d=q.dignity[i];return [r34Nm(i),q.natural[i]===null?'Belirsiz':q.natural[i]===1?'Olumlu':'Olumsuz',c?c.sep.toFixed(4)+'°':'—',c?c.limit===null?c.direct+' / '+c.retro+'°':c.limit+'°':'—',c?c.combust===null?'Belirsiz':c.combust?'Yanık':'Serbest':'—',d.ex?'Yücelim':d.own?'Kendi burcu':d.fall?'Düşüş':d.enemy?'Doğal düşman':'Diğer'];}))+para('Santhanam BPHS yorumu · boylam yakınlığı tablosu (Mars 17/8°, Merkür 14/12°, Venüs 10/8°, Jüpiter 11°, Satürn 16°, Ay 12°). Heliakal görünürlük modeli değildir. Ay büyüyen/küçülen; Merkür doğası açık seçim; diğer yorum ekolleri dahil değil.')+'</details>';
 return s+note('Neecha Bhanga oluşumu düşüşteki gerçek boylamı veya Uchcha Bala puanını değiştirmez. Raja/Dhana adaylarında tam işlevsel zararlı etkiler, Varga gücü ve Dasha hükmü ayrıca incelenmelidir.');
}
function r38KarakaScreen(V){
 const mode=cfg.r38Karaka===1?1:0,q=r38Karaka(V.slice(0,7),V[10],mode);
 let s=head('Chara Karaka · değişken göstergeler')+box(choose('r38Karaka','Karaka sistemi',['7 · BPHS Matri/Putra birleşik','8 · BPHS/Rao, Rahu dahil']));
 if(!q)return s+note('Seçili karaka sistemi için gerekli konum eksik veya hassasiyet dışı; yedi sisteme sessizce geçilmez.');
 s+=para('Burç içi derece azalan sırada. Rahu için 30° − gerçek burç içi derece. Ketu dahil değil. Eşit ilerlemede ortak rol, sonraki rol boş (Rao §8.2). Sthira göstergesi otomatik bir gezegene atanmaz.');
 s+='<div id="r38Karaka">'+table(['Rol','Gezegen','Gerçek D1','Sıralama derecesi','D9'],q.rows.map(r=>[r.role+' · '+R38_KARNAME[r.role],r.members.map(x=>r34Nm(x.i)).join(' / ')||'Boş · Sthira incele',r.members.map(x=>r34Pos(x.x)).join(' / ')||'—',r.members.map(x=>x.advance.toFixed(8)+'°').join(' / ')||'—',r.members.map(x=>signNames[x.d9]).join(' / ')||'—']))+'</div>';
 if(q.ak)s+=head('Atmakaraka · '+r34Nm(q.ak.i))+para('Karakamsha · '+signNames[q.ak.d9]+' (AK gerçek D1 boylamından D9; Rahu sıralama ilerlemesi D9 konumu değildir).');
 else s+=note('Ortak Atmakaraka: tek Karakamsha seçilmez.');
 if(q.near.length)s+=note('Bir yay saniyesi içinde sıralama çifti: '+q.near.map(x=>x.map(r34Nm).join(' / ')).join(', ')+'. Efemeris/yuvarlama farkına duyarlı.');
 return s;
}

// R42 · Nabhasa Yoga: BPHS 35.7–17; Brihat Jataka XII.2–10,12 and commentary.
// Input order is app/R38 order: Sun Moon Mercury Venus Mars Jupiter Saturn.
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
function r42Screen(V,mc){
 const mode=cfg.r42House===1?1:0,merc=[1,2].includes(cfg.r36Mercury)?cfg.r36Mercury:0,v=V.slice(0,7),asc=V[29];
 let s='<section id="r42Nabhasa">'+head('Nabhasa Yoga · 32 klasik kalıp')+box(choose('r42House','Ev geometrisi',['D1 · tam burç (Rashi)','Sripati · gerçek Bhava merkez/sandhi'])+choose('r36Mercury','Ortak Merkür doğası (Yoga)',['Belirsiz','Olumlu · kullanıcı seçimi','Olumsuz · kullanıcı seçimi']));
 const q=r42Nabhasa(v,asc,mc,mode,merc);if(!q)return s+note('Seçili geometri için kesin Lagna, yedi gezegen ve Sripati seçildiyse MC gerekir. Sessizce tam burca geçilmez.')+'</section>';
 const selectable=q.rows.filter(r=>r.status!=='Yok'),focus=selectable.find(r=>R42_META.findIndex(x=>x[0]===r.id)+1===cfg.r42Focus)||q.active[0]||selectable[0];
 s+=para((mode?'Sripati evleri':'D1 tam burç evleri')+' · '+r42Set(q.signs).length+' dolu burç · '+q.occupied.length+' dolu ev. Düğümler dışarıda; Ashraya/Sankhya daima D1 burçlarından.');
 if(q.conflict)s+=note('Birden fazla özel geometrik oluşum var; kaynaklar bu birleşik ev profilinde tek bir üstünlük belirlemiyor.');
 s+='<div id="r42Active">'+(q.active.length?q.active.map(r=>'<div class="rcNotes"><b>'+esc(r.id+(r.alias?' · '+r.alias:''))+'</b> · '+esc(r.family)+' · '+esc(r.reason)+'</div>').join(''):note('Etkin kalıp ayrımı belirsiz.'))+'</div>';
 // Stable 32-option index; choosing a non-matching rule does not draw a false shape.
 s+=box('<label>Haritada vurgula <select data-key="r42Focus"><option value="0">Otomatik · etkin kalıp</option>'+selectable.map(r=>{const id=R42_META.findIndex(x=>x[0]===r.id)+1;return '<option value="'+id+'" '+(cfg.r42Focus===id?'selected':'')+'>'+esc(r.id+' · '+r.status)+'</option>';}).join('')+'</select></label>'+choose('r42Draw','Harita',['Göster','Gizle']));
 if(cfg.r42Focus>0&&!selectable.some(r=>R42_META.findIndex(x=>x[0]===r.id)+1===cfg.r42Focus))s+=note('Seçili kalıp oluşmadı; etkin/ilk aday gösteriliyor.');
 if(cfg.r42Draw!==1&&focus)s+=head('Vurgu · '+focus.id+' · '+focus.status)+r42Wheel(v,asc,mc,q,focus)+para('Yeşil alan: seçili kalıbın gerçek dolu evleri. Noktalar gerçek gezegen boylamları; okunabilirlik için glifler kaydırılabilir ve gerçek noktaya bağlanır. Bu çizgiler açı değildir.');
 s+='<details class="rcNotes" id="r42Positions"><summary>Gezegen konumları ve evleri</summary>'+table(['Gezegen','Gerçek D1 derece','Ev'],v.map((x,i)=>[r34Nm(i),r34Pos(x),q.houses[i]]))+'</details>';
 s+='<details class="rcNotes" id="r42Rules"><summary>32 kural · kaynak, gerçekleşen ve bastırılan kalıplar</summary>'+table(['Yoga','Aile','Durum','Koşul','Oluşum / bastırma','BPHS 35 / BJ XII'],q.rows.map(r=>[r.id+(r.alias?' / '+r.alias:''),r.family,r.status,r.rule,r.reason,r.source]))+'</details>';
 return s+para('Kaynak profili: BPHS 35.7–17; Brihat Jataka XII.2–10,12 ve son yorum (Gola istisnası). Dala: Garga üçlüleri + Badarayana saf açı koşulu; Ay nötr, düğümler yok. Vajra/Yava: doğal sınıf ve Sripati seçeneği; Varahamihira XII.6 burç geometrisinin astronomik sınırına dikkat çeker. Sadece konumsal oluşum; astrolojik yorum gelenekseldir.')+para('<a href="https://sanskritdocuments.org/doc_z_misc_sociology_astrology/horaashaastraEng34-45.html" target="_blank" rel="noopener">BPHS 35</a> · <a href="https://upload.wikimedia.org/wikipedia/commons/c/c2/The_Brihat_jataka_%28IA_brihatjataka00varaiala%29.pdf#page=172" target="_blank" rel="noopener">Brihat Jataka XII</a> · <a href="https://vedicastrologer.org/articles/vedic_astro_textbook.pdf#page=131" target="_blank" rel="noopener">Rao §11.5</a>')+'</section>';
}

function r34VedicScreen(t,J,T){
 const k=Number.isInteger(cfg.r34Ayan)&&cfg.r34Ayan>=0&&cfg.r34Ayan<R34_MODES.length?cfg.r34Ayan:0,mode=R34_MODES[k][1];
 let s=box(choose("r34Ayan","Vedik ayanamşa",R34_MODES.map(v=>v[0])));
 const data=r34Sidereal(J,E2,mode,p);if(!data)return s+note("Vedik efemeris hesaplanamadı.");
 const V=data.V,unknown=birthTimeUncertain(p.birthTimeStatus),hasAsc=r34Valid(V[29]),seven=range(7),vi=R34_VI,vn=R34_VN,nm=r34Nm,house=i=>r34House(V[i],V[29]),vg=(x,n)=>r34Varga(x,n)?.longitude??null;
 const all7=seven.every(i=>r34Valid(V[i]));
 s+=para("Sidereal · "+R34_MODES[k][0]+(t===34&&cfg.r36View===6?" · Sripati ev merkezleri · ":t===34&&cfg.r36View===7?" · D1 boylamları (evsiz hesap) · ":" · tam burç · ")+p.node+" düğüm · "+esc(p.engine)+" · "+stampUTC(J)+" UTC. "+(data.ayan===null?"Ayanamşa değeri doğrulanamadı.":"Ayanamşa (gerçek ekinoks) "+deg(data.ayan)+".")+" Bu seçim ana harita zodyağını değiştirmez.");
 if(data.missing.length)s+=note("Eksik/precision dışı: "+data.missing.map(nm).join(", ")+". Eksik konum 0° kabul edilmez. "+(precisionNodeBlocked(10,E2)?"Moshier gerçek düğümü hassas bölümlere aktarılmaz.":""));
 if(unknown)s+=note("Doğum saati kesin değil: ASC ve evler, hassas Vedik zamanlama ve kesin Dasha kapalıdır. Gezegen/Nakşatra/Varga örnek konumları girilen referans ana aittir; sınırda değişebilir.");
 if(t===28){
  const vindex=Number.isInteger(cfg.varga)&&cfg.varga>=0&&cfg.varga<R34_VARGAS.length?cfg.varga:8,d=R34_VARGAS[vindex][0],d60=cfg.r34D60===1?1:0;
  const res=V.map(x=>r34Varga(x,d,d60)),asc=res[29]?.longitude??null;
  const W=Array(31).fill(null);for(const i of [...range(7),10,11,29])W[i]=res[i]?.longitude??null;
  if(hasAsc)for(let h=0;h<12;h++)W[17+h]=r34Mod(r34Sign(asc)*30+h*30);
  s+=box(choose("varga","Varga",R34_VARGAS.map(v=>"D"+v[0]+" "+v[1]),8)+(d===60?choose("r34D60","D60 başlangıç kuralı",["BPHS · Koç başlangıcı","Rao · Natal burç başlangıcı"]):""));
  s+=para("D"+d+" · "+(d===60?(d60?"Rao natal burç başlangıcı":"BPHS 6.33–41 Koç başlangıcı"): [5,6,8,11].includes(d)?"Rao ek bölümü; BPHS 16 Varga dizisinin parçası değil.":"BPHS 6. bölüm")+". Bölüm burcu kaynak kuralıyla, gösterim derecesi bölüm içi oranın 30°'ye ölçeklenmesiyle bulunur; fiziksel gök boylamı değildir.");
  if(d===30)s+=note("D30 eşit 1° parçalar değil, tek/çift burcun beş eşit olmayan bölümü. Derece yalnız seçilen gerçek bölüm içinde ölçeklenir.");
  if(hasAsc)s+='<div class="stackImg">'+r34Circular(W,d)+'</div>';
  s+=r34Grid(res,asc,d)+para("Dairesel kadran, burç kutuları ve tabloda yedi klasik gezegen, Rahu ve Ketu aynı Varga hesabını kullanır. Varga sembolik yerleşimi, gerçek gökküre veya Batı açıları değildir.");
  s+='<div id="r34VargaTable">'+table(["Gösterge","D1","D"+d,"Bölüm","Ev"],vi.map(i=>[nm(i),r34Pos(V[i]),res[i]?r34Pos(res[i].longitude):"—",res[i]?res[i].part:"—",res[i]?r34House(res[i].longitude,asc):"—"]))+'</div>';
  return s;
 }
 if(t===29){
  const themes="Başlangıç|Sorumluluk|Arınma|Bereket|Arayış|Yenilenme|Dönüş|Besleme|Bağlar|Miras|Keyif|Ortaklık|Beceri|Tasarım|Özgürlük|Amaç|Dostluk|Yetki|Kökler|İnanç|Kalıcılık|Dinleme|Ritim|İyileşme|Dönüşüm|Derinlik|Tamamlama".split("|");
  return s+'<div id="r34NakTable">'+table(["Gösterge","Boylam","Nakşatra","Pada","Yönetici","Tema"],vi.map(i=>{const n=r34Nak(V[i]);return [nm(i),r34Pos(V[i]),n?.name??"—",n?.pada??"—",n?R34_LORDS[n.lord]:"—",n?themes[n.index]:"—"];}))+'</div>'+table(["27 Nakşatra","Yönetici","Pada 1","Pada 2","Pada 3","Pada 4"],R34_NAK.map((n,i)=>[n,R34_LORDS[i%9],...range(4).map(j=>r34PadaLabel(i*4+j))]))+para("27 × 13°20′; her biri 4 × 3°20′. Tam sınır yeni bölüme aittir. Hesap yuvarlatılmamış boylamla yapılır.");
 }
 if(t===30){
  const yearIndex=[0,1,2,3].includes(cfg.yearD)?cfg.yearD:0,unit=[365.25,365.2422,360,365.2425][yearIndex],byTime=cfg.r34DashaMethod===1;
  s+=box(choose("yearD","Yıl uzunluğu",["365,25 gün","365,2422 gün","360 gün","365,2425 gün"])+choose("r34DashaMethod","Doğum dönem payı",["Ay boylamı oranı · modern","Ay geçiş süresi oranı · BPHS metni"]));
  if(unknown)return s+note("Kesin Vimshottari dönem tarihleri için doğum saati Biliniyor olmalıdır.");
  if(T<J)return s+note("Hedef an doğumdan önce: yaşam dönemi hesaplanmaz.");
  if(!r34Valid(V[1]))return s+note("Natal Ay konumu eksik; dönem üretilmez.");
  const q=byTime?r34MoonTime(J,V[1],E2,mode):null;
  if(byTime&&!q)return s+note("Ay nakşatra giriş/çıkış kökleri doğrulanamadı; boylam yöntemine otomatik geçilmez.");
  const v=r34Vimshottari(J,V[1],T,unit,range(4).map(i=>cfg["branch"+i]),q?.f??null);
  if(!v)return s+note("Dasha girdi/zaman kapsamı geçersiz.");
  s+=para("Doğum Ay nakşatrası · "+v.n.name+" · Pada "+v.n.pada+" · "+R34_LORDS[v.first]+" · doğum bakiyesi "+v.balance.toFixed(6)+" yıl. Yıl = "+unit+" gün. Hedef "+stampUTC(T)+" UTC. İlk ana dönem tam süresiyle alt dönemlere bölünür; doğum öncesi kısımlar ayrı işaretlenir.");
  if(q)s+=para("Ay gerçek giriş: "+stampUTC(q.a)+" UTC · çıkış: "+stampUTC(q.b)+" UTC.");
  if(v.cycle)s+=note("120 yıl sonrası matematiksel döngü tekrarı; tarihsel ekolün yaşam süresi hükmü değildir.");
  s+='<div id="r34Dasha">';
  for(const [i,{rows,chosen}] of v.levels.entries()){
   s+=head(["Mahadasha","Antardasha","Pratyantardasha","Sookshma","Prana"][i]+" · "+R34_LORDS[chosen.k])+(i<4?choose("branch"+i,"Alt dönem",["Hedef anı / seçili dalın ilk dönemi",...rows.map(x=>R34_LORDS[x.k])]):"")+table(["Yönetici","Başlangıç UTC","Bitiş UTC","Süre (gün)","Durum"],rows.map(x=>[R34_LORDS[x.k],stampUTC(x.a),stampUTC(x.b),(x.b-x.a).toFixed(5),x.active?"★ Etkin":x.prior?"Doğum öncesi":x===chosen?"Seçili":""]));
  }
  return s+'</div>'+r41Dasha(V,J,v.levels)+note("Beş düzey oran hesabı; gösterilen saniyeler aritmetik tarih çözünürlüğüdür. Doğum saati, ayanamşa, yıl ve yöntem farkları tarihleri değiştirir. Astrolojik olay garantisi değildir.");
 }
 // Other Vedik screens remain explicitly provisional; prevent any missing
 // longitude/ASC from being silently coerced to Aries or used in a score.
 if([31,33,34,35].includes(t)&&!all7)return s+note("Yedi klasik gezegenin tamamı doğrulanmadı; aday/güç tablosu oluşturulmaz.");
 if([31,33].includes(t)&&!hasAsc)return s+note("Geçerli kesin Lagna olmadan ev temelli hesap üretilmez.");
 if(t===31)return s+r42Screen(V,data.mc)+r38YogaScreen(V,data.speeds);
 if(t===32)return s+r35DrishtiScreen(V);
 if(t===33)return s+r35AVScreen(V);
 if(t===34)return s+r37ShadbalaScreen(V,data.mc,J);
 if(t===35){
  if(unknown)return s+note("Kesin karaka ve D9 yerleşimi için doğum saati doğrulanmalıdır.");
  return s+r38KarakaScreen(V);
 }
 if(t===36)return s+table(["Düğüm","Konum","Ev","Yorum"],studyResult(36,{rahu:V[10]??null,asc:hasAsc?V[29]:null}).map(r=>[nm(r.index),r34Pos(r.longitude),r.house??"—",r.longitude!==null?(r.index===10?"Yeni deneyim ve büyüme arayışı":"Bırakma ve alışılmış beceriler"):"—"]));
 return s;
}

function bindMaster() {
  if ($("kernelInput")) {
    $("clearKernel").onclick = () => {
      kernel = null;
      kernelLabel = "";
      study();
    };
    $("kernelInput").onchange = async (e3) => {
      let f2 = e3.target.files[0];
      if (!f2) return;
      let status = $("kernelStatus");
      try {
        status.textContent = "Dosya inceleniyor…";
        if (f2.size > 300 * 1024 * 1024) throw Error("300 MB sınırı aşıldı.");
        let k = readKernel(await f2.arrayBuffer());
        if (!compareKernel(sw, k, dates[cfg.kernelDate || 0]).some(
          (v) => !v.error
        ))
          throw Error("Desteklenen hedef yok.");
        kernel = k;
        kernelLabel = f2.name;
        study();
      } catch (err) {
        status.textContent = "Dosya açılamadı · " + err.message;
      }
    };
  }
  for (const [id, count] of [["astAll", 154], ["astDefault", 8], ["astNone", 0]]) if ($(id)) $(id).onclick = () => {
    for (let i2 = 0; i2 < 88 + userBodies.length; i2++) cfg["ast" + i2] = i2 < count;
    cfg.astPage = 0;
    study();
  };
  if ($("astSearch")) $("astSearch").oninput = (e3) => {
    const q = normalizeSearch(e3.target.value);
    document.querySelectorAll("[data-ast]").forEach((el) => {
      const label = el.parentElement;
      label.style.display = normalizeSearch(label.textContent + " " + (minorIds[+el.dataset.ast - 6] ?? "")).includes(q) ? "" : "none";
    });
  };
  if ($("bodyFiles"))
    $("bodyFiles").onchange = async (e3) => {
      let out = [], sum = 0;
      for (let f2 of e3.target.files) {
        let m = /^(?:se(\d{5})|s(\d{6}))s?\.se1$/i.exec(f2.name), id = m && Number(m[1] || m[2]);
        if (!id || id < 5 || userBodies.length >= 66 || minorIds.includes(id) || userBodies.some((v) => v.id === id) || [
          433,
          16,
          5,
          10,
          1181,
          7066,
          10199,
          2e4,
          28978,
          5e4,
          90377,
          90482,
          136108,
          136199,
          136472,
          225088
        ].includes(id) || f2.size > 5e6 || (sum += f2.size) > 8e7) {
          out.push(f2.name);
          continue;
        }
        let name = f2.name.toLowerCase(), path = "/ephe/" + name;
        try {
          let bytes2 = new Uint8Array(await f2.arrayBuffer());
          if (!new TextDecoder().decode(bytes2.slice(0, 200)).toLowerCase().includes(name))
            throw Error();
          sw.wasm.FS.createDataFile("/ephe", name, bytes2, true, true, true);
          let val = sw.swe_calc_ut(dates[0], 1e4 + id, 258);
          if (!Number.isFinite(val[0])) throw Error();
          let n2 = sw.swe_get_planet_name(1e4 + id).replace(/[^A-Za-z0-9 .()-]/g, "").slice(0, 40);
          userBodies.push({ id, n: id + " " + n2 });
        } catch {
          try {
            sw.wasm.FS.unlink(path);
          } catch {
          }
          out.push(f2.name);
        }
      }
      study();
      if (out.length)
        msg(
          "Yüklenemeyen veya yinelenen dosyalar · " + out.slice(0, 4).join(", ")
        );
    };
  if ($("csvReport"))
    $("csvReport").onclick = () => {
      const tables=activeFigurisReport?.page===page?activeFigurisReport.tables.map(t=>t.rows):Array.from($("out").querySelectorAll("table"),t=>Array.from(t.rows,r=>Array.from(r.cells,c=>c.textContent)));
      const rows=reportRows({title:titles[page-1],settings:Object.values(p),orb,tables});
      download("AstroNova-"+page+".csv",reportCsv(rows),"text/csv;charset=utf-8");
    };
}
function sourceReferenceNames(ids){
 return ids.map(id=>{const r=referenceSource(id);return r?esc(r.author+" · "+r.title):esc(id)}).join("<br>")||"—";
}
function sourceProfileSummary(n){
 const p=referenceProfile(n);
 if(!p)return note("Kaynak profili belirlenmedi. Bu sonuç doğrulanmış standart değildir.");
 const separate=n===26?referenceProfiles.find(v=>v.id==="CONTACT"):null;
 const section=profile=>para("Ana kaynak: "+(profile.primary.length?sourceReferenceNames(profile.primary):"Henüz kabul edilmiş ana kaynak yok"))+
 (profile.support.length?para("Karşılaştırma: "+sourceReferenceNames(profile.support)):"")+para(esc(profile.rule));
 return '<details class="rcNotes" id="sourceProfile"><summary>'+esc("Kaynak ve doğrulama · "+p.status)+'</summary>'+section(p)+
 (separate?head("Contact Cosmogram · ayrı yöntem")+section(separate):"")+
 '<button type="button" data-jump="74">Nihai kaynak listesi</button></details>';
}
function sourceRegistryPanel(){
 const profiles=referenceProfiles.map(p=>[esc(p.title),sourceReferenceNames(p.primary),sourceReferenceNames(p.support),esc(p.status),esc(p.rule),p.pages.length?'<button type="button" data-jump="'+p.pages[0]+'">'+esc(titles[p.pages[0]-1])+'</button><small> · '+p.pages.join(", ")+'</small>':"Ayrı teknik / planlı"]);
 const catalog=sourceRegistry.map(r=>[esc(r.id),esc(r.author+" · "+r.title),esc(r.edition),esc(r.evidence),esc(r.locator)+(r.url?'<br><a href="'+esc(r.url)+'" target="_blank" rel="noopener noreferrer">Kaynak kaydı</a>':"")]);
 return para("Kaynak profili "+esc(profileVersion)+" · "+sourceRegistry.length+" referans kaydı · "+referenceProfiles.length+" teknik / ekran profili.")+
 note("Geliştirme önceliği: 1. Astronomik hesap motoru ve zaman/koordinat doğruluğu. 2. Her astroloji dalı için en güvenilir birincil kaynak, edisyon ve formül; farklı ekoller ayrı profillerde. 3. Bağımsız sayısal karşılaştırma, sınır ve regresyon testleri. 4. Arayüz ve yeni özellikler. Eksik, belirsiz veya motoru değişmiş veri geçerli sonuç olarak sunulmaz. Kaynak listesi tek başına doğrulama değildir; yeni ana kaynak ancak açık onayla değiştirilir. Astrolojik yöntemlerin tarihsel kuralına uygunluk bilimsel öngörü doğruluğu anlamına gelmez.")+
 head("Tekniklere göre ana kaynak ve kontrol durumu")+table(["Teknik","Ana kaynak","Yardımcı / karşılaştırma","Doğrulama","Kural / kapsam","Ekran"],profiles)+
 '<details class="rcNotes"><summary>Bibliyografya · '+sourceRegistry.length+' referans</summary>'+table(["Kimlik","Eser","Baskı","İnceleme durumu","Dosya / bağlantı"],catalog)+'</details>'+
 para("Aynı eserin tekrar yüklenen nüshaları ikinci hesap yöntemi değildir. Eşdeğer formüller tek hesaplanır. Ayrı teknikler karıştırılmaz. Kaynak, bölüm, örnek ve tolerans test edilmeden standart kabul verilmez.");
}

function anpTimePanel(){
  const models=dates.map(j=>sw.timeScales(j));
  return head("Denetim 18 · Zaman ölçekleri ve IERS")+note("Gezegenler, yıldızlar ve JPL TT; evler, ufuk ve yıldız zamanı UT1 kullanır. 1972–16.11.2026 C04, 17.11–16.12.2026 IERS A hızlı veri, 17.12.2026–23.12.2027 00:00 UTC IERS A tahmin. Tarih dışı Swiss ΔT modeli; 1972 öncesi tarihsel UT1 varsayımı. 2027 sonrası TAI−UTC=37 s varsayımı. σ günlük veri girdisinin hata tahmini, toplam hesap hatası değildir. Artık saniye :60 gösterilemez.")+table(["Harita","Sivil JD","UT1 JD","TT JD","UT1−sivil (s)","ΔT (s)","Girdi σ (s)","Kaynak"],models.map((v,i)=>[i?"Transit":"Natal",v.civil.toFixed(9),v.ut1.toFixed(9),v.tt.toFixed(9),v.dut1.toFixed(7),v.deltaT.toFixed(7),v.eopSigma==null?"—":v.eopSigma.toFixed(7),v.mode]));
}
function masterPanel() {
  let rows = [
    [
      "Kaynak denetimi",
      "Uygulama kodu, dosya envanteri ve paket bütünlüğü. Dış kütüphane ve WASM kaynak denetimi açık.",
      46
    ],
    [
      "Eksikler",
      "Araçlar ve veri kapsamı.",
      46
    ],
    [
      "Hesaplama",
      "Swiss ve Moshier. BSP karşılaştırması geometrik J2000 ile sınırlı.",
      70
    ],
    [
      "Uranyen ve küçük cisimler",
      "Dört kadran, beş resim denklemi. Dahili 88 cisim, ek 66 dosya için yerel yükleme.",
      17
    ],
    [
      "Öngörü",
      "Tutulmalar, dönüşler, ilerletimler, eksenlere primer direksiyon. Gezegen çiftlerinde deneysel ekvator yayı.",
      71
    ],
    [
      "İlişki ve drakonik",
      "Sinastri, kompozit, Davison, düğüm dönüşümü. Haritalar arası açı listesi.",
      26
    ],
    [
      "Vedik",
      "20 Varga, Dasha, PAV/BAV/SAV, Shodhana/Pinda ve Vedik bakış. Shadbala, Bhava Bala ve Ishta/Kashta Raman/Sripati koşullu profil; D1 Yoga çekirdeği, 32 Nabhasa ve 7/8 Karaka kaynak profilleri.",
      28
    ],
    [
      "Horary ve zamanlama",
      "Soru haritası, Firdaria alt dönemleri, Zodiacal Releasing L1–L4. Rektifikasyon puanları deneysel.",
      69
    ],
    [
      "Coğrafya",
      "ASC, DSC, MC, IC, yerel hat ve çift gezegen kesişim taraması. Geometrik ufuk.",
      72
    ],
    [
      "Harita",
      "Çift ve üçlü çember, dört görünüm, animasyon ve çizim ayarları. Bölümlü rapor düzeni ve baskı seçenekleri.",
      61
    ],
    [
      "Aktarım",
      "Excel, CSV, yazdırma, formül ve profil JSON. SFcht v3 doğum bilgisi okuma. Özel kayıtlar ve geri yazma eksik.",
      45
    ],
    [
      "Doğrulama",
      "Otomatik testler pakette. Mobil CL değerleri haricen girilmeli.",
      70
    ]
  ];
  return anpTimePanel()+
    head("RC10 · Katalog ve arşiv kontrolleri") + para("88 küçük cisim × 3 tarih · Swiss 2.10.03 yerel ve web motorunda 264 konum ve hız çifti eşik içinde. SFcht v3 arşivi · 22 dosya, 3.766 kayıt, 35 olay. 3.569 temel kayıt açılabilir. Kişisel bilgiler pakete eklenmedi.") + para("Kolev · Ay için eğik alçalım örneği. RA 58°30′, deklinasyon 25°28′, kutup 40°. Hesap " + deg(oblique(58.5, 25 + 28 / 60, 40)) + " · metindeki yuvarlanmış sonuç 82°03′. Bu kontrol yalnızca eğik alçalım formülünü sınar.") + head("Sürüm farkları · ΔT kontrolü") + para("2.10.03 web ve 2.10.04 yerel sürümlerinde aynı UT girdisi kullanıldı. İkinci testte yerel sürümün gezegen, hız ve ev hesaplarına web motorunun ilgili ΔT değeri verildi. Tutulmalar varsayılan ayarlarıyla sınandı. Bu test açık haritanın hesaplarını değiştirmez.") + table(["Ölçüm", "Kontrol", "Varsayılan aşım", "Ortak ΔT ile aşım"], [["Boylam", 2080, 155, 0], ["Hız", 2080, 5, 0], ["Ev", 11520, 840, 0], ["Eksen", 1920, 180, 0], ["Motor ve tutulma", 2112, 0, 0]]) + head("Motor denetimi · Swiss Ephemeris " + sw.swe_version()) + para(
    "Paket testi · aynı sürümde 19.712 sayısal karşılaştırma tolerans içinde. 2.10.04 karşılaştırmasında 1.180 eşik aşımı var. Ayrıntılar native-2.10.04.txt dosyasında."
  ) + note(
    "MASTER-FINAL · sürüm adayı. Test sonuçları ve açık maddeler kaynak paketinde. Bu liste bağımsız kabul onayı değildir."
  ) + box(
    '<button type=button data-jump="74">Nihai kaynaklar</button>'
  ) + table(
    ["Aşama", "İnceleme", "Ekran"],
    rows.map(([n2, txt, i2], k) => [
      k + 1 + ". " + n2,
      txt,
      '<button data-jump="' + i2 + '">' + titles[i2 - 1] + "</button>"
    ])
  );
}

function r38YogaUI(...args){while(args.length<6)args.push(undefined);return r38Yoga(...args,{name:r34Nm,signs:signNames});}
