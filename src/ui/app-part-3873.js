let calculatedZone = "";
function rectKey() {
  return JSON.stringify([p.date, p.time, p.zone, p.lat, p.lon, p.place, calculatedZone]);
}
function rectCategoryLabel(c){return c==='career'?'Meslek / statü':c==='personal'?'Kişisel / beden':'Genel';}
function rectChanceView(r){return head("Tesadüfi uyum stres testi (deneysel)")+note(r?"24 deterministik döngüsel aday kaydırması: "+r.exceed+"/"+r.trials+" kontrol gözlenen en iyi puana ulaştı veya geçti. Kontrol maksimumu: "+r.max.toFixed(3)+" / 100. Olay tarihleri değiştirilmez; bu bir istatistiksel anlamlılık veya doğum saati doğruluğu testi değildir.":"En az üç farklı olay anı ve iki aday gerekli.");}
function rectReliabilityView(r) {
 return head("Aday ayrıştırma denetimi (deneysel)")+note("Otomatik doğum saati önerisi yok. Bu ölçüler astrolojik uyum puanını inceler; doğruluk olasılığı değildir.")+para("Farklı olay anı: "+r.unique+" · En iyi puana 1 puan içinde kalan aday: "+r.near+" · Bu adayların saat açıklığı: "+r.range+" saniye.")+table(["Olay","Tarama boyunca puan değişimi / 100","Duyarlılık"],r.spans.map(x=>[esc(x.event.what),x.span.toFixed(3),x.span<1?"Düşük (deneysel eşik)":"Değişken"]))+para(r.unique<3?"En az üç farklı olay anı gerekli; bağımsızlık ayrıca doğrulanmalı.":"Olay dışarıda bırakma en düşük uyumu: "+Math.min(...r.held.map(x=>x.held)).toFixed(3)+" / 100. Aday kaydırma stres testi aşağıdadır.");
}
function rectQuestionsDefault() {
  return [{"q": "İlk evlilik tarihi?", "c": "personal", "g": "İlişkiler", "w": "1", "active": true}, {"q": "İkinci evlilik tarihi?", "c": "personal", "g": "İlişkiler", "w": "1", "active": true}, {"q": "Boşanma tarihi?", "c": "personal", "g": "İlişkiler", "w": "1", "active": true}, {"q": "Nişan tarihi?", "c": "personal", "g": "İlişkiler", "w": "1", "active": true}, {"q": "Önemli ilişkinin başlangıcı?", "c": "personal", "g": "İlişkiler", "w": "1", "active": true}, {"q": "Ayrılık tarihi?", "c": "personal", "g": "İlişkiler", "w": "1", "active": true}, {"q": "İlk çocuğun doğumu?", "c": "personal", "g": "Çocuklar", "w": "1", "active": true}, {"q": "İkinci çocuğun doğumu?", "c": "personal", "g": "Çocuklar", "w": "1", "active": true}, {"q": "Üçüncü çocuğun doğumu?", "c": "personal", "g": "Çocuklar", "w": "1", "active": true}, {"q": "Evlat edinme tarihi?", "c": "personal", "g": "Çocuklar", "w": "1", "active": true}, {"q": "Okula başlangıç?", "c": "career", "g": "Eğitim", "w": "1", "active": true}, {"q": "Lise mezuniyeti?", "c": "career", "g": "Eğitim", "w": "1", "active": true}, {"q": "Üniversite başlangıcı?", "c": "career", "g": "Eğitim", "w": "1", "active": true}, {"q": "Üniversite mezuniyeti?", "c": "career", "g": "Eğitim", "w": "1", "active": true}, {"q": "Önemli sınav sonucu?", "c": "career", "g": "Eğitim", "w": "1", "active": true}, {"q": "İlk işe giriş?", "c": "career", "g": "Meslek", "w": "1", "active": true}, {"q": "Terfi tarihi?", "c": "career", "g": "Meslek", "w": "1", "active": true}, {"q": "İş değişikliği?", "c": "career", "g": "Meslek", "w": "1", "active": true}, {"q": "İşten ayrılma?", "c": "career", "g": "Meslek", "w": "1", "active": true}, {"q": "İş kurma tarihi?", "c": "career", "g": "Meslek", "w": "1", "active": true}, {"q": "Emeklilik tarihi?", "c": "career", "g": "Meslek", "w": "1", "active": true}, {"q": "İlk taşınma?", "c": "general", "g": "Yerleşim", "w": "1", "active": true}, {"q": "Yurt dışına taşınma?", "c": "general", "g": "Yerleşim", "w": "1", "active": true}, {"q": "Ülkeye dönüş?", "c": "general", "g": "Yerleşim", "w": "1", "active": true}, {"q": "Ev satın alma?", "c": "general", "g": "Yerleşim", "w": "1", "active": true}, {"q": "Ameliyat tarihi?", "c": "personal", "g": "Sağlık", "w": "1", "active": true}, {"q": "Hastaneye yatış?", "c": "personal", "g": "Sağlık", "w": "1", "active": true}, {"q": "Önemli kaza tarihi?", "c": "personal", "g": "Sağlık", "w": "1", "active": true}, {"q": "Anne kaybı tarihi?", "c": "general", "g": "Aile", "w": "1", "active": true}, {"q": "Baba kaybı tarihi?", "c": "general", "g": "Aile", "w": "1", "active": true}, {"q": "Kardeş doğumu?", "c": "general", "g": "Aile", "w": "1", "active": true}, {"q": "Yakın aile kaybı?", "c": "general", "g": "Aile", "w": "1", "active": true}, {"q": "Önemli gelir artışı?", "c": "general", "g": "Maddi", "w": "1", "active": true}, {"q": "Önemli maddi kayıp?", "c": "general", "g": "Maddi", "w": "1", "active": true}, {"q": "Miras tarihi?", "c": "general", "g": "Maddi", "w": "1", "active": true}, {"q": "Büyük yatırım tarihi?", "c": "general", "g": "Maddi", "w": "1", "active": true}, {"q": "Önemli ödül tarihi?", "c": "general", "g": "Diğer", "w": "1", "active": true}, {"q": "Vatandaşlık tarihi?", "c": "general", "g": "Diğer", "w": "1", "active": true}, {"q": "Diğer önemli yaşam olayı?", "c": "general", "g": "Diğer", "w": "1", "active": true}];
}
function rectQuestionMove(rows,i,delta) { const next=rows.slice(), j=i+delta; if(Number.isInteger(i)&&i>=0&&i<next.length&&j>=0&&j<next.length) [next[i],next[j]]=[next[j],next[i]]; return next; }
function rectQuestionsLoad() {
  return personalStorage.loadQuestions(rectQuestionsDefault);
}
function rectQuestionGroup(c) { return ({general:"Genel",career:"Meslek",personal:"Kişisel"})[c]||"Genel"; }
function rectQuestionsSave(rows) { personalStorage.saveQuestions(rows); }
function rectQuestionsView() {
  return head("Soru kütüphanesi")+'<details><summary>Soru ekle / düzenle</summary><form id=rectQForm class=bar><input type=hidden name=idx value="-1"><label>Soru<input name=q required maxlength=70></label><label>Özel kategori<input name=g maxlength=50 placeholder="Örn. Aile"></label><label>Hesaplama kategorisi<select name=c><option value=general>Genel</option><option value=career>Meslek</option><option value=personal>Kişisel</option></select></label><label>Ağırlık<select name=w><option>1</option><option>2</option><option>3</option></select></label><button>Kaydet</button><button type=reset>Yeni soru</button></form><div id=rectQList></div></details><label>Hazır soru<select id=rectQPick></select></label><div id=rectQError class=red></div>';
}
function rectQuestionsBind(form) {
  const f=$("rectQForm"), list=$("rectQList"), pick=$("rectQPick"), error=$("rectQError");
  let rows;
  try { rows=rectQuestionsLoad(); } catch(e) { error.textContent="Soru kütüphanesi okunamadı: "+e.message; return; }
  const render=()=>{
    list.innerHTML=rows.map((r,i)=>'<div class=bar>'+esc(r.q)+' · '+esc(r.g||rectQuestionGroup(r.c))+' · '+esc(rectCategoryLabel(r.c))+' <button data-qmove="'+i+':-1">↑</button><button data-qmove="'+i+':1">↓</button><button data-qedit="'+i+'">Düzenle</button><button data-qtoggle="'+i+'">'+(r.active?'Pasifleştir':'Aktifleştir')+'</button><button data-qdelete="'+i+'">Sil</button></div>').join('');
    pick.innerHTML='<option value="">Soru seçin</option>'+rows.map((r,i)=>r.active?'<option value="'+i+'">'+esc((r.g||rectQuestionGroup(r.c))+' — '+r.q)+'</option>':'').join('');
  };
  const commit=(next)=>{try{rectQuestionsSave(next);rows=next;f.reset();render();error.textContent="";}catch(e){error.textContent=e.message;}};
  f.onsubmit=e=>{e.preventDefault();const v=Object.fromEntries(new FormData(f));const q=v.q.trim();if(!q)return;const i=Number(v.idx),next=rows.slice(),r={q,c:v.c,g:v.g.trim()||rectQuestionGroup(v.c),w:v.w,active:i<0?true:rows[i].active};if(i<0)next.push(r);else next[i]=r;commit(next);};
  list.onclick=e=>{const d=e.target.dataset;if(d.qmove!==undefined){const [i,delta]=d.qmove.split(":").map(Number);commit(rectQuestionMove(rows,i,delta));}else if(d.qedit!==undefined){const i=Number(d.qedit),r=rows[i];for(const [k,v] of Object.entries({idx:i,q:r.q,c:r.c,g:r.g||rectQuestionGroup(r.c),w:r.w}))f.elements[k].value=v;}else if(d.qtoggle!==undefined){const i=Number(d.qtoggle);commit(rows.map((r,j)=>j===i?{...r,active:!r.active}:r));}else if(d.qdelete!==undefined){commit(rows.filter((r,i)=>i!==Number(d.qdelete)));}};
  pick.onchange=()=>{if(pick.value==='')return;const r=rows[Number(pick.value)];form.elements.what.value=r.q;form.elements.category.value=r.c;form.elements.weight.value=r.w;};
  render();
}
function rectEventDate(v,birth,read=jd) {
  const mode=v.precision||"day", clock=v.clock.trim();
  let start=v.when.trim(), end=start;
  if(mode==="year") {if(!/^\d{4}$/.test(start)) throw Error("yyyy girin."); end="31.12."+start; start="01.01."+start;}
  else if(mode==="month") {const m=/^(\d{2})\.(\d{4})$/.exec(start); if(!m||+m[1]<1||+m[1]>12) throw Error("aa.yyyy girin."); end=String(new Date(Date.UTC(+m[2],+m[1],0)).getUTCDate()).padStart(2,"0")+"."+start; start="01."+start;}
  else if(mode==="range") end=(v.until||"").trim();
  else if(mode!=="day") throw Error("Tarih hassasiyeti geçersiz.");
  if(mode!=="day"&&clock) throw Error("Saat yalnızca kesin gün için girilebilir.");
  const a=read(start,clock||"00:00",v.offset), b=read(end,clock||"23:59:59",v.offset);
  if(b<a||b<birth) throw Error("Tarih aralığı geçersiz veya doğumdan önce.");
  if(mode==="day"&&a<birth&&clock) throw Error("Olay doğumdan önce olamaz.");
  const eligible=mode==="day"&&!!clock;
  return {...v,precision:mode,start,end,j:eligible?a:(a+b)/2,eligible,w:eligible?Number(v.weight):0};
}
function rectEventLabel(e) {return e.precision ? (e.start===e.end?e.start:e.start+" – "+e.end)+(e.clock?" "+e.clock:" · saat belirsiz") : e.when+" "+(e.clock||"saat belirsiz");}
function rectEligible(e) {return e.eligible!==false && !!e.clock;}
async function rectRangePreview(event,J,control){
  const start=jd(event.start||event.when,event.clock||'00:00',event.offset);
  const end=jd(event.end||event.when,event.clock||'23:59:59',event.offset);
  const input={J,engine:E2,h:p.h,z:p.z,node:p.node,lat:+p.lat,lon:+p.lon,preview:{start,end,rule:event.rule}};
  const iterator=studySteps({module:69,input},createEphemerisService(sw,p));
  let state=iterator.next();
  while(!state.done){
    await new Promise(resolve=>setTimeout(resolve,0));
    if(!control(state.value))throw Error("Tarama iptal edildi.");
    state=iterator.next();
  }
  if(!state.value.success)throw Error(state.value.errors[0].message);
  return state.value.data;
}
function rectView() {
  if (cfg.lifeOwner !== rectKey()) {
    cfg.lifeOwner = rectKey();
    cfg.life = [];
    cfg.chosenTime = null;
  }
  let life = cfg.life;
  return note(
    "Deneysel rektifikasyon · Bu puan yalnızca seçilen açı kurallarına uyumu ölçer. Gerçek doğum saatini kanıtlamaz. IERS C04/hızlı/tahmin UT1 verisi tarih kapsamındaysa kullanılır; saniye düzeyinde mutlak doğum saati doğruluğu onaylanmadı. Olaylar yalnızca Analizi kaydet ile bu tarayıcıda saklanır."
  ) + head("Manuel rektifikasyon") + '<div class=bar><label>Referansa göre saniye<input id=rectOffset type=number min=-7200 max=7200 step=1 value=0></label><button id=rectMinus>−1 sn</button><button id=rectPlus>+1 sn</button><button id=rectReset>Referans</button><button id=rectShow>Haritaları karşılaştır</button></div><div id=rectManual></div>' + box(choose("r32RectShow","Primer aday duyarlılığı",["Kapalı","Açık · primer ekranının ayarları"])) + note("Otomatik kesin saat önerisi kapalı. Deneysel tarama yalnızca açıkça başlatıldığında çalışır.") + rectQuestionsView() + head("Hayat olayları") + para(
    "Kesin gün ve saat, ay, yıl veya tarih aralığı girin. Belirsiz olaylar zaman çizelgesinde saklanır; deneysel puanlamaya katılmaz. UTC farkı olay tarihine ait olmalıdır."
  ) + '<form id=lifeForm class=bar><label>Olay adı<input required maxlength=70 name=what placeholder="Örn. taşınma"></label><label>Hassasiyet<select name=precision><option value=day>Kesin gün</option><option value=month>Ay</option><option value=year>Yıl</option><option value=range>Tarih aralığı</option></select></label><label>Tarih / başlangıç<input required name=when placeholder="gg.aa.yyyy / aa.yyyy / yyyy"></label><label>Aralık bitişi<input name=until placeholder="gg.aa.yyyy"></label><label>Saat<input name=clock placeholder="ss:dd veya boş"></label><label>UTC<input required name=offset value="' + esc(p.tz) + '"></label><label>Kategori<select name=category><option value=general>Genel</option><option value=career>Meslek / statü</option><option value=personal>Kişisel / beden</option></select></label><label>Ağırlık<select name=weight><option>1</option><option>2</option><option>3</option></select></label><label>Olay yöntemi<select name=ruleMethod><option value=global>Genel ayar</option><option value=0>Transit</option><option value=1>Solar Arc</option><option value=2>Progres</option></select></label><label>Gezegen<select name=ruleBody><option value=0>Güneş</option><option value=1>Ay</option><option value=2>Merkür</option><option value=3>Venüs</option><option value=4>Mars</option><option value=5>Jüpiter</option><option value=6>Satürn</option><option value=7>Uranüs</option><option value=8>Neptün</option><option value=9>Plüton</option><option value=40>Cupido</option><option value=41>Hades</option><option value=42>Zeus</option><option value=43>Kronos</option><option value=44>Apollon</option><option value=45>Admetos</option><option value=46>Vulkanus</option><option value=47>Poseidon</option><option value=29>ASC</option><option value=30>MC</option><option value=60>Tropikal Koç noktası</option><option value=61>Kuzey gerçek Ay düğümü</option><option value=62>Güney gerçek Ay düğümü</option></select></label><label>A katmanı<select name=ruleLayerA><option value=default>Olay yöntemi</option><option value=natal>Natal</option><option value=transit>Transit</option><option value=solar>Solar Arc</option><option value=progressed>Progres</option></select></label><label>Orta nokta ikinci gezegen<select name=ruleOther><option value=none>Yok</option><option value=0>Güneş</option><option value=1>Ay</option><option value=2>Merkür</option><option value=3>Venüs</option><option value=4>Mars</option><option value=5>Jüpiter</option><option value=6>Satürn</option><option value=7>Uranüs</option><option value=8>Neptün</option><option value=9>Plüton</option><option value=40>Cupido</option><option value=41>Hades</option><option value=42>Zeus</option><option value=43>Kronos</option><option value=44>Apollon</option><option value=45>Admetos</option><option value=46>Vulkanus</option><option value=47>Poseidon</option><option value=29>ASC</option><option value=30>MC</option><option value=60>Tropikal Koç noktası</option><option value=61>Kuzey gerçek Ay düğümü</option><option value=62>Güney gerçek Ay düğümü</option></select></label><label>B katmanı<select name=ruleLayerB><option value=default>Olay yöntemi</option><option value=natal>Natal</option><option value=transit>Transit</option><option value=solar>Solar Arc</option><option value=progressed>Progres</option></select></label><label>Model<select name=ruleKind><option value=mid>Gezegen / orta nokta</option><option value=triple>A+B−C = hedef</option><option value=quad>A+B = C+D (hedef kullanılmaz)</option></select></label><label>C<select name=ruleThird><option value=0>Güneş</option><option value=1>Ay</option><option value=2>Merkür</option><option value=3>Venüs</option><option value=4>Mars</option><option value=5>Jüpiter</option><option value=6>Satürn</option><option value=7>Uranüs</option><option value=8>Neptün</option><option value=9>Plüton</option><option value=40>Cupido</option><option value=41>Hades</option><option value=42>Zeus</option><option value=43>Kronos</option><option value=44>Apollon</option><option value=45>Admetos</option><option value=46>Vulkanus</option><option value=47>Poseidon</option><option value=29>ASC</option><option value=30>MC</option><option value=60>Tropikal Koç noktası</option><option value=61>Kuzey gerçek Ay düğümü</option><option value=62>Güney gerçek Ay düğümü</option></select></label><label>C katmanı<select name=ruleLayerC><option value=default>Olay yöntemi</option><option value=natal>Natal</option><option value=transit>Transit</option><option value=solar>Solar Arc</option><option value=progressed>Progres</option></select></label><label>D<select name=ruleFourth><option value=0>Güneş</option><option value=1>Ay</option><option value=2>Merkür</option><option value=3>Venüs</option><option value=4>Mars</option><option value=5>Jüpiter</option><option value=6>Satürn</option><option value=7>Uranüs</option><option value=8>Neptün</option><option value=9>Plüton</option><option value=40>Cupido</option><option value=41>Hades</option><option value=42>Zeus</option><option value=43>Kronos</option><option value=44>Apollon</option><option value=45>Admetos</option><option value=46>Vulkanus</option><option value=47>Poseidon</option><option value=29>ASC</option><option value=30>MC</option><option value=60>Tropikal Koç noktası</option><option value=61>Kuzey gerçek Ay düğümü</option><option value=62>Güney gerçek Ay düğümü</option></select></label><label>D katmanı<select name=ruleLayerD><option value=default>Olay yöntemi</option><option value=natal>Natal</option><option value=transit>Transit</option><option value=solar>Solar Arc</option><option value=progressed>Progres</option></select></label><label>Hedef<select name=ruleAxis><option value=29>ASC</option><option value=30>MC</option></select></label><label>Açı<select name=ruleAngle><option>0</option><option>22.5</option><option>45</option><option>60</option><option>90</option><option>120</option><option>135</option><option>180</option></select></label><button class=primary id=rectEventSave>Olay ekle</button><button type=button id=rectEventCancel hidden>İptal</button></form><div id=lifeError class=red></div><div id=rectRangeResult></div>' + (life.length ? table(
    ["Olay", "Yerel tarih", "UTC farkı", "Ağırlık", "Kategori", ""],
    life.map((e,i)=>({e,i})).sort((a,b)=>a.e.j-b.e.j).map(({e:e3,i:i2}) => [
      esc(e3.what),
      esc(rectEventLabel(e3)),
      esc(e3.offset),
      rectEligible(e3)?e3.w:"Puan dışı",
      rectCategoryLabel(e3.category),
      (e3.rule?'<button data-rect-range="'+i2+'">Modeli incele</button> ':'')+'<button data-rect-edit="'+i+'">Düzenle</button> <button data-drop="' + i2 + '">Kaldır</button>'
    ])
  ) : "") + head("Doğum saati aralığı") + box(
    choose("radius", "± dakika", ["10", "30", "60", "120"], 1) + choose(
      "stride",
      "Adım",
      ["15 saniye", "30 saniye", "1 dakika", "2 dakika", "5 dakika", "1 saniye"],
      2
    ) + choose("how", "Yöntem", [
      "Transit",
      "Solar Arc",
      "Progres (İkincil İlerletim)",
      "Üç yöntem", "Uranyen transit orta noktaları", "Dört yöntem", "Uranyen Solar Arc orta noktaları (22,5°)", "Deneysel gezegen modelleri (22,5°)"
    ]) + choose("angleRule", "Açılar", [
      "0° · 90° · 180°",
      "Beş ana açı",
      "0° · 45° · 90° · 135° · 180°"
    ]) + choose("axisRule", "Eksen", ["ASC ve MC", "ASC", "MC", "ASC, MC ve Vertex", "Vertex"])
  ) + para(
    "Transit için Jüpiter–Plüton, Solar Arc ve ikincil ilerletim için Güneş–Plüton taranır. Meslek kategorisi MC, kişisel kategori ASC eksenini seçer (deneysel kural; genel kategori seçili eksenleri korur). Uranyen yöntemi Jüpiter–Plüton transit orta noktalarını 45° ekseninde tarar. Yeni ayrı yöntem natal Güneş–Plüton orta noktalarını gerçek Güneş yayıyla ilerletir ve seçili kişisel eksenlere 22,5° katlarında bakar. Her olayda her yöntem ayrı puanlanır; yöntemlerin eşit ağırlıklı ortalaması alınır. Katkı = ağırlık × (1 − fark / orb). Orb dışı sıfırdır. Puan, toplam ağırlığa göre normalize edilir; olasılık değildir."
  ) + '<button id=rectScan>Deneysel taramayı başlat</button><div id=ranked></div>';
}
function rectBind() {
  let form = $("lifeForm"), ev = cfg.life;
  rectQuestionsBind(form);
  let editing=-1;
  const cancelEdit=()=>{editing=-1;form.reset();$("rectEventSave").textContent="Olay ekle";$("rectEventCancel").hidden=true;$("lifeError").textContent="";};
  $("rectEventCancel").onclick=cancelEdit;
  $("out").querySelectorAll("[data-rect-edit]").forEach(b=>b.onclick=()=>{editing=Number(b.dataset.rectEdit);const r=ev[editing];form.reset();for(const el of form.elements){if(el.name && r[el.name]!=null)el.value=r[el.name];}$("rectEventSave").textContent="Değişiklikleri kaydet";$("rectEventCancel").hidden=false;$("lifeError").textContent="";form.scrollIntoView({block:"nearest"});});
  form.onsubmit = (e3) => {
    e3.preventDefault();
    try {
      let v = Object.fromEntries(new FormData(form));
      v.what = v.what.trim();
      v.clock = v.clock.trim();
      if (!v.what) throw Error("Olay adı girin.");
      const record=rectEventDate(v,dates[0]); record.rule=rectFixedRule(v);
      if (ev.some((r,i)=>i!==editing && r.what===record.what && r.j===record.j)) throw Error("Aynı olay zaten ekli.");
      if(editing<0)ev.push(record);else ev[editing]=record;
      cfg.chosenTime = null;
      study();
    } catch (err) {
      $("lifeError").textContent = err.message;
    }
  };
  $("out").querySelectorAll("[data-drop]").forEach(
    (b) => b.onclick = () => {
      cancelEdit();
          ev.splice(+b.dataset.drop, 1);
      cfg.chosenTime = null;
      study();
    }
  );
  $("out").querySelectorAll("[data-rect-range]").forEach(b=>b.onclick=async()=>{const panel=$("rectRangeResult");if(panel.dataset.busy)return;panel.dataset.busy="1";let cancelled=false;const signature=()=>JSON.stringify([p,cfg,dates,$("rectOffset")?.value]);const initial=signature();html("rectRangeResult",'<progress max="100" value="0"></progress> <span>0%</span> <button type="button">Taramayı iptal et</button>');panel.querySelector("button").onclick=()=>{cancelled=true;};const active=()=>$("rectRangeResult")===panel&&signature()===initial;try{const j=dates[0]+rectManualOffset($("rectOffset").value,0)/86400,r=await rectRangePreview(ev[+b.dataset.rectRange],j,pct=>{if(cancelled||!active())return false;panel.querySelector("progress").value=pct;panel.querySelector("span").textContent=Math.floor(pct)+"%";return true;});html("rectRangeResult",note("15 dakikalık örnekleme · en yakın hesaplanan temas: "+rectLocal(r.t,null,jd(ev[+b.dataset.rectRange].start||ev[+b.dataset.rectRange].when,"00:00","+00:00")-jd(ev[+b.dataset.rectRange].start||ev[+b.dataset.rectRange].when,"00:00",ev[+b.dataset.rectRange].offset))+" · fark "+deg(r.gap)+" · "+r.samples+" örnek. Puanlamaya katılmaz. Geçiş kökleri (UTC): "+(r.contacts.map(c=>rectLocal(c.t,null,0)).join(", ")||"yok")+". Örneklerden saptanan dönüşler: "+r.turns.map(c=>rectLocal(c.t,null,0)).join(", ")+". Tüm teğet ve çift geçişler garanti edilmez."));}catch(err){if($("rectRangeResult")===panel)html("rectRangeResult",note(esc(err.message)));}finally{delete panel.dataset.busy;}});
  const manual = (delta) => {
    try {
      const n = rectManualOffset($("rectOffset").value, delta);
      $("rectOffset").value = n;
      const J = dates[0], j = J+n/86400, off=jd(p.date,p.time,"+00:00")-J;
      html("rectManual",head("Referans · "+rectLocal(J,calculatedZone,off))+wheel(L(calc(J,E2)))+head("Manuel aday · "+rectLocal(j,calculatedZone,off))+wheel(L(calc(j,E2)))+para("Yalnızca önizleme; kayıtlı doğum saati değişmedi.")+(cfg.r32RectShow===1?r32RectComparison(J,j):""));
    } catch(err) { html("rectManual",note(esc(err.message))); }
  };
  $("rectMinus").onclick=()=>manual(-1);
  $("rectPlus").onclick=()=>manual(1);
  $("rectReset").onclick=()=>{ $("rectOffset").value=0; manual(0); };
  $("rectShow").onclick=()=>manual(0);
  $("rectScan").onclick=()=>rectScanRun(ev);
}
function rectManualOffset(value,delta) {
  if(String(value).trim()==="" || !Number.isInteger(Number(value))) throw Error("Tam saniye girin.");
  const n=Number(value)+delta;
  if(!Number.isInteger(n)||Math.abs(n)>7200) throw Error("Aralık ±7200 saniye.");
  return n;
}
async function rectScanRun(ev) {
  const excluded=ev.filter(e=>!rectEligible(e)).length;
  ev=ev.filter(rectEligible);
  if(excluded && !ev.length) {html("ranked",para("Kesin saatli olay yok; belirsiz olaylar puanlanmaz."));return;}
  if (!ev.length) {
    html(
      "ranked",
      para(
        "Sıralama ilk olay eklendiğinde görünür. Birden fazla bağımsız olayla karşılaştırın."
      )
    );
    return;
  }
  const panel=$("ranked"), trigger=$("rectScan"), signature=()=>JSON.stringify([p,cfg,dates,orb]);
  if(trigger.disabled)return;
  const initial=signature();
  let cancelled=false;
  trigger.disabled=true;
  html("ranked",'<progress id="rectProgress" max="100" value="0"></progress> <span id="rectProgressText">0%</span> <button id="rectStop">Taramayı iptal et</button>');
  $("rectStop").onclick=()=>{cancelled=true;};
  const active=()=>$("ranked")===panel && $("rectScan")===trigger && signature()===initial;
  try {

  const J=dates[0],zoneOffset=jd(p.date,p.time,"+00:00")-J;
  const input={J,engine:E2,h:p.h,z:p.z,node:p.node,lat:+p.lat,lon:+p.lon,orb,
    widthMinutes:[10,30,60,120][cfg.radius??1],stepSeconds:[15,30,60,120,300,1][cfg.stride??2],
    angleRule:cfg.angleRule||0,axisRule:cfg.axisRule||0,method:cfg.how||0,
    events:ev.map(({what,j,w,rule,category})=>({what,j,w,rule,category:category||'general'}))};
  const iterator=studySteps({module:69,input},createEphemerisService(sw,p));
  let progress=iterator.next();
  while(!progress.done){
    if(!active())return;
    $("rectProgress").value=progress.value;$("rectProgressText").textContent=progress.value+"%";
    await new Promise(resolve=>setTimeout(resolve,0));
    if(!active())return;
    if(cancelled){html("ranked",note("Tarama iptal edildi; kısmi sonuç kullanılmadı."));return;}
    progress=iterator.next();
  }
  const result=progress.value;
  if(!result.success)throw Error(result.errors[0].message);
  const {candidates:arr,methods,ranking,reliability,chance,skipped}=result.data;
  const byOffset=new Map(arr.map(r=>[r.n,r]));
  const ranked=ranking.map(n=>byOffset.get(n)),top=ranked[0];
    let inspect = function(r2) {
      cfg.chosenTime = r2.n;
      html(
        "scoreInfo",
        head(local(r2) + " · " + r2.pct.toFixed(3) + " / 100") + table(
          ["Olay", "Yöntem", "Gösterge", "Açı", "Fark", "Katkı"],
          r2.details.map((v) => [
            esc(v.e.what),
            ["Transit", "Solar Arc", "Progres (İkincil İlerletim)", "", "Uranyen orta nokta", "", "Uranyen Solar Arc orta nokta", "Gezegen modelleri"][v.m],
            (v.label || (v.pair ? v.pair.map(i=>names[i]).join("/") : names[v.i])) + " " + pos(v.v),
            v.a + "° " + (v.ax===null?"Kişisel nokta / orta nokta":v.ax===32?"Vertex":names[v.ax]),
            deg(v.gap),
            v.score.toFixed(4) + " / " + (v.e.w / (v.e.rule?1:methods.length)).toFixed(4)
          ])
        ) + box(button("previewCandidate", "Aday haritayı göster")) + "<div id=candidate></div>"
      );
      $("previewCandidate").onclick = () => html(
        "candidate",
        wheel(L(calc(r2.j, E2))) + para("Önizleme · ana harita saati değiştirilmedi.")
      );
    };

    const local = (r2) => rectLocal(r2.j, calculatedZone, zoneOffset), points = arr.map(
      (r2, i2) => 25 + 650 * i2 / Math.max(1, arr.length - 1) + "," + (145 - r2.pct * 1.25)
    ).join(" ");
    html(
      "ranked",
      (skipped?note(skipped+" aday değerlendirme dışında kaldı."):"")+rectReliabilityView(reliability) + rectChanceView(chance) + head("Olay dışarıda bırakma testi") + (reliability.unique<3 ? note("En az üç ayrı olay gerekli. İki olay eğitim ve doğrulama için yetersiz kabul edilir.") : table(["Dışarıda bırakılan olay","Eğitimden seçilen saat","Eğitim uyumu / 100","Dış olay uyumu / 100","Eşit aday"],reliability.held.map(x=>[esc(x.event.what),local(x),x.train.toFixed(3),x.held.toFixed(3),x.ties])) + para("Her turda bir olay puanlamadan çıkarılır. Kalan olaylarla seçilen saat, çıkarılan olayla sınanır. Bu test gerçek doğum saatini kanıtlamaz.")) + head("Aday saatler · " + arr.length + " · ilk 200 gösterilir") + note(ev.length < 2 ? "Tek olay: bağımsız doğrulama yok. Yüksek puan doğum saatinin doğruluğunu göstermez." : "Çoklu olay uyumu bağımsız doğrulama değildir; ayrı olaylarla sınayın.") + para(
        (calculatedZone ? "Tarihsel saat dilimi: " + calculatedZone : "Elle girilen sabit UTC" + p.zone) + " · " + (top.score === 0 ? "Hiçbir aday orb içinde değil." : ranked.filter((r2) => Math.abs(r2.score - top.score) < 1e-8).length + " aday en yüksek puanda.")
      ) + '<svg viewBox="0 0 700 172" style="width:100%;background:#f5f8fd" aria-label="Zamana göre puan"><path d="M25 20H675 M25 82H675 M25 145H675" stroke="#cad7e7"/><polyline points="' + points + '" fill="none" stroke="#2559b4" stroke-width="2"/><text x="25" y="165">' + local(arr[0]).slice(11,19) + '</text><text x="675" y="165" text-anchor="end">' + local(arr.at(-1)).slice(11,19) + "</text></svg><div id=scoreInfo></div>" + table(
        ["Yerel saat", "Sapma sn", "ASC", "MC", "Kural uyumu / 100"],
        ranked.slice(0, 200).map((r2) => [
          '<button data-rank="' + r2.n + '">' + local(r2) + "</button>",
          r2.n,
          pos(r2.h[0]),
          pos(r2.h[1]),
          r2.pct.toFixed(3) + bar(r2.pct)
        ])
      )
    );
    html("scoreInfo",note("Bir aday seçin. Otomatik saat önerisi yok."));
    $("ranked").querySelectorAll("[data-rank]").forEach(
      (b) => b.onclick = () => {
        inspect(arr.find((r2) => r2.n === +b.dataset.rank));
        $("scoreInfo").scrollIntoView({ block: "nearest" });
      }
    );
  } catch (err) {
    if(active())html("ranked", note(esc(err.message)));
  } finally {trigger.disabled=false;}
}
function kernelScreen() {
  let s2 = para(
    "Bir JPL DE440 .bsp dosyası seçin. Dosya tarayıcı belleğinde açılır ve sunucuya aktarılmaz. Yenileme sonrasında yeniden seçilir."
  ) + box(
    '<input type=file id=kernelInput accept=".bsp">' + button("clearKernel", "Bellekten kaldır") + choose("kernelDate", "Zaman", ["Natal", "Transit"])
  ) + "<div id=kernelStatus></div>";
  s2 += note(
    "Bağımsız geometrik kontrol · Dünya merkezli, J2000 sabit ekliptiği. Işık zamanı, sapma ve nutasyon uygulanmaz. TDB yaklaşık hesaplanır. Ana haritanın görünür boylamlarıyla doğrudan karşılaştırmayın."
  );
  if (!kernel)
    return s2 + para("Dosya seçilmedi. JPL sonucu yok.") + head("Paket doğrulaması · sabit test verileri") + para(
      "Aşağıdaki kayıtlar kullanıcı haritasından bağımsızdır. Kaynak dosya pakete gömülmedi."
    ) + table(
      ["Jülyen günü UT", "Gök cismi", "En büyük mutlak fark"],
      [
        ["2451545", "10", "0,0078″"],
        ["2461391", "10", "0,0369″"]
      ]
    );
  const j=dates[cfg.kernelDate||0],tolerance=[1,.1,.01,.001][cfg.bspTolerance||0];
  const {rows:results,above,missing}=studyResult(70,{J:j,tolerance},{kernelRows:t=>compareKernel(sw,kernel,t)});
  return s2+head(esc(kernelLabel))+choose("bspTolerance","Fark eşiği",["1″","0,1″","0,01″","0,001″"])+para("Eşik üstü "+above+" · eksik "+missing)+para(
    stampUTC(j) + " UTC · SPK tip 2 · Mars ve dış gezegenler için sistem kütle merkezleri."
  ) + table(
    ["Cisim", "NAIF", "BSP °", "Swiss °", "BSP − Swiss"],
    results.map((v, i2) => [
      body(i2),
      v.id,
      v.error ? "Eksik" : v.a.toFixed(8),
      v.error ? "—" : v.b.toFixed(8),
      v.error ? esc(v.error) : v.delta.toFixed(5) + "″" + (v.above ? " ⚠" : "")
    ])
  );
}
// R32 screen and shared candidate chart comparison. Never silently change
// ephemeris, selected chart time, or the configured mathematical method.
function r32Settings(){
 return {method:cfg.r32Method??0,mode:cfg.pm??0,key:cfg.pkey??0,target:cfg.primaryTarget??0,aspects:cfg.pasp??0,sense:cfg.psense??0,limit:[60,90,120][cfg.plimit??1],prom:cfg.r32Prom??0};
}
function r32Current(J,opt=r32Settings(),candidateJ){
 return studyResult(71,{J,lat:+p.lat,lon:+p.lon,node:p.node,engine:E2,birthTimeStatus:birthTimeStatus(p.birthTimeStatus),
   ...opt,...(candidateJ===undefined?{}:{candidateJ})},createEphemerisService(sw,p));
}
const r32Methods=["Regiomontanus · konum çemberi","Placidus klasik · orantılı yarı-yay (Ptolemaios)","RA farkı · yalnız karşılaştırma"];
function r32TargetName(t){return t<4?["ASC","MC","DSC","IC"][t]:names[t-4];}
function r32ArcLabel(a){return a===0?"Kavuşum":(a>0?"+":"−")+Math.abs(a)+"°";}
function r32MissingLabel(x){if(typeof x==="number")return names[x];const [i,t]=x.split(":").map(Number);return names[i]+" → "+r32TargetName(t);}
function r32Profile(opt){return (opt.target?r32Methods[opt.method]:"Dört eksen · ortak astronomik geometri")+" · "+["Zodyakal, enlem 0°","Mundan, gerçek RA/δ","Zodyakal, yalnız kavuşum gerçek enlem"][opt.mode]+" · "+(opt.key?"Ptolemaios 1°/yıl":"Naibod 0°59′08,33″/yıl");}
function primaryScreen(J){
 const opt=r32Settings(),controls=box(
   choose("primaryTarget","Sabit hedef",["Dört eksen",...names.slice(0,11)])+
   (opt.target?choose("r32Method","Geometri",r32Methods):"")+
   choose("r32Prom","Hareketli nokta",["Tümü",...names.slice(0,11)])+
   choose("pm","Koordinat",["Zodyakal · enlem sıfır","Mundan · gerçek RA/δ (kavuşum)","Zodyakal · kavuşum gerçek enlem, diğer ışınlar 0°"])+
   (opt.mode!==1?choose("pasp","Promisör ışını",["Kavuşum","Kavuşum ve ana açılar"]):"")+
   choose("pkey","Zaman anahtarı",["Naibod","Ptolemaios · 1° / yıl"])+
   choose("psense","Yön",["İki yön","Direkt (günlük dönüş)","Konvers (ters dönüş)"])+
   choose("plimit","Yaş sınırı",["60","90","120"],1));
 const info=note("Primer direksiyon, sekonder progres ve Solar Arc değildir. Sabit natal hedefe göre gökkürenin ekvator yayı. Direkt günlük dönüş, konvers aynı sabit hedefe ters dönüş; rol değiştirme yapılmaz. Zodyakal açı ışını ekliptik boylamda; mundan kip yalnız gerçek konum kavuşumudur. Yıllar sembolik (365,2422 gün); Ay’ın ikincil hareketi, dinamik anahtarlar ve diğer mundan açılar kapsam dışı.");
 if(birthTimeUncertain(p.birthTimeStatus))return controls+info+note("Doğum saati yaklaşık veya bilinmiyor: hassas primer direksiyon tablosu üretilmez. Rektifikasyon ekranında manuel aday duyarlılığı ayrıca incelenebilir.");
 try{
  const q=r32Current(J,opt);
  return controls+info+para(esc(r32Profile(opt))+" · RAMC "+deg(q.ramc)+" · gerçek ekliptik eğikliği "+q.eps.toFixed(6)+"° · "+q.rows.length+" kayıt. Fiziksel ekvator tropikal; sideral ekran ayarı koordinat çerçevesini değiştirmez.")+
  (opt.target&&opt.method===2?note("RA farkı yalnız referans karşılaştırmasıdır; gezegen hedefi için tam primer yöntem değildir."):"")+
  (q.missing.length?note("Hesaplanamayan veri / tanımsız kutupsal geometri: "+esc(q.missing.map(r32MissingLabel).join(", "))+". Bu sonuçlar tabloya alınmadı."): "")+
  '<div id="r32Primary">'+table(["Yaş (yıl)","Sembolik tarih UTC","Promisör","Işın","Sabit hedef","Yön","Ekvator yayı"],q.rows.map(z=>[z.age.toFixed(4),stampUTC(z.date),names[z.i],r32ArcLabel(z.a),r32TargetName(z.t),z.v===1?"Direkt":"Konvers",deg(z.arc)]))+'</div>'+
  (!q.rows.length?note("Seçili aralık ve kuralda hesaplanabilir kayıt yok."):"");
 }catch(e){return controls+info+note("Primer direksiyon hesaplanamadı: "+esc(e.message));}
}
function r32RectComparison(J,j){
 try {
  const opt=r32Settings(),a=r32Current(J,opt,j);
  const rows=a.comparison.slice(0,15).map(({row:q,match:c,days,outside})=>[
    names[q.i]+" "+r32ArcLabel(q.a)+" → "+r32TargetName(q.t),q.v===1?"Direkt":"Konvers",deg(q.arc),
    c?deg(c.arc):"Eksik",days==null?"Belirsiz / 0° sınırı":(days>0?"+":"")+days.toFixed(1),
    outside?"Yaş aralığı dışında":c?"Aday":"Eksik"
  ]);
  return head("Primer direksiyon · manuel aday duyarlılığı")+note("Yalnız aynı matematiksel kayıtların karşılaştırması; ilk 15 referans kaydı. Otomatik puana katılmaz, yaşam olayından doğum saati çıkarmaz. "+esc(r32Profile(opt)))+
  (a.missing.length||a.candidateMissing.length?note("Bir veya iki adayda eksik/tanımsız veri var."): "")+
  '<div id="r32RectComparison">'+table(["Aynı kayıt","Yön","Referans yayı","Aday yayı","Sembolik yaş farkı (gün)","Durum"],rows)+'</div>';
 }catch(e){return note("Primer aday karşılaştırması yok: "+esc(e.message));}
}

function r33GeoNames(){return [...names.slice(0,10),...starNames.map(n=>"✦ "+n)];}
function r33GeoEq(J,i){
 if(!Number.isInteger(i)||i<0||i>=10+starNames.length)return null;
 try{return i<10?at(J,i,2048).slice(0,3):r33StarAt(starNames[i-10],J,E2,2048)?.eq??null;}catch{return null;}
}
function r33GeoIdentity(i){
 if(!Number.isInteger(i)||i<0||i>=10+starNames.length)return null;
 if(i<10)return "P:"+i;
 const id=r33StarIdentity(r33Catalog,starNames[i-10]);
 return id?"S:"+id:null;
}
function r33GeoLabel(i){return r33GeoNames()[i]??"Eksik";}
function r33TimeBlocked(transit){return !transit&&birthTimeUncertain(p.birthTimeStatus);}
const r33Fmt=x=>Number.isFinite(x)?x.toFixed(5)+"°":"—";
function r33MapCoast(){return land.map(poly=>poly[0].map(([x,y],i)=>(i?"L":"M")+(x+180)+" "+(90-y)).join(" ")+"Z").join(" ");}
function r33StarScreen(t2,J,T,A2,ten){
 const epoch=cfg.starEpoch??0,now=epoch?T:J,blocked=birthTimeUncertain(p.birthTimeStatus),method=cfg.r33StarContact??0;
 const {extra,list,vals,rows,missing}=starStudyData({id:t2,starNames,search:cfg.search||'',extraIndex:cfg.extra,now,J,blocked,method,positions:A2,ten,orb,readStar:(n,j,physical)=>r33StarAt(n,j,E2,physical?2048:sid()),readPlanet:(j,i)=>at(j,i,2048).slice(0,3),home});
 let s=box(choose("starEpoch","Yıldız konum tarihi",["Natal","Transit"])+choose("r33StarContact","Natal temas ölçüsü",["Zodyakal boylam farkı","Fiziksel küresel uzaklık"]));
 if(t2===2)s+=para("Geleneksel 15 yıldız ve isteğe bağlı ek yıldız. Ülker için Alcyone kullanılır.")+choose("extra","16. yıldız",["Seçilmedi",...extra]);
 if(t2===41)s+=inp("search","Ad ile ara","")+para(starNames.length+" katalog adı · ilk 20 eşleşme. Aramayı Enter ile uygulayın.");
 s+=para(stampUTC(now)+" UTC · "+(epoch?"Transit yıldız konumu / natal gezegen referansı":"Natal yıldız ve gezegen referansı")+". "+(method?"Fiziksel küresel uzaklık (RA/δ), ekliptik boylam kavuşumuyla aynı değildir.":"Zodyakal boylam farkı; fiziksel gökküre uzaklığı değildir.")+" Orb ±"+orb+"°.");
 if(blocked)s+=note("Doğum saati yaklaşık veya bilinmiyor: natal temaslar ve ev atamaları gösterilmez; yıldız konumu girilen referans anına aittir.");
 if(missing)s+=note(missing+" katalog adı eksik, tekil olmayan veya doğrulanamayan efemeris nedeniyle atlandı. Yanlış yıldız / alternatif efemeris otomatik seçilmez.");
 s+=wheel(blocked?chartTimeFilter(A2,"Bilinmiyor"):A2,vals.map(v=>v?.zodiac.longitude??null),list);
 s+='<div id="r33StarTable">'+table(["Yıldız","Katalog kimliği","Konum","Ekliptik enlem","RA","δ","Natal ev","En yakın natal","Temas ≤ orb","Tema"],rows.map(({name:n,v,best,contacts,house,theme})=>{
  return [esc(n),v?esc(v.zodiac.canonical):"Eksik",v?pos(v.zodiac.longitude):"—",r33Fmt(v?.zodiac.latitude),r33Fmt(v?.physical.eq[0]),r33Fmt(v?.physical.eq[1]),house??"—",best?names[best.i]+" "+best.d.toFixed(3)+"°":"—",contacts.map(z=>names[z.i]).join(", ")||"—",theme];
 }))+'</div>'+note("Swiss Ephemeris · sefstars 2018. Katalog gök cisimleri ve geleneksel temalar ayrı. Temas ölçüsü değişse de çizilen dış halka zodyakal boylamdır.");
 return s;
}
function r33AstroMap(){
 const transit=cfg.mapTime??0,i=cfg.map??0,visible=!!cfg.mapHorizon;
 let s=box(choose("mapTime","Harita anı",["Natal","Transit"])+choose("mapHorizon","Ufuk",["Geometrik · merkez","Görünür · merkez (yaklaşık)"])+choose("map","Gezegen / yıldız",r33GeoNames())+button("openParan","Paran kesişimlerini aç"));
 if(r33TimeBlocked(transit))return s+note("Doğum saati yaklaşık veya bilinmiyor: natal coğrafi hatlar üretilmez. Transit anı seçilebilir.");
 const J=dates[transit],eq=r33GeoEq(J,i),gst=r33Norm(sw.swe_sidtime(J)*15),lat=+p.lat,lon=+p.lon;
 if(!eq)return s+note("Seçilen cisim için doğrulanmış fiziksel konum yok.");
 const data=astroMapData({eq,gst,lat,lon,visible});if(!data)return s+note("Konum/ekvator verisi geçersiz.");
 const {loc,rows,paths}=data;
 const colors=["#2664b4","#813fb5","#c85024","#008664","#b78821","#907c51"];
 s+=para(esc(r33GeoLabel(i))+" · "+stampUTC(J)+" UTC · RA "+r33Fmt(eq[0])+" · δ "+r33Fmt(eq[1])+" · GAST "+r33Fmt(gst)+" · fiziksel tropikal ekvator.");
 s+='<svg id="r33Map" viewBox="0 0 360 180" style="background:#eef6fa;width:100%"><path fill="#bdceda" d="'+r33MapCoast()+'"/>'+paths.map((p,k)=>'<path data-axis="'+["MC","IC","ASC","DSC","LS-ileri","LS-ters"][k]+'" fill="none" stroke-width=".8" stroke="'+colors[k]+'" '+(k===5?'stroke-dasharray="2 1"':'')+' d="'+r33MapPath(p)+'"/>').join("")+'<circle r="1.8" fill="black" cx="'+(180+lon)+'" cy="'+(90-lat)+'"/></svg>'+box(["MC","IC","ASC","DSC","Local Space ileri","Local Space ters"].map((n,i)=>'<b style="color:'+colors[i]+'">'+n+'</b>').join(""));
 s+='<div id="r33MapTable">'+table(["Hat","Seçili enlemde boylam (Doğu +)"],rows.map(([k,x])=>[k,r33Fmt(x)]))+'</div>'+
 para("Yerel geometrik yükseklik "+r33Fmt(loc.alt)+" · kuzeyden saat yönünde azimut "+r33Fmt(loc.az)+". "+(loc.az===null?"Zenit/nadirde yön tanımsız.":"Local Space iki ayrı büyük daire yarısı."))+
 note((visible?"Görünür ufuk: merkez −0,56° standart kırılma ve küresel deniz seviyesi paralaks modeli. Yükseklik, basınç ve gerçek ufuk dikkate alınmaz.":"Geometrik ufuk: kırılma ve paralaks yok.")+" MC/IC meridyen; kutuplar hariç. Teğet/kutup durumunda ASC/DSC yok. Paran geometrik ve sabit anlıdır. Zodyak projeksiyonu değil, fiziksel RA/δ.");
 return s;
}
function paranScreen(J){
 const i=cfg.parA??0,j=cfg.parB??1,scope=cfg.parScope??0,transit=cfg.parTime??0,kind=cfg.parKind??0,rad=[null,250,500,1000,2500][cfg.parRadius??0],mode=cfg.r33ParDistance??0;
 const controls=box(choose("parRadius","Yarıçap",["Dünya","250 km","500 km","1000 km","2500 km"])+choose("r33ParDistance","Uzaklık ölçüsü",["Kesişim noktasına","Paran enlem bandına"])+choose("parScope","Tarama",["Seçilen çift","Bir cisim × 10 gezegen","45 gezegen çifti"])+(scope===2?"":choose("parA","Birinci",r33GeoNames()))+(!scope?choose("parB","İkinci",r33GeoNames()):"")+choose("parTime","An",["Natal","Transit"])+choose("parKind","Eksen",["Tümü","Ufuk × ufuk","Ufuk × meridyen"]));
 if(r33TimeBlocked(transit))return controls+note("Doğum saati yaklaşık veya bilinmiyor: natal paran üretilmez. Transit anı seçilebilir.");
 if(!scope&&(i===j||r33GeoIdentity(i)!==null&&r33GeoIdentity(i)===r33GeoIdentity(j)))return controls+note("İki farklı fiziksel cisim seçin; katalog takma adları aynı cisim olabilir.");
 const time=transit?dates[1]:J,gst=r33Norm(sw.swe_sidtime(time)*15),label=["ASC","MC","DSC","IC"],pts=[],missing=new Set(),cache=new Map(),get=i=>{
  if(!cache.has(i)){const q=r33GeoEq(time,i);cache.set(i,q);if(!q)missing.add(i);}return cache.get(i);
 };
 const aa=scope===2?range(10):[i],bb=scope?range(10):[j];
 for(const a of aa)for(const b of bb){
  if(a===b||scope===2&&a>b||r33GeoIdentity(a)!==null&&r33GeoIdentity(a)===r33GeoIdentity(b))continue;
  const A=get(a),B=get(b);if(!A||!B)continue;
  for(const hit of r33Parans(A,B,gst)){
   if(kind&&kind!==1+hit.a%2+hit.b%2)continue;
   const km=r33Distance(+p.lat,+p.lon,hit.latitude,hit.longitude),band=Math.abs(+p.lat-hit.latitude)*R33_D*R33_R;
   if(km===null)continue;
   const value=mode?band:km;if(rad!==null&&value>rad)continue;
   pts.push({...hit,first:a,second:b,km,band,value});
  }
 }
 pts.sort((a,b)=>a.value-b.value);
 return controls+para(stampUTC(time)+" UTC · fiziksel RA/δ, geometrik sabit zamanlı kesişim. "+(mode?"Enlem bandına dik kuzey-güney uzaklık":"Kesişim noktasına küresel uzaklık")+" ile sıralı.")+
 (missing.size?note("Eksik cisimler: "+esc([...missing].map(r33GeoLabel).join(", "))+". Sonuçlar eksik kapsamdadır."):"")+
 '<svg id="r33ParanMap" viewBox="0 0 360 180" style="background:#edf5fc;width:100%"><path fill="#bdceda" d="'+r33MapCoast()+'"/>'+
 (mode?pts.map(v=>'<path fill="none" stroke="#7089b8" stroke-width=".25" d="M0 '+(90-v.latitude).toFixed(3)+' L360 '+(90-v.latitude).toFixed(3)+'"/>').join(""):"")+
 pts.map((v,k)=>'<circle r="2" cx="'+(180+v.longitude)+'" cy="'+(90-v.latitude)+'" fill="#265baf"/>'+(pts.length<=30?'<text x="'+(180+v.longitude)+'" y="'+(90-v.latitude+.9)+'" fill="white" font-size="2.6" text-anchor="middle">'+(k+1)+'</text>':"")).join("")+'</svg>'+
 '<div id="r33ParanTable">'+table(["No","Birinci","İkinci","Kesişim km","Enlem bandı km","Enlem °","Boylam °"],pts.map((v,k)=>[k+1,esc(r33GeoLabel(v.first))+" "+label[v.a],esc(r33GeoLabel(v.second))+" "+label[v.b],v.km.toFixed(1),v.band.toFixed(1),v.latitude.toFixed(5),v.longitude.toFixed(5)]))+'</div>'+
 para(pts.length+" kesişim · doğu/kuzey pozitif.")+note("Kutuplar, teğet ufuklar ve çakışan düzlemler ayrı nokta üretmez. MC/IC × MC/IC tekil kutup-dışı nokta değildir. Enlem bandı aynı sabit RA/δ'yı döndüren geometrik yaklaşım; gün içinde gezegen hareketli gerçek olay eşzamanlılığı değil.");
}
function r33Relocation(J,A2){
 const controls=box(inp("rel","Yer","Ankara")+inp("rla","Enlem",39.9334)+inp("rlo","Boylam",32.8597));
 if(birthTimeUncertain(p.birthTimeStatus))return controls+note("Doğum saati yaklaşık veya bilinmiyor: relokasyonun ev/eksen haritası hesaplanmaz.");
 const location=relocationCoordinates(cfg.rla??39.9334,cfg.rlo??32.8597);
 if(!location)return controls+note("Enlem ve boylamı geçerli sayısal koordinat olarak girin.");
 let v=L(calc(J,E2,{...p,...location}));
 if(!v)return controls+note("Relokasyon hesaplanamadı.");
 const {good,shown}=relocationView(v,chartTimeFilter);
 return controls+para("Aynı doğum anı · "+stampUTC(J)+" UTC · "+esc(cfg.rel??"Ankara")+". Yer adı etikettir; hesap koordinatlardan yapılır. Gezegenlerin jeosantrik boylamları sabit, eksen ve evler yeni konuma göre.")+
 (!good?note("Bu enlem/ev sisteminde geçerli ev/eksen verisi eksik. Eksik değerler kullanılmaz."):"")+wheel(shown)+
 '<div id="r33Relocation">'+table(["Gösterge","Natal","Yeni yer","Natal ev","Yeni ev"],range(31).map(i=>[body(i),pos(A2[i]),pos(shown[i]),home(A2[i],A2),good?home(v[i],v):"—"]))+'</div>';
}

function relationshipTimeFilter(v,uncertain){return uncertain?chartTimeFilter(v,'Bilinmiyor'):v;}
function relationshipTimeFlags(){return relationshipTimeFlagsCore(p.birthTimeStatus,cfg.partnerBirthTimeStatus,cfg.contactUnknownA,cfg.contactUnknownB);}
function relationshipExactRows(base,movers,from,to,step=0.125){return relationshipExactRowsCore(crossings,base,movers,from,to,step);}
function relationshipExtraScan(targets,movers,from,to,step=0.125){return relationshipExtraScanCore(crossings,targets,movers,from,to,step);}
function relationshipExtraExact(base,T,engine,epoch,mode,showControls,days,pair=null){
 const controls=showControls?box(choose('relExtraExact','Ek kesin temaslar',['Kapalı','Asteroid transitleri','Uranyen eksen transitleri'],0)):'';
 const choice=Number(cfg.relExtraExact||0);if(!choice)return controls;
 if(mode!==0||(!pair&&!Number.isFinite(epoch)))return controls+note('Ek tarama yalnızca transit için uygulanır.');
 const data=relationshipExtraExactData({base,T,engine,epoch,days,pair,choice,dialIndex:cfg.relUDial??1,entriesInput:ringMinorEntries(),names,skyPoint,uranianExtraPoints,precisionNatal,uranianSelectedScanBodies,uranianScanRead,precisionPoint,scan:crossings});
 if(data.limited)return controls+note('Ek tarama sınırı: 7 gün, 4000 hedef, 40 hareketli gösterge, 80000 hedef-gösterge çifti. Seçimi azaltın.');
 const {r,targets,extras}=data;
 const label=n=>n.split(' / ').map(x=>/^\d+$/.test(x)?names[Number(x)]??x:x).join(' / ');
 return controls+head('Ek kesin transit temasları')+para(r.events.length+' temas · UTC · '+targets.size+' hedef')+table(['UTC','Hareketli','Sabit hedef','Açı / eksen','Hız'],r.events.slice(0,250).map(e=>[stampUTC(e.t),esc(e.m),esc(label(e.n)),e.a+'°',e.speed.toFixed(8)]))+(r.events.length>250?note('İlk 250 temas gösteriliyor.'): '')+(r.missing.length?note('Eksik tarama: '+esc(r.missing.join(', '))):'')+(extras.some(e=>!Number.isFinite(e.x))?note('Bazı sabit asteroid konumları eksik.'): '');
}
function relationshipExactTable(base,T,engine,epoch,mode,showControls,customMovers=null,pair=null){
 const controls=showControls?box(inp('relExactDays','Kesin temas tarama süresi (1–90 gün)',7)+choose('relExactRun','Kesin temas taraması',['Kapalı','Çalıştır'],0)):'';
 if(Number(cfg.relExactRun)!==1)return controls;
 const days=Number(cfg.relExactDays??7);if(!Number.isInteger(days)||days<1||days>90)return controls+note('Tarama süresi 1–90 tam gün olmalı.');
 const r=relationshipExactData({base,T,engine,epoch,mode,days,customMovers,read:point,solarMover:uranianSolarMover,progressMover:uranianProgressMover,nodeBlocked:precisionNodeBlocked,precisionNatal,scan:crossings});
 const extra=relationshipExtraExact(base,T,engine,epoch,mode,showControls,days,pair);
 return controls+extra+head('Kesin ilişki temasları')+para(stampUTC(T)+' – '+stampUTC(T+days)+' · UTC · '+r.events.length+' temas')+table(['UTC','Hareketli','Sabit','Açı','Hız °/gün'],r.events.slice(0,250).map(e=>[stampUTC(e.t),body(e.i),body(e.j),e.a+'°',e.speed.toFixed(8)]))+(r.events.length>250?note('İlk 250 temas gösteriliyor.'):'' )+(r.missing.length?note('Eksik tarama: '+r.missing.map(i=>names[i]).join(', ')):'' );
}
// Progress each natal chart independently, then combine corresponding positions.
function compositeForecastMovers(pair,engine,mode,read=point){return compositeForecastMoversCore(pair,engine,mode,read,uranianSolarMover,uranianProgressMover);}
function relationshipForecast(base,T,engine,epoch=null,showControls=true,pair=null){
 const controls=showControls?box(choose('relForecastMode','Öngörü yöntemi',['Transit','Solar Arc','Sekonder progresyon'])+inp('relForecastOrb','Öngörü orb (0–5°)',1)):'';
 const mode=Number(cfg.relForecastMode||0),limit=Number(String(cfg.relForecastOrb??1).replace(',','.'));
 if(!Number.isFinite(limit)||limit<0||limit>5)return controls+note('Orb 0–5° olmalıdır.');
 if(mode!==0&&!pair&&!Number.isFinite(epoch))return controls+note('Kompozit için tek doğum anı yoktur; bu yöntem burada uygulanmaz.');
 const {moving,rows,movers}=relationshipForecastData(base,T,engine,epoch,mode,limit,pair,point,uranianSolarMover,uranianProgressMover);
 if(pair&&mode!==0){
 return controls+head('Kompozit · '+(mode===1?'Solar Arc':'Sekonder progresyon'))+note('Her kişinin haritası kendi doğum anından ilerletilir; ardından kısa yay orta noktaları alınır.')+para('Hedef UTC: '+stampUTC(T))+table(['Hareketli','Sabit','Açı','Orb farkı'],rows.map(r=>[body(r.i),body(r.j),r.a+'°',r.orb.toFixed(6)+'°']))+(moving.some(x=>!Number.isFinite(x))?note('Eksik veya belirsiz orta noktalar dışlandı.'): '')+relationshipExactTable(base,T,engine,null,mode,showControls,movers);}
 return head('İlişki öngörüsü · '+['Transit','Solar Arc','Sekonder progresyon'][mode])+controls+para('Hedef UTC: '+stampUTC(T)+' · '+rows.length+' temas · hareketli gezegen → sabit harita')+table(['Hareketli','Sabit','Açı','Orb farkı'],rows.map(r=>[body(r.i),body(r.j),r.a+'°',r.orb.toFixed(6)+'°']))+(moving.some(x=>!Number.isFinite(x))?note('Eksik efemeris konumları dışlandı.'):'' )+relationshipExactTable(base,T,engine,epoch,mode,showControls,null,pair);
}
// R26: Ebertin, Contact Cosmogram (1974) pp.9–11,25,28.
// The DISPLAY is always 90°; CONTACT family defaults to 45° multiples,
// since odd multiples of 45° are opposed across the dial.
function contactMissingNote(A,B,rows=contactCosmogramData(A,B,false,false).missing){
 return rows.length?note('Eksik göstergeler temas hesabından çıkarıldı: '+rows.map(r=>esc(relationshipPersonName(r.i+1))+': '+r.missing.map(j=>esc(names[j])).join(', ')).join(' · ')+'. Boş sonuç kesin temas yokluğu anlamına gelmez.'): '';
}
function contactCosmogramDial(A,B){
 const {svg,rows}=contactDialRender(A,B,relationshipPersonName,names,body,esc);
 return head('Contact Cosmogram · 90° kadran')+para('<span style="color:#2563eb">Dış halka: '+esc(relationshipPersonName(1))+'</span> · <span style="color:#c2410c">İç halka: '+esc(relationshipPersonName(2))+'</span>')+svg+para('İşaretler gerçek kadran konumundadır; çakışan göstergeler aşağıdaki listede ayrı ayrı görünür.')+table(['Kişi','Gösterge','90° kadran konumu'],rows);
}
function contactPersonalTable(A,B,limit,period){
 return [A,B].map((v,i)=>{const rows=contactPersonalRows(v,limit,period);return head('Kişisel orta noktalar · '+esc(relationshipPersonName(i+1)))+para(rows.length+' temas · aynı kişinin doğum haritası')+table(['Gösterge','Orta nokta','Eksen açısı','Orb farkı'],rows.map(r=>[body(r.i),body(r.j)+' / '+body(r.k),contactAxisLabel(r),(r.error*60).toFixed(3)+'′']));}).join('');
}
function contactTransitTable(A,B,T,engine,limit,period){
 if(!Number.isFinite(T))return para('Transit tarihi geçersiz.');
 const {rows,missing}=contactTransitResult(A,B,T,engine,limit,period,point);
 const fmt=t=>body(t.j)+(t.k===null?'':' / '+body(t.k))+' ('+contactAxisLabel(t)+' · '+(t.error*60).toFixed(3)+'′)';
 return head('Ebertin · Ortak transit tetiklemeleri')+para('Hedef UTC: '+stampUTC(T)+' · Her iki kişide aynı transit göstergesinin '+period+'° katları ailesine teması. Anlık tarama; kesin temas zamanı değildir.')+table(['Transit',esc(relationshipPersonName(1)),esc(relationshipPersonName(2)),'Ortak natal eksen (≤1°)'],rows.map(r=>[body(r.i),r.a.map(fmt).join('<br>'),r.b.map(fmt).join('<br>'),contactJointPairs(r,Math.min(limit,1),period).map(t=>fmt(t.a)+' ↔ '+fmt(t.b)+' · '+(t.error*60).toFixed(3)+'′').join('<br>')||'Yok — ayrı tetiklemeler']))+(missing.length?para('Eksik efemeris konumları dışlandı.'):'');
}
function contactSolarTable(A,B,J,K,T,engine,limit,period){
 const read=t=>point(t,0,engine),method=Number(cfg.contactSolarMethod??0);
 const title=head('Ebertin · Solar Arc direksiyonları')+box(choose('contactSolarMethod','Güneş yayı yöntemi',['Gerçek Güneş yayı','Naibod · ortalama Güneş yayı'],0));
 if(![0,1].includes(method))return title+para('Geçersiz Güneş yayı yöntemi.');
 const fmt=(r)=>body(r.j)+(r.k===null?'':' / '+body(r.k));
 const names2=[esc(relationshipPersonName(1)),esc(relationshipPersonName(2))];
 let out=title+para('Hedef UTC: '+stampUTC(T)+' · Her kişi için bağımsız '+(method===0?'gerçek Güneş yayı; 1 gün / 365,2422 gün':'Naibod: 59′ 8,33″ / tropik yıl')+'. Tüm natal boylamlar (ASC/MC dahil, güvenilir ise) aynı yayla döndürülür. Anlık temas; kesin zaman değildir.');
 for(const [i,d] of contactSolarData(A,B,J,K,T,read,method,limit,period).entries()){
 if(!d){out+=note(names2[i]+' · Doğum öncesi hedef tarih veya eksik Güneş efemerisi; direksiyon atlandı.');continue;}
 const m=Math.round(d.arc*60);
 out+=head(names2[i]+' · Solar Arc '+Math.floor(m/60)+'° '+String(m%60).padStart(2,'0')+'′');
 for(const [j,rows] of d.rows.entries()){
 out+=para(names2[i]+' → '+names2[j]+' · '+(i===j?'Kişisel':'Karşılıklı')+' · '+rows.length+' temas')+table(['Direksiyon göstergesi','Natal gösterge / orta nokta','Eksen açısı','Orb farkı'],rows.map(r=>[body(r.i),fmt(r),contactAxisLabel(r),(r.error*60).toFixed(3)+'′']));
 }
 }
 return out;
}
function contactGraphTable(A,B,T,engine){
 const days=Number(cfg.contactGraphDays??90),i=Number(cfg.contactGraphPlanet??6),mode=Number(cfg.contactGraphTargets??0),movingMode=Number(cfg.contactGraphMoving??0),k=Number(cfg.contactGraphSecond??8);
 const controls=head('Ebertin · 45° grafik efemeris')+box(inp('contactGraphDays','Gün (30, 90 veya 180)',90)+choose('contactGraphMoving','Hareketli gösterge',['Gezegen','Orta nokta'])+choose('contactGraphPlanet','Transit gezegeni / ilk gösterge',names.slice(0,11))+choose('contactGraphSecond','Orta nokta ikinci gösterge',names.slice(0,11))+choose('contactGraphTargets','Natal seviyeler',['Gezegenler','Gezegenler ve orta noktalar']));
 if(![30,90,180].includes(days)||!Number.isInteger(i)||i<0||i>10||!Number.isFinite(T)||![0,1].includes(mode)||![0,1].includes(movingMode)||(movingMode===1&&(!Number.isInteger(k)||k<0||k>10||k===i)))return controls+para('Grafik ayarları geçersiz.');
 const {svg,samples}=contactGraphRender(A,B,T,days,i,mode,movingMode,k,(u,v)=>point(u,v,engine),relationshipPersonName,names,esc);
 return controls+para('Başlangıç UTC: '+stampUTC(T)+' · '+days+' gün · '+body(i)+(movingMode===1?' / '+body(k):'')+' · günlük örnekleme; 0°, 45°, 90°, 135° ve 180° aynı grafik seviyesinde katlanır. Kesin temas zamanı değildir.')+para('Mavi: '+esc(relationshipPersonName(1))+' · Turuncu: '+esc(relationshipPersonName(2))+' · Yeşil: transit')+svg+'</svg>'+para('Eksik günlük konum: '+samples.filter(s=>s.positions[i]===null).length+' / '+samples.length+'. Kadran sınırında çizgi bölünür.');
}

function contactMidpointPairTable(A,B,limit,period){
 const rows=contactMidpointPairs(A,B,limit,period);
 return head('Karşılıklı orta nokta eksenleri')+para(rows.length+' temas · Ebertin, Contact Cosmogram, s. 25')+table([esc(relationshipPersonName(1)),esc(relationshipPersonName(2)),'Eksen açısı','Orb farkı'],rows.map(r=>[body(r.a.j)+' / '+body(r.a.k),body(r.b.j)+' / '+body(r.b.k),(r.angle%180)+'°',(r.error*60).toFixed(3)+'′']));
}
function contactCosmogramTable(A,B,T,engine,J,K){
 const [unknownA,unknownB]=relationshipTimeFlags();
 const data=contactCosmogramData(A,B,unknownA,unknownB,cfg.contactCosmoOrb,cfg.contactFamily);
 A=data.A; B=data.B; const {limit,period,rows}=data;
 const controls=head('Ebertin · Contact Cosmogram (ön sürüm)')+box(inp('contactCosmoOrb','Temas orb (0–1°)',1)+choose('contactFamily','Temas ailesi',['Ebertin · 0°, 45°, 90°, 135°, 180°','Yalnız 90° katları'],0)+choose('contactUnknownA','1. kişi doğum saati',['Girilen saat','Bilinmiyor / varsayımsal'])+choose('contactUnknownB','2. kişi doğum saati',['Girilen saat','Bilinmiyor / varsayımsal']))+(unknownA||unknownB?note('Varsayımsal saat: ilgili kişinin ASC/MC değerleri Contact Cosmogram ve bağlı tablolardan çıkarıldı. Ay dahil gezegen konumları ve zamanlama yaklaşık; girilen saat otomatik değiştirilmez. Bu seçim diğer ilişki ekranlarını etkilemez.'):'');
 if(!data.valid)return controls+para('Orb 0–1° olmalıdır.');
 const name=s=>esc(relationshipPersonName(s));
 const label=r=>r.k===null?body(r.j):body(r.j)+' / '+body(r.k);
 const render=(title,list)=>head(title)+para(list.length+' temas')+table(['Kişi','Gösterge','Karşı kişi','Gösterge / orta nokta','Açı (eksen)','Orb farkı'],list.map(r=>[name(r.side==='AB'?1:2),body(r.i),name(r.side==='AB'?2:1),label(r),contactAxisLabel(r), (r.error*60).toFixed(3)+'′']));
 return controls+contactMissingNote(A,B,data.missing)+contactCosmogramDial(A,B)+para('90° kadran: kavuşum, kare ve karşıt aynı konumda; 45° ve 135° kadranın karşı noktasında aranır (Ebertin, The Contact Cosmogram, 1974, s. 9–11). Yalnız 90° katları seçilirse 45°/135° listeden çıkar. 45° grafik her iki aileyi üst üste gösterir. Orta noktalar iki yönlü eksen olarak değerlendirilir. Doğum saati bilinmiyorsa Ay ve Ay içeren orta noktalar yaklaşık olabilir; ASC/MC yalnız güvenilir doğum saatiyle yorumlanmalıdır. Astrolojik sembolik yöntemdir.')+render('Karşılıklı göstergeler',rows.filter(r=>r.k===null))+render('1. kişi → 2. kişi orta noktaları',rows.filter(r=>r.k!==null&&r.side==='AB'))+render('2. kişi → 1. kişi orta noktaları',rows.filter(r=>r.k!==null&&r.side==='BA'))+contactMidpointPairTable(A,B,limit,period)+contactPersonalTable(A,B,limit,period)+contactTransitTable(A,B,T,engine,limit,period)+contactSolarTable(A,B,J,K,T,engine,limit,period)+contactGraphTable(A,B,T,engine);
}

function relationshipTable(A,V){
 const {rows,houses}=relationshipSynastryData(A,V,orb,home);
 return head("Sinastri · karşılıklı ana açılar")+table(["Kişi A","Kişi B","Açı","Orb farkı"],rows.map(r=>[body(r.i),body(r.j),r.angle+"°",Math.abs(r.residual).toFixed(6)+"°"]))+para(rows.length+" temas · ortak orb ±"+orb+"°")+head("Karşılıklı ev yerleşimleri")+table(["Gösterge","A → B evi","B → A evi"],houses.map(r=>[body(r.i),r.a,r.b]));
}
function relationshipMinorTable(A,B,J,K){
 const entries=ringMinorEntries();
 const raw=String(cfg.relMinorOrb??2).trim().replace(',','.');
 const limit=Number(raw);
 const controls=box(inp('relMinorOrb','Asteroid orb (0–15°)',2));
 if(!raw||!Number.isFinite(limit)||limit<0||limit>15)return controls+note('Asteroid orb değeri 0–15° olmalıdır.');
 if(!entries.length)return controls+para('Asteroid analizi için harita katmanlarından asteroid seçin.');
 const {a,b,rows,missing,houses}=relationshipMinorData(A,B,J,K,entries,limit,skyPoint,home);
 const label=i=>{const e=entries.find(e=>e.i===i);return e?infoButton(e.j,e.n):body(i)};
 return head('Sinastri · asteroid açıları')+controls+para(rows.length+' temas · '+entries.length+' seçili asteroid · ±'+limit+'°')+(missing.length?note('Eksik efemeris: '+missing.map(e=>esc(e.n)).join(', ')):'')+table(['Kişi A','Kişi B','Açı','Orb farkı'],rows.map(r=>[label(r.i),label(r.j),r.angle+'°',Math.abs(r.residual).toFixed(6)+'°']))+head('Asteroidlerin karşılıklı evleri')+table(['Asteroid','A → B evi','B → A evi','Kişisel / kaynak temaları'],houses.map(({e,a,b})=>[label(e.i),a,b,esc(minorPersonal(e.id)??(minorInfo(e.j)?.words||[]).join(', '))]));
}
function mapHorizonAngle(eq,lat,visible){return r33HourAngle(eq,lat,visible)??NaN;}
function astroPair(A2, V) {
  const rows = chartPairRows(A2,V,aspect,diff,body);
  return head("Haritalar arası ana açılar") + table(
    ["Natal", "İkinci", "Açı"],
    rows.map((r2) => r2.slice(0, 3))
  ) + para(rows.length + " temas · orb ±" + orb + "°");
}
function r31Offset(date,zone){return Math.round((jd(date,"00:00","+00:00")-jd(date,"00:00",zone))*86400)/86400;}
function r31HoursAt(T,engine,lon,lat,offset){return r31HourEngine(sw,engine,lon,lat,offset).at(T);}
function r31Altitude(t,i,engine,lon,lat){return r31AltitudeCore(sw,t,i,engine,lon,lat);}
function r31Houses(t){
  const sys="PKEWRC"[houses.indexOf(p.h)];
  if(!sys)throw Error("Seçili ev sistemi geçersiz.");
  const h=sw.swe_houses_ex(t,sid(),+p.lat,+p.lon,sys),cusps=h.cusps.slice(1),ac=h.ascmc[0];
  if(!r31HouseInfo(cusps,ac,ac))throw Error("Evler/ASC doğrulanamadı; seçim verisi eksik.");
  return {cusps,ac};
}

function r31HourScreen(T,engine,day0){
  const off=r31Offset(p.transit,p.tz),hours=r31HourEngine(sw,engine,+p.lon,+p.lat,off),current=hours.at(T);
  const day=cfg.r31HourDay===1?hours.get(day0):current?.day;
  const stamp=t=>'<button data-time="'+t+'">'+stampUTC(t)+'</button>',local=t=>stampUTC(t+off);
  let s=choose("r31HourDay","Saat tablosu",["Hedef anın gezegen günü","Seçilen takvim gününün doğuşu"])+para("Lilly, Christian Astrology II, bölüm XCVII: gün doğuşundan batışa ve batıştan ertesi doğuşa 12 eşit parça; gezegen sırası kesintisiz. Görünür üst Güneş kenarı, standart atmosfer, deniz seviyesi. Yerel saat UTC"+p.tz+" (sabit); DST otomatik ileri tarihe uygulanmaz.");
  if(current)s+=head("Etkin gezegen saati")+para("Gezegen günü: "+local(current.day.rise).slice(0,10)+" · "+names[current.lord]+" · "+(current.night?"Gece ":"Gündüz ")+(current.hour%12+1)+" · "+names[current.ruler]+" · "+local(current.start)+" – "+local(current.end));
  else s+=note("Hedef anı saran ardışık doğuş/batış yok veya veri eksik; gezegen saati belirlenmedi.");
  if(!day)return s+note("Bu gezegen günü için 24 saatlik bölünme hesaplanamadı (kutup gündüzü/gecesi veya eksik veri).");
  return s+'<div id="r31Hours">'+para("Doğuş "+local(day.rise)+" · Batış "+local(day.set)+" · Ertesi doğuş "+local(day.next)+" · Gündüz saati "+((day.set-day.rise)*120).toFixed(3)+" dk / gece "+((day.next-day.set)*120).toFixed(3)+" dk.")+
    table(["Saat","Yönetici","Başlangıç UTC","Bitiş UTC","Yerel başlangıç–bitiş","Hedef"],day.rows.map(r=>[(r.night?"Gece ":"Gündüz ")+(r.index%12+1),body(r.ruler),stamp(r.start),stamp(r.end),local(r.start)+" – "+local(r.end),T>=r.start&&T<r.end?"Etkin":""]))+"</div>";
}
function r31ElectionScreen(T,engine,angles){
  const days=[1,7,30][cfg.edays??1]??7,step=[15,30,60,180][cfg.stepE??2]/1440,i2=cfg.elA??3,j=cfg.elB??5;
  const topic=cfg.r31Topic??0,topicGate=cfg.r31TopicGate??0,off=r31Offset(p.transit,p.tz),policy=cfg.r31ElOrb??1;
  const read=(t,i)=>precisionPoint(t,i,engine),hours=r31HourEngine(sw,engine,+p.lon,+p.lat,off);
  const stamp=t=>'<button data-time="'+t+'">'+stampUTC(t)+'</button>';
  const orbName=["Sabit orb","Lilly dar","Lilly geniş"][policy];
  let s=para(stampUTC(T)+" UTC · "+esc(p.place))+box(
    choose("sunE","Güneş",["Serbest","Ufuk üstü","Ufuk altı"])+choose("edays","Gün",["1","7","30"],1)+choose("stepE","Dakika",["15","30","60","180"],2)+
    choose("moonS","Ay",["Tüm burçlar",...signNames])+choose("ascS","ASC",["Tüm burçlar",...signNames])+
    choose("elA","A",names.slice(0,10),3)+choose("elB","B",names.slice(0,10),5)+choose("eleAsp","Açı",["Serbest",...angles.map(a=>a+"°")])+
    choose("retroE","Merkür",["Serbest","İleri","Retro"])+choose("approach","Açı evresi",["Serbest","Yaklaşan","Uzaklaşan","Kesin","Bağıl durağan"])+
    choose("eVoc","Ay boşlukta",["Serbest","Hariç tut · klasik 7","Hariç tut · modern 10","Yalnız boşlukta · klasik 7","Yalnız boşlukta · modern 10"])+
    choose("weekday","Yerel gün",["Her gün","Pazartesi","Salı","Çarşamba","Perşembe","Cuma","Cumartesi","Pazar"])+choose("houseE","A gezegeninin evi",["Tüm evler",...range(12,1).map(h=>h+". ev")])
  );
  s+=head("Klasik seçim filtreleri")+box(
    choose("r31ElOrb","Klasik Ay orb politikası",["Genel sabit","Lilly dar","Lilly geniş"],1)+
    choose("r31Hour","Gezegen saati",["Serbest",...names.slice(0,7)])+choose("r31DayLord","Gezegen günü",["Serbest",...names.slice(0,7)])+
    choose("r31Phase","Ay ışığı",["Serbest","Büyüyen","Küçülen"])+choose("r31Speed","Ay 24 saatlik hareket",["Serbest","En az 12°","12° altında ve yavaşlayan"])+
    choose("r31Beam","Ay Güneş yakınlığı",["Serbest","17° ışın dışında","17° içinde"])+
    choose("r31Burnt","Dorotheus yanık yol · tüm Terazi/Akrep",["Serbest","Hariç tut"])+
    choose("r31MoonMal","Klasik Ay malefik orb bağlantısı",["Serbest","Mars/Satürn bağlantısı yok","Mars/Satürn yaklaşan bağlantısı yok"])+
    choose("r31Next","Ay'ın bir sonraki kesin ana açısı",["Serbest","Venüs/Jüpiter · 0/60/120°","Venüs/Jüpiter · 0/60/120° ve mevcut orb sürekli","Kesin açı var; Mars/Satürn 0/90/180° değil","Mevcut yaklaşan klasik orb ve süreklilik"])+
    choose("r31HouseGate","Köşe ev filtresi",["Serbest","Ay","ASC yöneticisi","Ay ve kendi yöneticisi"])+choose("r31Home","Köşe ev modeli",["Seçili ev sistemi","Tam burç"])+
    choose("r31Topic","Konu gezegenleri (Dorotheus V.30)",["Genel","Ticaret/öğrenim · Merkür","Evlilik/sanat · Venüs","Arazi · Satürn ve Jüpiter","Resmi işler · Jüpiter","Açık işler · Güneş ve Jüpiter"])+
    choose("r31TopicGate","Konu gezegen filtresi",["Yalnız göster","İleri ve ışın dışında","İleri, ışın dışında, kendi asaleti var"])
  )+para("Dorotheus V.5/V.30: Ay, yöneticisi, ASC ve konu gezegeni ayrı; bu filtreler kullanıcı tercihleridir, tam tarihsel hüküm veya başarı puanı değildir. 17° sabit ışın eşiği Lilly profili; gerçek görünürlük modeli değildir. 12° = takip eden 24 saatte gerçek boylam yayı, büyüme/küçülme ışık yönünden ayrıdır. "+orbName+"; burç ilişkisi koşulu. Sabit UTC farkı "+p.tz+".");
  if(i2===j)throw Error("A ve B farklı olmalı.");
  if(cfg.approach&&!cfg.eleAsp)throw Error("Açı evresi için belirli bir açı seçin.");
  if(topicGate&&!topic)throw Error("Konu gezegen filtresi için önce bir konu seçin.");
  const angle=cfg.eleAsp?angles[cfg.eleAsp-1]:null;
  const moonCalendar=r31MoonCalendar(read,T,cfg.r31Next?days:1);
  const voc=cfg.eVoc?r29VocCalendar(read,T,T+days,r29VocIds(cfg.eVoc%2===0?1:0)):null;
  if(voc)s+=para("Ay boşlukta filtresi: son kesin ana açı–burç girişi, "+(cfg.eVoc%2===0?"modern 10":"klasik 7")+"; Lilly'nin orb tanımı değildir.");
  const lunar=r31Lunar(read,T,policy,orb),lc=moonCalendar.at(T,lunar),hs=r31Houses(T),sect=lotSect(T,engine,+p.lon,+p.lat),ascLord=rulers[Math.floor(hs.ac/30)],h0=hours.at(T);
  const htext=(i)=>{const h=r31HouseInfo(hs.cusps,hs.ac,lunar.q[i][0]);return h?h.selected+". ev / "+h.whole+". tam burç":"—";};
  const contact=e=>e?body(e.i)+" "+e.angle+"° · "+stamp(e.t):"—";
  const alt=r31Altitude(T,1,engine,+p.lon,+p.lat);
  s+='<div id="r31Diagnostics">'+head("Seçilen an · kaynak göstergeleri")+table(["Gösterge","Hesap"],[
    ["Ay ışığı / elongasyon",lunar.phase+" · "+lunar.elong.toFixed(4)+"°"],
    ["Ay hareketi (önceki / sonraki 24 saat)",lunar.pastArc.toFixed(4)+"° / "+lunar.arc.toFixed(4)+"° · "+(lunar.slow?"12° altında":"≥12°")+" · "+(lunar.slowing?"Yavaşlıyor":"Hızlanıyor/eşit")],
    ["Işın / yanık yol", (lunar.underRays?"17° içinde":"17° dışında")+" / "+(lunar.burnt?"Terazi/Akrep":"Terazi/Akrep dışında")],
    ["Ay'ın 12. parçası",pos(lunar.twelfth)+" · "+body(lunar.twelfthLord)+(lunar.twelfthLord===4||lunar.twelfthLord===6?" · Mars/Satürn":"")],
    ["Önceki klasik kesin Ay açısı",contact(lc.prev)],["Hedef ana eşzamanlı temas",contact(lc.now)],["Burçtaki sonraki kesin Ay açısı",contact(lc.next)+(lc.continuous?" · mevcut uygulama sürekli":"")],
    ["Klasik malefik orb ilişkileri",lunar.malefics.map(v=>body(v.i)+" "+v.angle+"° "+v.phase).join(" · ")||"Yok"],
    ["Ay / yöneticisi",htext(1)+" · "+body(lunar.moonLord)+" "+htext(lunar.moonLord)],
    ["ASC / ASC yöneticisi",pos(hs.ac)+" · "+body(ascLord)+" "+htext(ascLord)],
    ["Ay geometrik ufuk / sekt",alt===null?"Belirsiz":alt.toFixed(3)+"° (jeosantrik) · "+(sect===1?"Gündüz":sect===0?"Gece":"Belirsiz")],
    ["Gezegen günü/saati",h0?body(h0.lord)+" / "+body(h0.ruler)+" · "+stamp(h0.start)+" – "+stamp(h0.end):"Hesaplanamadı"]
  ])+head("Konu ve temel yöneticilerin asaletleri")+table(["Gezegen","Ev / tam burç","Hareket","Güneş ışınları","Asaletler (Mısır terimi)"],
    [...new Set([1,lunar.moonLord,ascLord,...R31_TOPICS[topic]])].map(i=>[body(i),htext(i),lunar.q[i][1]>1e-7?"İleri":lunar.q[i][1]<-1e-7?"Retro":"Durağan",i===0?"—":r29Dist(lunar.q[i][0],lunar.q[0][0])<=R31_BEAM?"17° içinde":"17° dışında",r31DignityAt(i,lunar.q[i][0],sect).join(" / ")||"—"]))+"</div>";
  const scan=r31ElectionScan({cfg,T,days,step,i2,j,angle,read,orb,off,policy,hours,moonCalendar,voc,houses:r31Houses,sectAt:x=>lotSect(x,engine,+p.lon,+p.lat),topic,topicGate});
  const {exact,count,missingHours,missingSect,missingHouses}=scan;
  const rows=scan.rows.map(r=>[stamp(r.x),pos(r.moon),pos(r.ac),deg(r.sep),r.phase,r.mercury,r.hour?body(r.hour.lord)+" / "+body(r.hour.ruler):"—",r.next?contact(r.next.next)+(r.next.continuous?" ✓":""):"—"]);
  if(missingHours||missingSect||missingHouses)s+=note("Eksik veri nedeniyle eşleşme sayılmayan örnekler · saat "+missingHours+" · sekt "+missingSect+" · ev "+missingHouses+".");
  return s+'<div id="r31Results">'+para(count+" örnek eşleşti. İlk 250 örnek gösterilir. "+(exact?"Kesin kökler; dakika adımına bağlı değildir.":"Örnekleme adımı arasındaki kısa fırsatlar kaçabilir."))+
    table(["UTC","Ay","ASC","A–B uzaklığı","Açı fazı","Merkür","Gün / saat","Sonraki Ay teması"],rows)+"</div>";
}

function r30HoraryScreen(T,engine,A,B,policy,fixed){
  const days=[7,15,30][cfg.r30Days??0]??7,sect=lotSect(T,engine,+p.lon,+p.lat);
  const stamp=t=>Number.isFinite(t)?'<button data-time="'+t+'">'+stampUTC(t)+'</button>':"—";
  const dignity=a=>a?.length?a.join(", "):"—",fmt=e=>e?stamp(e.t)+" · "+body(e.i)+" / "+body(e.j)+" · "+Math.abs(e.angle)+"°":"—";
  let s=head("R30 · Horary kesinleşme ve ışık zinciri")+choose("r30Days","İleri tarama",[ "7 gün","15 gün","30 gün"])+
  para("Lilly, Christian Astrology (1647), s.110–113 ve 124–127. Kesin astronomik temas ile kaynak koşulu ayrı; 7 günlük geçmiş ve seçilen ileri aralık. Aynı burç ilişkisi ve gerçek hız sürekliliği konservatif kontrol; eşzamanlı olaylar ayrı. UTC. Bu bir olay hükmü değildir.");
  try{
    const r=studyResult(42,{T,A,B,sect,days,policy,fixed,engine,z:p.z,node:p.node},createEphemerisService(sw,p));
    if(r.same)return s+note("İki rol aynı klasik gezegende. Ayrı A/B zinciri hesaplanmaz.");
    const d=r.direct;
    s+='<div id="r30Horary">'+head("Soran "+names[A]+" · konu "+names[B])+para(d.status+(d.state?" · "+d.state.angle+"° / "+d.state.phase+" / sapma "+deg(d.state.error):""))+
    table(["Aktif açı dalı","Geometrik temas","Sürekliliği ilk kesen olay"],[[d.state?d.state.angle+"° / "+d.state.phase:"Orb dışında",fmt(d.exact),d.break&&(!d.exact||d.break.t<=d.exact.t+R30_EPS)?d.break.kind+" · "+stamp(d.break.t)+(d.break.station?" · "+body(d.break.station.i)+" "+stamp(d.break.station.t):""):"—"]])+
    head("Kesin geometrik A/B temasları · "+days+" gün")+table(["UTC","Açı"],d.events.map(e=>[stamp(e.t),Math.abs(e.angle)+"°"]))+
    head("Önceki temaslar ve engelleme adayları")+
    (r.blocks.length?table(["Lilly örneğine uyan sıra","Üçüncü gezegen","Temaslar"],r.blocks.map(q=>[q.type,body(q.x),q.events.map(fmt).join(" → ")])):para("Tarama ve mevcut uygulama koşullarında özel prohibition / frustration dizisi doğrulanmadı."))+
    table(["A/B öncesi kesin temas","Sıra"],r.earlier.map(e=>[fmt(e),e.tie?"Eşzamanlı / belirsiz":"Önce"]))+
    para("Her önceki temas engelleme sayılmaz; sınıflandırma s.110–113'teki örneklere benzeyen mevcut orb içi kavuşum uygulamalarıyla sınırlıdır.")+
    head("Yönlü resepsiyon · Lilly tablosu s.104")+para("Sekt: "+(sect===1?"gündüz":sect===0?"gece":"belirsiz; değişken üçlü hesaplanmaz")+". Ptolemaik terimler horary profiline özeldir; Mısır terimleriyle karıştırılmaz.")+
    table(["Alan","Alınan","Alanın asaleti (alınanın boylamında)"],[[body(A),body(B),dignity(r.reception.ab)],[body(B),body(A),dignity(r.reception.ba)]])+
    para(r.reception.ab.length&&r.reception.ba.length?"Karşılıklı asalet bağlantısı var.":"Karşılıklı asalet bağlantısı gösterilemedi.")+
    head("Işık aktarımı / ışık toplanması · s.126")+
    (r.light.length?table(["Aday","Kaynak / aracı / hedef","Temaslar","Yönlü resepsiyon","Koşul kontrolü"],r.light.map(q=>[q.kind,[q.i,q.x,q.j].map(body).join(" → "),[q.past,q.future,q.second].filter(Boolean).map(fmt).join(" → "),dignity(q.received)+(q.receivedB?" / "+dignity(q.receivedB):""),q.ok?"Sınırlı s.126 profili koşulları uyumlu":esc(q.reason.join("; "))+(q.interposed.length?" · "+q.interposed.map(fmt).join(", "):"")])):para("Seçilen iki gösterge için anlık orb ve hız geometrisine uyan aday yok."))+
    para("Aktarım: kaynak aracı gezegeni yönetim/üçlü/terimle alır; aracı önceki gerçek temastan sonra hedefe araya başka kesin temas girmeden ulaşır; s.126 ana gösterge ayrılığı kontrol edilir. Toplanma: iki gösterge, kendilerinden ağır (anlık mutlak hızla daha yavaş) aracıyı kendi asaletlerinde alır; burçça birbirini görmeme kontrolü konservatiftir. Ev gücü ve tam horary hükmü ayrıca değerlendirilir.")+"</div>";
  }catch(e){s+=note("R30 zincir hesaplanamadı; eksik veriden hüküm yok: "+esc(e.message));}
  return s;
}
function r30MoonOrbScreen(T,engine,policy){
 let s=head("Ay · klasik orb bağlantı saatleri")+para("Lilly s.112 / Deborah Houlding. Hedef burcun tamamında yaklaşan, yalnız ayrılan ve tüm orb bağlantılarının koptuğu süreler. Aynı burç ilişkisi koşulu kullanılır; bu tablo tek başına tarihsel boşluk hükmü değildir. Modern son-kesin-açı takviminden ayrıdır; UTC.");
 try{
   const q=r30MoonOrbs((t,i)=>precisionPoint(t,i,engine),T,policy,orb),stamp=t=>'<button data-time="'+t+'">'+stampUTC(t)+'</button>';
   s+='<div id="r30MoonOrbs">'+para("Hedef an: "+q.current.kind)+table(["Başlangıç UTC","Bitiş UTC","Orb durumu","Süre"],q.periods.map(v=>[stamp(v.start),stamp(v.end),v.kind,((v.end-v.start)*24).toFixed(3)+" saat"]))+"</div>";
 }catch(e){s+=note("Klasik orb dönemleri belirlenmedi: "+esc(e.message));}
 return s;
}

function r29AspectScreen(J,ids,policy,fixed,read){
  const result=r29Pairs(read,J,ids,policy,fixed);
  return head("Yaklaşan / uzaklaşan açılar")+para("İşaretli boylam farkı ve iki cismin gerçek bağıl hızı. Kesin açı, bağıl durağanlık ve belirsiz yön ayrıdır. Açıya yaklaşmak, gelecekte mutlaka kesinleşeceğini göstermez. Burç ilişkisi uyuşmazsa ayrışık açı olarak gösterilir. Lilly seçeneğinde klasik olmayan cisimler genel sabit orb ile değerlendirilir.")+
    (result.missing.length?note("Konum/hız eksik: "+result.missing.map(i=>esc(names[i])).join(", ")):"")+
    '<div class="r29AspectRows">'+table(["A","B","Açı","Sapma","Bağıl hız °/gün","Durum","Burç ilişkisi","Orb"],result.rows.map(r=>[body(r.i),body(r.j),r.angle+"°",deg(r.error),r.rate.toFixed(6),r.phase,r.sameSignRelation?"Uyumlu":"Ayrışık",r.limit.toFixed(2)+"°"]))+"</div>";
}
function r29VocIds(mode){return mode===1?[0,2,3,4,5,6,7,8,9]:[0,2,3,4,5,6];}
function r29VocScreen(T,engine){
  const local=cfg.vocClock===1,offset=local?jd(p.transit,"00:00","+00:00")-jd(p.transit,"00:00",p.tz):0,clock=local?"UTC"+p.tz:"UTC";
  const stamp=j=>stampUTC(j+offset),eventButton=j=>'<button data-time="'+j+'">'+stamp(j)+'</button>';
  const mode=cfg.vocBodies===1?1:0,days=[1,7,30][cfg.vocDays??1]??7;
  let s=head("Ay boşlukta · saat takvimi")+box(choose("vocBodies","Gezegen ailesi",["Klasik 7 gezegen","Modern 10 gezegen"])+choose("vocDays","Takvim",[ "1 gün","7 gün","30 gün"],1)+choose("vocClock","Saat",["UTC","Hedefin yerel UTC farkı"]))+
    para("Modern kesinleşme kuralı: Ay'ın burçtaki son kesin 0°, 60°, 90°, 120° veya 180° açısından sonraki burca girişine kadar. Hiç açı yoksa bütün burç süresi boşlukta. Klasik gezegen seçimi yalnız cisim ailesini değiştirir; Lilly'nin orb/ışık aktarımı tanımı bu saat takvimiyle aynı değildir. Seçili zodyak ve motor.");
  try{
    const a=studyResult(62,{from:T,to:T+days,ids:r29VocIds(mode),engine,z:p.z,node:p.node},createEphemerisService(sw,p)),v=r29VocState(a,T);
    if(!v)throw Error("Hedef burç dönemi hesaplanamadı.");
    s+=head(v.void?"Ay boşlukta · hedef an":"Ay boşlukta değil · hedef an")+para("Ay "+signNames[v.period.sign]+" · gerçek aralık "+stamp(v.period.start)+" — "+stamp(v.period.end)+" "+clock+". "+(v.next?"Sonraki kesin açı: "+names[v.next.i]+" "+v.next.angle+"° · "+stamp(v.next.t):"Bir sonraki burca kadar kesin açı yok."));
    s+=para("Saat gösterimi: "+clock+(local?" · sabit hedef UTC farkı; sonraki DST geçişleri ayrıca çözülmez.":".")) +'<div id="r29Voc">'+table(["Ay burcu","Boşluk başlangıcı "+clock,"Son kesin açı","Bitiş "+clock,"Süre","Hedef"],a.filter(q=>q.end>T&&q.start<T+days).map(q=>[signNames[q.sign],eventButton(q.start),q.last?body(q.last.i)+" · "+q.last.angle+"°":"Burçta kesin açı yok",eventButton(q.end),((q.end-q.start)*24).toFixed(2)+" saat",q.start<=T&&T<q.end?"Etkin":""]))+"</div>";
    s+=head("Hedef burçtaki tüm kesin Ay açıları")+table([clock,"Gezegen","Açı","Hedefe göre"],v.period.events.map(q=>[eventButton(q.t),body(q.i),q.angle+"°",q.t<T?"Önce":q.t===T?"Tam":"Sonra"]));
  }catch(e){s+=note("Ay boşlukta durumu belirlenmedi: "+esc(e.message));}
  return s;
}
function r29LillyScreen(T,engine,policy){
  const read=(t,i)=>precisionPoint(t,i,engine),fixed=orb,rs=r29Pairs(read,T,[0,1,2,3,4,5,6],policy,fixed),moon=rs.rows.filter(v=>v.i===1||v.j===1),light=r29LightCandidates(read,T,policy,fixed);
  let s=head("Klasik orb ve ışık bağlantıları · anlık")+para("Lilly s.107–112: iki yarı orb, yaklaşan ve ayrılan açı birlikte incelenir. Aşağıda yalnızca mevcut orb ve hız geometrisi; burç değişimi, engelleme, geri dönüş ve resepsiyon bütünlüğü ayrıca incelenmelidir.");
  if(rs.missing.length)return s+note("Klasik veriler eksik; hüküm üretilmez.");
  const apply=moon.filter(v=>v.phase==="Yaklaşan"&&v.sameSignRelation),sep=moon.filter(v=>v.phase==="Uzaklaşan"&&v.sameSignRelation),exact=moon.filter(v=>v.phase==="Kesin"&&v.sameSignRelation);
  s+=para("Ay: "+apply.length+" yaklaşan, "+sep.length+" uzaklaşan, "+exact.length+" kesin burç-uyumlu orb bağlantısı. "+(!apply.length&&!exact.length?"Şu an yeni uygulayan orb yok; bu tek başına Lilly'nin bütün boşluk hükmü değildir.":"Mevcut orb bağlantıları bulunuyor."));
  return s+table(["Geometrik aday","Kaynak A","Aracı","Hedef B","Açı A","Açı B"],(light??[]).map(v=>[v.type,body(v.i),body(v.mid),body(v.j),v.a.angle+"° / "+v.a.phase,v.b.angle+"° / "+v.b.phase]))+note("Adaylar kesin hüküm veya olay öngörüsü değildir. R30 yukarıdaki seçilmiş göstergelerin süreklilik ve resepsiyon denetimini ayrı verir; tam horary hükmü açık.");
}
// One panel and overlay for the main wheel and every 360-degree studioStack.
const R40_PALETTE=["#007b89","#a23aad","#c05a16","#3157b6","#a53662","#348343"];
const r40States=new WeakMap(),r40Mounted=new Set();
function r40Orbs(){
 
 const base=[1,3,6,8,10][cfg.patternOrb??2]??6;
 return Object.fromEntries(R40_ANGLES.map(a=>[a,Number.isFinite(cfg.r40Orbs?.[a])&&cfg.r40Orbs[a]>=0&&cfg.r40Orbs[a]<=15?cfg.r40Orbs[a]:R40_MINOR.has(a)?Math.min(base,2):base]));
}
function r40Source(k){const s=R40_SRC[k];return s?'<a target="_blank" rel="noopener noreferrer" href="'+esc(s[1])+'">'+esc(s[0])+'</a>':"";}
function r40PointName(p,layers){return (layers.length>1?esc(layers[p.track]?.name??"")+" · ":"")+body(p.i);}
function r40Degree(x){return deg(x);}
function r40Render(root){
 const st=r40States.get(root);if(!st)return;
 const panel=st.main?root:root.querySelector(".r40Panel"),svg=st.main?$("wheel")?.querySelector("svg"):root.querySelector(".stackImg svg");
 if(!panel||!svg)return;
 const {layers}=st,modern=cfg.patternFamily!==1,orbs=r40Orbs();if(!layers[+st.scope]&&st.scope!=="mixed"||st.scope==="mixed"&&layers.length!==2)st.scope="0";
 panel.innerHTML='<button type="button" class="r40Toggle" data-r40="open" aria-expanded="'+st.open+'">Açı Kalıpları / Harita Şekilleri '+(st.open?"▾":"▸")+'</button>';
 if(!st.open){r40Paint(svg,st,[],[]);return;}
 const pts=r40Points(layers,st.scope,modern),rows=r40Patterns(pts,orbs,modern,st.scope==="mixed"),types=st.scope==="mixed"?null:r29ChartTypes(layers[+st.scope].v);
 const shapeRows=(types?.candidates??[]).map(q=>({...q,groups:q.groups.map(g=>({...g,points:g.points.map(p=>({...p,track:+st.scope}))})),handles:q.handles.map(p=>({...p,track:+st.scope})),points:types.points.map(p=>({...p,track:+st.scope}))}));
 const active=st.selected,activeShape=st.shapes;
 if(st.auto&&rows.length&&!active.size){active.add(rows[0].key);st.auto=false;}
 const patternHtml=rows.map((r,n)=>{
  const name=r40PointName,sel=active.has(r.key),c=R40_PALETTE[n%R40_PALETTE.length];
  const counts={};r.edges.forEach(e=>counts[e.angle]=(counts[e.angle]??0)+1);
  return '<div class="r40Result"><div class="r40ResultHead"><label><input type="checkbox" data-r40-key="'+esc(r.key)+'" '+(sel?"checked":"")+'><span style="color:'+c+'">●</span> <b>'+esc(r.label)+'</b></label><button type="button" data-r40-focus="'+esc(r.key)+'">Vurgula</button></div><small>'+r.points.map(p=>name(p,layers)).join(" · ")+' · maks. orb '+r40Degree(r.error)+'</small><details '+(st.detail===r.key?"open":"")+'><summary>Geometri ve orb</summary><p>'+Object.entries(counts).map(([a,n])=>n+" × "+a+"°").join(" · ")+' · '+r40Source(r.src)+(r.id==="boomerang"?" · sıkı geometrik tanım: Yod + karşıt + iki 30°":"")+'</p>'+table(["Gezegen","Konum"],r.points.map(p=>[name(p,layers),pos(p.x)]))+table(["Kenar","İdeal","Gerçek","Orb / sınır"],r.edges.map(e=>[name(e.a,layers)+" ↔ "+name(e.b,layers),e.angle+"°",r40Degree(e.actual),r40Degree(e.orb)+" / "+e.limit+"°"]))+'</details></div>';
 }).join("");
 const shapeHtml=shapeRows.map(q=>'<div class="r40Result"><div class="r40ResultHead"><label><input type="checkbox" data-r40-shape="'+esc(q.key)+'" '+(activeShape.has(q.key)?"checked":"")+'> <b>'+esc(q.label)+'</b></label><button type="button" data-r40-shapefocus="'+esc(q.key)+'">Vurgula</button></div><small>'+esc(q.reason)+'</small><details '+(st.detail===q.key?"open":"")+'><summary>Gruplar ve kaynak</summary><p>'+r40Source(q.src)+(q.id==="doublebucket"?" · Çift Kova adı bağımsız geometri olarak doğrulanmadı.":"")+'</p>'+(q.groups.length?q.groups:[{span:types.span,points:q.points}]).map((g,i)=>'<p>Grup '+(i+1)+' · '+r40Degree(g.span)+' · '+g.points.map(p=>r40PointName(p,layers)+" "+pos(p.x)).join(" · ")+'</p>').join("")+(q.handles.length?'<p>Sap: '+q.handles.map(p=>r40PointName(p,layers)+" "+pos(p.x)).join(" · ")+'</p>':"")+'</details></div>').join("");
 panel.innerHTML+='<div class="r40Body"><div class="r40Settings"><label>Hal­ka <select data-r40-scope>'+layers.map((l,i)=>'<option value="'+i+'" '+(st.scope===String(i)?"selected":"")+'>'+esc(l.name)+'</option>').join("")+(layers.length===2?'<option value="mixed" '+(st.scope==="mixed"?"selected":"")+'>İki halka · karma açılar</option>':"")+'</select></label>'+(!st.dedicated?'<label>Gezegen / açı ailesi <select data-r40-family><option value="0" '+(modern?"selected":"")+'>Modern · 10</option><option value="1" '+(!modern?"selected":"")+'>Klasik aile · 7</option></select></label>':"")+'<label><input type="checkbox" data-r40-ordinary '+(st.ordinary?"checked":"")+'> Diğer açılar</label></div><details '+(st.orbOpen?"open":"")+' data-r40-settings><summary>Açı toleransları (orb)</summary><p>Her kenar ayrı sınanır. Ana varsayılan 6°, özel açılarda en çok 2°; düzenlenebilir (0–15°). Bu sınırlar evrensel kural değil, uygulama profilidir.</p><div class="r40Orbs">'+R40_ANGLES.map(a=>'<label>'+a+'° <input type="number" min="0" max="15" step="0.1" value="'+orbs[a]+'" data-r40-orb="'+a+'"></label>').join("")+'</div><button type="button" data-r40="reset">Varsayılana dön</button></details><div class="r40Title"><b>Açı Kalıpları ('+rows.length+')</b><button type="button" data-r40="all">Tümünü göster</button><button type="button" data-r40="none">Tümünü gizle</button></div><div '+(st.dedicated?'id="r29Patterns"':"")+' class="r40Results">'+(pts.length<(modern?10:7)*(st.scope==="mixed"?2:1)?note("Eksik gezegenler var; sonuçlar kısmi."):"")+(patternHtml||note("Seçili toleranslarla kalıp bulunmadı."))+'</div><div class="r40Title"><b>Harita Şekilleri ('+shapeRows.length+')</b><button type="button" data-r40="shapeall">Tümünü göster</button><button type="button" data-r40="shapenone">Tümünü gizle</button></div><div '+(st.dedicated?'id="r29ChartType"':"")+' class="r40Results">'+(types?'<p>En küçük dolu yay '+r40Degree(types.span)+' · en büyük boşluk '+r40Degree(types.gaps[0])+'. 10 gezegen; Jones’un nitel tipleri için yaklaşık eşikler, bunlar kesin sınıflandırmalar değildir.</p>'+ (shapeHtml||note("Açık bir tip adayı yok.")):note(st.scope==="mixed"?"Harita şekli tek bir haritanın 10 gezegen dağılımıdır. Bir halka seçin.":"10 gezegenin tamamı gerekli."))+'</div><small>Gezegen yerleri gerçek haritadan; ASC, düğümler ve asteroidler bu yöntemin varsayılan kapsamı dışında. Gezegen görünürlüğü tespiti değiştirmez. '+r40Source("types")+'</small></div>';
 panel.onclick=e=>{
  const b=e.target.closest("button");if(!b)return;
  const action=b.dataset.r40;if(action==="open"){st.open=!st.open;return r40Render(root);}
  if(action==="all")rows.forEach(r=>active.add(r.key));
  else if(action==="none")active.clear();
  else if(action==="shapeall")shapeRows.forEach(r=>activeShape.add(r.key));
  else if(action==="shapenone")activeShape.clear();
  else if(action==="reset"){delete cfg.r40Orbs;cfg.patternOrb=2;const preset=document.querySelector('[data-key="patternOrb"]');if(preset)preset.value="2";st.orbOpen=true;r40Refresh();return;}
  else if(b.dataset.r40Focus){active.clear();activeShape.clear();active.add(b.dataset.r40Focus);st.detail=b.dataset.r40Focus;svg.scrollIntoView?.({block:"center",behavior:"smooth"});}
  else if(b.dataset.r40Shapefocus){active.clear();activeShape.clear();activeShape.add(b.dataset.r40Shapefocus);st.detail=b.dataset.r40Shapefocus;svg.scrollIntoView?.({block:"center",behavior:"smooth"});}
  else return;
  e.stopPropagation();st.auto=false;st.orbOpen=panel.querySelector("[data-r40-settings]")?.open;r40Render(root);
 };
 panel.onchange=e=>{
  const b=e.target,d=b.dataset;
  if(d.r40Scope!==undefined){st.scope=b.value;active.clear();activeShape.clear();st.auto=true;st.detail=null;}
  else if(d.r40Family!==undefined){cfg.patternFamily=+b.value;const family=document.querySelector('[data-key="patternFamily"]');if(family)family.value=b.value;st.auto=false;e.stopPropagation();r40Refresh();return;}
  else if(d.r40Ordinary!==undefined)st.ordinary=b.checked;
  else if(d.r40Key!==undefined){b.checked?active.add(d.r40Key):active.delete(d.r40Key);st.auto=false;}
  else if(d.r40Shape!==undefined){b.checked?activeShape.add(d.r40Shape):activeShape.delete(d.r40Shape);st.auto=false;}
  else if(d.r40Orb!==undefined){if(b.value===""||!Number.isFinite(+b.value)||+b.value<0||+b.value>15){b.value=orbs[+d.r40Orb];return;}cfg.r40Orbs={...cfg.r40Orbs,[+d.r40Orb]:+b.value};st.orbOpen=true;e.stopPropagation();r40Refresh();return;}
  else return;
  e.stopPropagation();st.orbOpen=panel.querySelector("[data-r40-settings]")?.open;r40Render(root);
 };
 r40Paint(svg,st,rows.filter(r=>active.has(r.key)),shapeRows.filter(q=>activeShape.has(q.key)),rows);
}
function r40Mount(root,layers,main=false){
 if(!root||!layers?.length||layers.some(q=>!Array.isArray(q?.v)))return;
 let st=r40States.get(root);if(!st){const dedicated=!main&&page===60;st={main,dedicated,open:dedicated,scope:"0",auto:true,ordinary:true,selected:new Set(),shapes:new Set(),detail:null};r40States.set(root,st);}
 if(st.layers&&st.layers.map(q=>q.name).join("|")!==layers.map(q=>q.name).join("|")){const prev=st.layers[+st.scope]?.name,found=layers.findIndex(q=>q.name===prev);st.scope=found>=0?String(found):"0";st.selected.clear();st.shapes.clear();st.auto=true;st.detail=null;}
 st.layers=layers;r40Mounted.add(root);
 // Closed panels still need their toggle wired; avoid calculating on every animation frame.
 r40Render(root);
 const panel=main?root:root.querySelector(".r40Panel");
 if(!st.open&&panel)panel.onclick=e=>{if(e.target.closest('[data-r40="open"]')){st.open=true;r40Render(root);}};
}
function r40MountStack(root){if(!root)return;try{const views=JSON.parse(decodeURIComponent(root.dataset.views)),order=root.dataset.order.split(",").map(Number);r40Mount(root,order.map(i=>views[i]));}catch(e){console.warn("R40 panel",e);}}
function r40MountStacks(){document.querySelectorAll("#out .stack").forEach(r40MountStack);for(const r of r40Mounted)if(!r.isConnected)r40Mounted.delete(r);}
function r40Refresh(){for(const r of r40Mounted){if(!r.isConnected){r40Mounted.delete(r);continue;}r40Render(r);const st=r40States.get(r);if(!st.open){const p=st.main?r:r.querySelector(".r40Panel");if(p)p.onclick=e=>{if(e.target.closest('[data-r40="open"]')){st.open=true;r40Render(r);}};}}}
function r29PatternScreen(J,T,A,B,engine,ret,progress){
 const k=Math.max(0,Math.min(6,cfg.pattern??0)),modern=cfg.patternFamily!==1,ids=range(modern?10:7);
 let s=box(choose("pattern","Harita",["Natal","Transit","Progres (İkincil ilerletim)","Güneş dönüşü","Ay dönüşü","Sinastri","Kompozit"])+choose("patternFamily","Gezegen / açı ailesi",["Modern 10 · ana ve özel açılar","Klasik aile · 7 / ana açılar"])+choose("patternOrb","Kalıp orb ana profil",["1°","3°","6°","8°","10°"],2));
 let views=[{name:"Natal",v:A}],epoch=J;
 if(k===1){views=[{name:"Transit",v:B}];epoch=T;}
 if(k===3)s+=inp("srYear","Dönüş yılı",Number(cfg.srYear??p.transit.slice(-4)));
 if(k>=2&&k<=4){epoch=k===2?progress:ret(k-3);views=[{name:["Progres (İkincil ilerletim)","Güneş dönüşü","Ay dönüşü"][k-2],v:L(calc(epoch,engine))}];}
 if(k>=5){
  s+=partnerFields();
  const la=+(cfg.bl??p.lat),lo=+(cfg.bo??p.lon);if(!(Math.abs(la)<90&&Math.abs(lo)<=180))throw Error("Koordinat geçersiz");
  const j=jd(cfg.bd??p.transit,cfg.bt??p.tt,cfg.bz??p.tz);
  let v=L(calc(j,engine,{...p,lat:la,lon:lo}));
  const [ua,ub]=relationshipTimeFlags(),RA=relationshipTimeFilter(A,ua),V=relationshipTimeFilter(v,ub);
  if(ua||ub)s+=note("Doğum saati güvenilir değil; gezegen konumları yaklaşık, eksenler ve evler dışlandı.");
  if(k===5)views=[{name:"Natal · "+relationshipPersonName(1),v:RA},{name:"Sinastri · "+relationshipPersonName(2),v:V}];
  else{s+=choose("comHouse","Ev modeli",["Bağımsız orta noktalar","Kompozit ASC ile eşit ev","Kompozit ASC ile tam burç"]);views=[{name:"Kompozit",v:compositeChart(RA,V,cfg.comHouse||0).positions}];}
 }else s+=para(stampUTC(epoch)+" UTC · "+esc(p.place));
 s+=para("Her kenar gerçek boylamdan doğrulanır. Klasik aile yalnızca yedi gezegen ve ana açılardır; modern adlar tarihsel hüküm değildir.")+studioStack(views,views.map((_,i)=>i));
 if(k<2){s+=choose("patternAspectOrb","Tekil açı orb",["Genel sabit orb","Lilly · dar (s.107/110)","Lilly · geniş (s.107)"])+r29AspectScreen(epoch,ids,cfg.patternAspectOrb??0,orb,(t,i)=>precisionPoint(t,i,engine));}
 return s;
}

