function showLayerPoint(i2) {
  const v = overlayPoints[i2], a2 = L(active());
  if (!v) return;
  const m = keyIndex(v.key);
  if (m >= 0) openMinor(m);
  else if (v.x != null) focusLabel($("wheel").querySelector("svg"), v.name, v.x, home(v.x, a2), 320);
  $("inspector").hidden = false;
  html("inspector", "<b>" + esc(v.name) + "</b> · " + pos(v.x) + (v.x == null ? "" : " · " + home(v.x, a2) + ". ev<br>Gezegen açıları · " + trig(v.x, a2) + " · Orb ±" + orb + "°"));
  $("wheel").querySelectorAll("[data-overlay]").forEach((g) => g.classList.toggle("marked", +g.dataset.overlay === i2));
}
$("layerList").onclick = (e3) => {
  if (e3.target.dataset.rowlayer != null) showLayerPoint(+e3.target.dataset.rowlayer);
};
$("wheel").onkeydown = (e3) => {
  if (e3.key === "Enter" && e3.target.dataset.overlay != null) showLayerPoint(+e3.target.dataset.overlay);
};
$("extraBtn").onclick = layerMenu;
$("layersBtn").onclick = layerMenu;
$("layersReset").onclick = () => saveLayers(/* @__PURE__ */ new Set());
try {
  const stored = settingsStore.read("anLayers", []);
  if (storageService.readRaw("anVisibilityR18") === "1") {
    if (Array.isArray(stored)) layerKeys = stored.filter((v) => typeof v === "string");
  } else {
    layerKeys = [];
    for (const k of ["hLines","hNums","axes","axisNames","cusps"]) drawOptions[k] = true;
    settingsStore.write("anLayers", layerKeys);
    settingsStore.write("anChartView", drawOptions);
    storageService.writeRaw("anVisibilityR18", "1");
  }
} catch {
}
natalReady = true;
if (charts) draw();
function progressNotes() {
  return {
    2: "Yıldızları natal veya transit tarihine taşıyıp en yakın natal gezegenle farkı ölçün.",
    12: "Dört göstergeli model ile genişletilmiş modeli karşılaştırın. Her katkının sıcaklık ve nem sınıfı gösterilir.",
    13: "Her noktanın beş asalet yöneticisi ve kazananı ayrı gösterilir.",
    16: "Üç ana gösterge veya yedi klasik gezegen ve ASC ile sentez ve gölgeyi belirleyin.",
    17: "Kuzey sabit. Natal odağa göre transitleri kadrandaki en kısa farka göre sıralayın.",
    19: "Gökyüzünde ana, minör veya 22,5° katları için kesin zamanlar.",
    20: "Transitleri 12 natal ev başlangıcına veya gezegenlere ve eksenlere yöneltin.",
    25: "İlerletim için yıldız ayı veya deneysel sinodik ay ölçeğini karşılaştırın.",
    31: "R42: 32 Nabhasa Yoga, öncelik ve gerçek ev/burç haritası; R38 Yoga çekirdeği korunur.",
    34: "Altı bileşenin toplamı Rupa cinsinden eşikle karşılaştırılır. Sonuçlar yaklaşık.",
    38: "Seçili cisim grupları için genel orba ek üst sınır uygulayın.",
    40: "Seçili küçük cisimlerin 30 gün içindeki hız dönüşlerini altı saatlik aralıklarla tarayın. Çok yakın dönüşler kaçabilir.",
    42: "Klasik yarı orblar, bağıl hareket, ışık bağlantıları ve ayrı kesin Ay boşlukta takvimi.",
    43: "Yıllık/aylık profeksiyon, iki Firdaria sırası ve Valens Zodiacal Releasing L1–L4 ortak sınır kontrolüyle hesaplanır.",
    44: "Natal veya transit anında aynı konuma göre yerel hatları inceleyin.",
    46: "Güncellenen analizler ve test sonuçlarına numaralarıyla erişin.",
    47: "Dinamik raporda minör açıları ve 22,5° katlarını topluca tarayın.",
    48: "Grafik efemeris için günlük, altı saatlik, üç saatlik ve saatlik çözünürlük.",
    49: "Geometrik Güneş merkezinin ufka göre konumunu diğer koşullarla birleştirin.",
    50: "Kompozit ASC tabanlı eşit ev ve tam burç alternatifleri eklendi.",
    51: "Davison için küresel orta nokta, koordinat ortası veya kişilerin konumları.",
    52: "Harmonik dönüşümün başlangıcını Koç, ASC veya Güneş olarak seçin.",
    54: "Dönüşleri ileri ve retro hareket yönlerine göre filtreleyin.",
    56: "Doğum öncesi taramada sekiz faz ve natal faz açısı.",
    57: "Standart doğuş ve batış ile kırılmasız merkez geçişlerini karşılaştırın.",
    59: "Açı matrisinde 22,5° katlarını tarayın.",
    60: "R40: merkezi açı kalıpları ve Jones harita şekilleri; 7 harita türü, etkileşimli çizim, ayrı kenar orbları.",
    63: "Doğum saati değişimlerini 15 veya 30 saniyelik adımlarla inceleyin.",
    67: "Gökyüzü temasları için minör ve 22,5° açı grupları.",
    69: "Vertex tek başına veya ASC ve MC ile birlikte puanlanabilir.",
    70: "DE440 fark eşiğini 0,001″ ile 1″ arasında seçin.",
    71: "Gezegen hedeflerinde deneysel rektasansiyon farkı yöntemi.",
    72: "Kesişimleri seçili yere uzaklıklarına göre 250–2500 km içinde süzün.",
    73: "Hesaplama testlerini inceleyin.",74:"Nihai ana kaynaklar ve denetim durumu."
  };
}
function rcOverview() {
  const notes = progressNotes();
  return '<details class="rcNotes"><summary>RC9 · Geliştirme geçmişi · ' + Object.keys(notes).length + " araç</summary>" + table(["Analiz", "Geliştirme"], Object.entries(notes).map(([i2, n2]) => ['<button data-jump="' + i2 + '">' + i2 + " · " + titles[i2 - 1] + "</button>", n2])) + para("Kısmi kapsam etiketi eksik yöntemler ve bağımsız karşılaştırmalar tamamlanana kadar korunur.") + "</details>";
}
function captureReport() {
  const area = $("out").cloneNode(true), params = [];
  for (const el of area.querySelectorAll("select,input,textarea")) {
    const orig = [...$("out").querySelectorAll("select,input,textarea")][params.length];
    params.push(orig);
    const value = orig.tagName === "SELECT" ? orig.selectedOptions[0]?.textContent : orig.type === "checkbox" ? orig.checked ? "Evet" : "Hayır" : orig.type === "file" ? "" : orig.value;
    el.replaceWith(document.createTextNode(" " + (value || "")));
  }
  area.querySelectorAll("button").forEach((b) => {
    if (b.closest("td") || b.hasAttribute("data-time")) b.replaceWith(document.createTextNode(b.textContent));
    else b.remove();
  });
  area.querySelectorAll("[id]").forEach((el) => el.removeAttribute("id"));
  area.querySelectorAll("details").forEach((el) => el.open = true);
  const meta = [p.place, p.date, p.time, "UTC" + p.zone, p.lat + "° / " + p.lon + "°", p.z, p.h, p.node + " düğüm", p.engine, "Orb " + orb + "°", "Hedef " + p.transit + " " + p.tt + " UTC" + p.tz].join(" · ");
  reportParts.push({ name: titles[page - 1], area, meta, note: "", kind: 0 });
  $("reportOpen").textContent = "Rapor (" + reportParts.length + ")";
  msg("Rapora eklendi · " + titles[page - 1]);
}
function reportEditor() {
  show("Rapor düzeni", '<label>Rapor adı <input id="reportTitle" maxlength="120" value="' + esc(reportTitle) + '"></label><p>Her bölüm, eklediğiniz andaki haritayı ve ayarları korur. Bölümler bu sekme kapanana kadar saklanır.</p><div id="parts"></div><button id="makePdf" class="primary">Yazdır / PDF</button>');
  $("reportTitle").oninput = (e3) => reportTitle = e3.target.value;
  const refresh = () => {
    $("makePdf").disabled = !reportParts.length;
    html("parts", reportParts.length ? reportParts.map((v, i2) => '<section class="part"><b>' + (i2 + 1) + ". " + esc(v.name) + "</b><small>" + esc(v.meta) + '</small><div class="row"><select aria-label="İçerik">' + ["Tam bölüm", "Tablolar", "Grafikler"].map((n2, k) => "<option " + (v.kind === k ? "selected" : "") + ">" + n2 + "</option>").join("") + '</select><button title="Yukarı" ' + (!i2 ? "disabled" : "") + '>↑</button><button title="Aşağı" ' + (i2 === reportParts.length - 1 ? "disabled" : "") + '>↓</button><button>Kaldır</button></div><textarea rows="2" placeholder="Rapor notu">' + esc(v.note) + "</textarea></section>").join("") : "<p>Bir analiz açıp Rapora ekle düğmesine basın.</p>");
    $("parts").querySelectorAll("section").forEach((el, i2) => {
      el.querySelector("textarea").oninput = (e3) => reportParts[i2].note = e3.target.value;
      el.querySelector("select").onchange = (e3) => {
        const k = e3.target.selectedIndex;
        if (k && !reportParts[i2].area.querySelector(k === 1 ? "table" : "svg")) {
          e3.target.selectedIndex = reportParts[i2].kind;
          return msg("Bu bölümde seçilen içerik yok.");
        }
        reportParts[i2].kind = k;
      };
      el.querySelectorAll("button").forEach((b, k) => b.onclick = () => {
        const part = reportParts.splice(i2, 1)[0];
        if (k !== 2) reportParts.splice(i2 + (k === 0 ? -1 : 1), 0, part);
        refresh();
      });
    });
  };
  refresh();
  $("makePdf").onclick = () => {
    const paper = document.createElement("div");
    paper.id = "printBook";
    for (const [i2, v] of reportParts.entries()) {
      const item = document.createElement("section");
      item.innerHTML = "<small>ASTRO NOVA PRO · " + esc(reportTitle) + " · " + (i2 + 1) + " / " + reportParts.length + "</small><h2>" + esc(v.name) + "</h2><p>" + esc(v.meta) + '</p><p style="white-space:pre-wrap">' + esc(v.note) + "</p>";
      if (!v.kind) item.append(v.area.cloneNode(true));
      else for (const node of v.area.querySelectorAll(v.kind === 1 ? "table" : "svg")) item.append(node.cloneNode(true));
      paper.append(item);
    }
    close();
    document.body.append(paper);
    try {
      window.print();
    } finally {
      paper.remove();
    }
  };
}
$("sfOpen").onclick=()=>{
 show("Solar Fire arşivi",'<p>Solar Fire User Files ZIP arşivini veya SFcht v3 dosyalarını seçin. Kayıtlar tarayıcıda açılır. Harita seçildiğinde mevcut zodyak, ev ve düğüm ayarlarıyla yeniden hesaplanır.</p><input type=file multiple id=sfFiles accept=".SFcht,.sfcht,.zip"><div class="sfBar"><select id=sfLang><option value=windows-1254>Türkçe</option><option value=windows-1252>Batı Avrupa</option></select><input type=search id=sfQuery placeholder="Ad, tarih, yer veya dosya"></div><div class="sfBar"><button id=sfAll>Komple aktar</button><button id=sfSelected>Seçilenleri aktar</button><button id=sfSelectAll>Arama sonuçlarını seç</button><button id=sfClear>Seçimi temizle</button></div><p id=sfStats></p><button id=sfPrev>Önceki</button><button id=sfNext>Sonraki</button><div id=sfList></div>')
 let all=[],selected=new Set(),pageSF=0
 const matches=()=>sfSearchRows(all,$("sfQuery").value)
 const transfer=rows=>{
  const result=sfImportRows(rows,Object.fromEntries(new FormData(f)),cases,jd);
  if(!result.rows.length)return msg("Yeni aktarılabilir kişi yok · "+result.skipped+" atlandı.");
  const next=[...result.rows,...cases];
  try{profileStorage.saveCases(next)}catch{return msg("Aktarım başarısız: tarayıcı depolama alanını kontrol edin.")}
  cases=next;selected.clear();display();msg(result.rows.length+" kişi aktarıldı · "+result.skipped+" atlandı.");
 };
 $("sfAll").onclick=()=>transfer(all);
 $("sfSelected").onclick=()=>transfer(all.filter(v=>selected.has(v)));
 $("sfSelectAll").onclick=()=>{matches().filter(v=>!v.issue).forEach(v=>selected.add(v));display()};
 $("sfClear").onclick=()=>{selected.clear();display()};
 $("sfPrev").onclick=()=>{pageSF--;display()};$("sfNext").onclick=()=>{pageSF++;display()};
 const display=()=>{
  const rows=matches();pageSF=Math.max(0,Math.min(pageSF,Math.ceil(rows.length/100)-1));
  const visible=rows.slice(pageSF*100,pageSF*100+100);
  $("sfStats").textContent=rows.length+" / "+all.length+" kayıt · "+selected.size+" seçili · Sayfa "+(pageSF+1)+" / "+Math.max(1,Math.ceil(rows.length/100));
  $("sfAll").disabled=!all.some(v=>!v.issue);$("sfSelected").disabled=!selected.size;$("sfPrev").disabled=!pageSF;$("sfNext").disabled=(pageSF+1)*100>=rows.length;
  html("sfList",visible.map((v,i)=>'<section class=sfItem>'+(!v.issue?'<input type=checkbox aria-label="Kişiyi seç" data-pick="'+i+'" '+(selected.has(v)?'checked':'')+'>':'')+'<div><b>'+esc(v.name||"Adsız")+'</b><p>'+esc(v.date+" · "+v.time+" · UTC"+v.zone+" · "+v.place)+'</p><small>'+esc(v.file)+'</small></div>'+(v.issue?'<small>'+esc(v.issue)+'</small>':'<button data-sf="'+i+'">Aç</button>')+'</section>').join(""));
  $("sfList").querySelectorAll("input[data-pick]").forEach(b=>b.onchange=()=>{const v=visible[+b.dataset.pick];if(b.checked)selected.add(v);else selected.delete(v);display()});
  $("sfList").querySelectorAll("button").forEach(b=>b.onclick=()=>{
    const v=visible[+b.dataset.sf]
    jd(v.date,v.time,v.zone)
    clearAtlas()
    for(const k of ["date","time","zone","place","lat","lon"])fields[k].value=v[k]
    mode=group=tab=0;refs=[{},{},{},{}];filterMode=0;close();run(false)
    caseName=v.name||v.place
    refreshChartIdentity();
    cfg.lifeOwner=rectKey();cfg.life=[];cfg.chosenTime=null
    cfg.life=sfLifeEvents(v.events,dates[0],jd)
    log()
    msg("Açıldı · "+caseName+" · "+cfg.life.length+" olay. Saat ve UTC farkını kontrol edin.")
  })
 }
 async function read(){
  const files=[...$("sfFiles").files],enc=$("sfLang").value
  const {found,bad}=await readSolarFireFiles(Array.from(files,browserSolarFile),enc,browserInflateRaw)
  if(!$("sfList"))return
  all=found;selected.clear();pageSF=0;display()
  if(bad.length)$("sfStats").textContent+=" · Okunamadı "+bad.join(", ")
 }
 $("sfFiles").onchange=$("sfLang").onchange=read
 $("sfQuery").oninput=()=>{pageSF=0;display()};display()
}
// Personal interpretations are stored separately from the reference dictionary.
function minorPersonal(id){try{return personalStorage.getMinor(id)}catch{return null}}
function saveMinorPersonal(id,value){try{personalStorage.saveMinor(id,value);return true}catch{return false}}
function minorReferenceExtra(id){return ({"5":"Bitirmekte zorlanma","34":"Destek","128":"Suçlama","30":"Soyut düşünme","80":"Dostluk","16":"Kırılganlık","1181":"Bölünmüş sadakat","763":"Görünüş","433":"Yaşam tutkusu","26":"Ayrılık","93":"Strateji","1":"Bakım","2":"Onay arayışı","3":"İlişkide adalet","4":"İşe adanma","2060":"Bireysellik","1221":"Sevginin sınırları","1862":"Tekrarlanan krizler","407":"Karmaşık bağlantılar","1198":"Mahremiyet","273":"Tamamlanma","2063":"Aşırılık","4580":"Çocukluk","1864":"Tasarım","1108":"Besleme","78":"Doğayla bağ","75":"Bağımlılık","6":"Hizmet","100":"Sezgi","2212":"Ebeveyn çatışması","103":"Ortaklık hakları","944":"İlkelere bağlılık","2938":"Aidiyet","4950":"Mekân","430":"Beklentiler","10":"Temizlik","1566":"Risk alma","389":"Meslek","42":"Bütünleştirme","114":"Öğüt","97":"Başlangıç","120":"Araya girme","71":"Gurur","1143":"Uzaklaşma","171":"Aşırı tepki","3361":"Yas","2878":"Çözüm arayışı","55":"Beklenmedik sonuçlar","399":"Geçiş","3200":"Kontrolsüzlük","443":"Görsel hafıza","2254":"Kabullenme","1866":"Yeniden başlama","1170":"Dönüşüm","140":"Dönüşüm","896":"Bilinmezlik","2102":"Ulaşılamayan arzu","81":"Dans","466":"Adalet arayışı","1685":"Rekabet","447":"Tutku","1027":"Şifa sembolizmi","4581":"Şifa sembolizmi","4946":"Şifa sembolizmi","398":"Gecikme","358":"Çoklu uğraşlar","4464":"Güç"})[id]||''}
function uranianReference(name){return ({"Koç noktası":"Kamusal temas, toplumsal çevre","Cupido":"Aile, grup, sanat","Hades":"Geçmiş, araştırma, yıpranma","Zeus":"Yönlendirilmiş enerji, üretim","Kronos":"Yetki, yönetim, yeterlilik","Apollon":"Çoğalma, ticaret, bilim","Admetos":"Gecikme, engel, uzmanlaşma","Vulkanus":"Güç, etki, dayanma","Poseidon":"Fikirler, ilham, etik"})[name]||null;}
function openUranianReference(o){
 const theme=uranianReference(o.n);if(!theme)return;
 const dlg=$("minorCard");delete dlg.dataset.number;
 html("minorCard",'<header><div><small>'+ (o.n==='Koç noktası'?'REFERANS NOKTASI':'VARSAYIMSAL URANYEN GÖSTERGE')+'</small><h2 id="minorName">'+esc(o.n)+'</h2></div><button type="button" id="exitMinor" aria-label="Kartı kapat">×</button></header><div class="minorContent"><h3>Sembolik temalar</h3><p>'+esc(theme)+'</p><p>Natal: '+pos(o.x)+' · Transit: '+(Number.isFinite(o.y)?pos(o.y):'Veri yok')+'</p><p>Asteroid değildir. Astrolojik yorum, bilimsel doğrulama değildir.</p><a href="https://marthalangwescott.com/basic-resources/" target="_blank" rel="noopener noreferrer">Martha Lang-Wescott</a></div>');
 const id='uranian:'+['Koç noktası','Cupido','Hades','Zeus','Kronos','Apollon','Admetos','Vulkanus','Poseidon'].indexOf(o.n);
 attachMinorEditor({id,words:[theme]},dlg);
 $("exitMinor").onclick=()=>dlg.close();if(!dlg.open)dlg.showModal();dlg.scrollTop=0;
}
function minorBackupExport(){return personalStorage.exportMinor()}
function minorBackupImport(text){return personalStorage.importMinor(text)}
function attachMinorEditor(v,dlg){
 const box=document.createElement('section');const extra=minorReferenceExtra(v.id);
 box.innerHTML=(extra?'<p><strong>Martha Lang-Wescott · ayrı kaynak teması:</strong> '+esc(extra)+' · <a href="https://marthalangwescott.com/basic-resources/" target="_blank" rel="noopener noreferrer">Martha Lang-Wescott</a></p>':'')+'<h3>Kişisel anahtar kelimeler</h3><p>Kaynak sözlüğü değişmez. Kendi listenizi düzenleyebilir veya ekleyebilirsiniz.</p><textarea id="minorPersonalText" rows="4" maxlength="2000" style="width:100%;box-sizing:border-box" aria-label="Kişisel anahtar kelimeler"></textarea><button type="button" id="minorPersonalSave">Kaydet</button> <button type="button" id="minorPersonalReset">Kaynak listesine dön</button><p id="minorPersonalStatus" role="status"></p>';
 dlg.querySelector('.minorContent').append(box);
 const input=box.querySelector('textarea'),status=box.querySelector('[role=status]');
 const defaults=[...v.words,...(extra?[extra]:[])].join('\n');input.value=minorPersonal(v.id)??defaults;
 box.querySelector('#minorPersonalSave').onclick=()=>{status.textContent=saveMinorPersonal(v.id,input.value.trim())?'Kişisel liste kaydedildi.':'Kaydedilemedi; tarayıcı depolaması kullanılamıyor.'};
 box.querySelector('#minorPersonalReset').onclick=()=>{if(saveMinorPersonal(v.id,null)){input.value=defaults;status.textContent='Kaynak listesine dönüldü.'}else status.textContent='Sıfırlanamadı.'};
 const backup=document.createElement('div');backup.innerHTML='<h3>Sözlük yedeği</h3><button type="button" data-export>JSON dışa aktar</button> <label>JSON içe aktar <input type="file" accept=".json,application/json" data-import></label><p>İçe aktarma mevcut kayıtlarla birleştirir; aynı kimlikli kayıtlar yedekten güncellenir.</p>';box.append(backup);
 backup.querySelector('[data-export]').onclick=async()=>{try{await browserFileService.writeText('AstroNova-asteroid-sozluk.json',minorBackupExport());status.textContent='Yedek hazırlandı.'}catch{status.textContent='Yedek oluşturulamadı.'}};
 backup.querySelector('[data-import]').onchange=async e=>{const file=e.target.files[0];if(!file)return;try{if(file.size>5000000)throw Error('Dosya çok büyük');const text=await browserFileService.readText(file,5000000);minorBackupParse(text);if(!confirm('Yedek birleştirilsin mi? Aynı kimlikli kayıtlar değişecektir.'))return;const n=minorBackupImport(text);input.value=minorPersonal(v.id)??defaults;status.textContent=n+' kayıt içe aktarıldı.'}catch(err){status.textContent='İçe aktarılamadı: '+err.message}finally{e.target.value=''}};

}
function dictionaryMatch(v,q){
 const norm=s=>String(s??'').toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ı/g,'i');
 return norm(q).trim().split(/\s+/).every(t=>norm([v.name,v.id,...v.words,minorReferenceExtra(v.id),minorPersonal(v.id)].join(' ')).includes(t));
}
function dictionaryEntries(){
 const rows=[];for(let i=0;i<6+minorIds.length+userBodies.length;i++){const v=minorInfo(i);if(v)rows.push(v);}
 ['Koç noktası','Cupido','Hades','Zeus','Kronos','Apollon','Admetos','Vulkanus','Poseidon'].forEach((name,i)=>rows.push({id:'uranian:'+i,name,words:[uranianReference(name)]}));return rows;
}
function dictionarySource(v){
 const page=({1:93,2060:94,3:98,103:98,2:103,93:103,4:113})[v.id];
 return {page,uranian:String(v.id).startsWith('uranian:'),extra:minorReferenceExtra(v.id)};
}
function dictionaryFilter(v,mode){const s=dictionarySource(v);const sourced=!!(s.page||s.uranian||s.extra);return mode==='source'?sourced:mode==='pending'?!sourced:mode==='personal'?minorPersonal(v.id)!==null:true;}
function openDictionary(){
 const dlg=$('minorCard');delete dlg.dataset.number;
 html('minorCard','<header><div><small>ASTEROID VE URANYEN</small><h2 id="minorName">Sözlük</h2></div><button id="exitMinor" type="button">×</button></header><div class="minorContent"><input id="dictQuery" type="search" placeholder="İsim, numara veya anahtar kelime" aria-label="Sözlük ara"><label>Kaynak durumu <select id="dictFilter"><option value="all">Tümü</option><option value="source">Kaynak teması mevcut</option><option value="pending">Kaynak doğrulaması bekliyor</option><option value="personal">Kişisel kayıtlar</option></select></label><p id="dictCount" role="status"></p><div id="dictList"></div></div>');
 const rows=dictionaryEntries(),query=$('dictQuery'),list=$('dictList');
 function render(){const found=rows.filter(v=>dictionaryMatch(v,query.value)&&dictionaryFilter(v,$('dictFilter').value));$('dictCount').textContent=found.length+' gösterge';list.replaceChildren();for(const v of found){const b=document.createElement('button');b.type='button';b.style.cssText='display:block;width:100%;white-space:normal;text-align:left;margin:4px 0';b.textContent=v.name+' · '+(String(v.id).startsWith('uranian:')?'Uranyen':v.id);b.onclick=()=>editDictionaryEntry(v);list.append(b);}}
 query.oninput=render;$('dictFilter').onchange=render;$('exitMinor').onclick=()=>dlg.close();render();if(!dlg.open)dlg.showModal();query.focus();
}
function editDictionaryEntry(v){
 const dlg=$('minorCard');html('minorCard','<header><div><small>SÖZLÜK</small><h2 id="minorName">'+esc(v.name)+'</h2></div><button id="exitMinor" type="button">×</button></header><div class="minorContent"><button id="dictBack" type="button">← Sözlüğe dön</button><h3>'+ (dictionarySource(v).uranian?'Martha Lang-Wescott · sembolik özet':dictionarySource(v).page?'Uranyen Kitapçık · sembolik özet':'Uygulama sözlüğü · doğrulama bekliyor') +'</h3><p>'+esc(v.words.join(', ')||'Kayıtlı tema yok')+'</p><small>Kaynak doğrulaması: '+(String(v.id).startsWith('uranian:')?'Martha Lang-Wescott':({1:93,2060:94,3:98,103:98,2:103,93:103,4:113})[v.id]?'Uranyen Kitapçık, s. '+({1:93,2060:94,3:98,103:98,2:103,93:103,4:113})[v.id]:'Mevcut uygulama sözlüğü; doğrulama bekliyor')+'</small></div>');attachMinorEditor(v,dlg);$('dictBack').onclick=openDictionary;$('exitMinor').onclick=()=>dlg.close();dlg.scrollTop=0;
}
function minorInfo(i2) {
  const id = [1, 2, 3, 4, 2060, 5145][i2] ?? minorIds[i2 - 6] ?? userBodies[i2 - 6 - minorIds.length]?.id;
  const raw = names.slice(11, 17).concat(builtNames, userBodies.map((o2) => o2.n))[i2];
  if (!raw || !id) return null;
  return { id, name: raw.replace(" (" + id + ")", ""), words: themes[id]?.split("|") || [] };
}
function keyIndex(key2) {
  return key2?.startsWith("minor:") ? names.slice(11, 17).concat(builtNames, userBodies.map((o2) => o2.n)).indexOf(key2.slice(6)) : -1;
}
function infoButton(i2, name) {
  const v = minorInfo(i2);
  return v ? '<button type="button" class="minorLink" data-minor="' + i2 + '" aria-label="' + esc(v.name) + ' anahtar kelime kartı">' + (name ? esc(name) : "ⓘ") + "</button>" : "";
}
function openMinor(i2,ringLayers=null) {
  const v = minorInfo(i2);
  if (!v || !charts) return;
  const dlg = $("minorCard"), base = L(charts[0][E2]);
  const describe = (title, z, ref) => {
    const x = z?.[0], speed = z?.[1], h2 = home(x, ref);
    return "<section><small>" + esc(title) + "</small><strong>" + pos(x) + "</strong><div>" + (Number.isInteger(h2) ? h2 + ". ev" : "Ev verisi eksik") + (Number.isFinite(speed) ? " · " + (speed < 0 ? "℞ Retro" : "İleri") + " · " + speed.toFixed(5) + "°/gün" : "") + "</div></section>";
  };
  const n2 = skyPoint(dates[0], i2 + 11), t2 = skyPoint(dates[1], i2 + 11);
  const cardLayers=ringLayers||(stacked()&&$("studio").hidden?shown:null);
 const stacks=!!cardLayers?.length;
 const ri=i2<6?i2+11:i2+25;
  dlg.dataset.number = v.id;
  html("minorCard", "<header><div><small>KÜÇÜK CİSİM  ·  № " + v.id + '</small><h2 id="minorName">' + esc(v.name) + '</h2></div><button type="button" aria-label="Kartı kapat" id="exitMinor" autofocus>×</button></header><div class="minorContent"><h3>Anahtar kelimeler</h3><div class="words">' + (v.words.map((s2) => "<span>" + esc(s2) + "</span>").join("") || "Bu ek cisim için kayıtlı tema yok.") + "</div>" + (v.id === 1181 ? "<p>1181 Lilith asteroidi. Kara Ay Lilith ayrı bir noktadır.</p>" : v.id === 763 ? "<p>763 Cupido asteroidi. Uranyen Cupido ayrı bir göstergedir.</p>" : "") + (stacks ? cardLayers.map((q) => describe(q.name, q.raw?.[ri], cardLayers[0].v)).join("") : describe("Natal · " + p.date, n2, base) + describe("Transit · " + p.transit + " · natal evlerde", t2, base)) + "<p>" + (stacks ? "Evler iç halkaya göre gösterilir." : "Natal temaslar · " + (n2 ? esc(trig(n2[0], base)) : "Veri eksik")) + "</p><small>" + ( ({1:93,2060:94,3:98,103:98,2:103,93:103,4:113})[v.id] ? "Kaynak: Uranyen Kitapçık, s. " + ({1:93,2060:94,3:98,103:98,2:103,93:103,4:113})[v.id] + " (sembolik özet)." : "Mevcut uygulama sözlüğü; kaynak doğrulaması bekliyor.") + "</small></div>");
  attachMinorEditor(v,dlg);
 $("exitMinor").onclick = () => dlg.close();
  if (!dlg.open) dlg.showModal();
  dlg.scrollTop = 0;
}
document.addEventListener("click", (e3) => {
  const el = e3.target.closest("[data-minor]");
  if(el){const root=el.closest(".stack");let layers=null;if(el.dataset.minorRing!=null&&root){try{const views=JSON.parse(decodeURIComponent(root.dataset.views));layers=root.dataset.order.split(",").map(k=>views[+k]);}catch{}}openMinor(+el.dataset.minor,layers);}
  if (e3.target === $("minorCard")) {
    const r2 = e3.target.getBoundingClientRect();
    if (e3.clientX < r2.left || e3.clientX > r2.right || e3.clientY < r2.top || e3.clientY > r2.bottom) e3.target.close();
  }
});
document.addEventListener("keydown", (e3) => {
  if ((e3.key === "Enter" || e3.key === " ") && e3.target.matches("g[data-minor],g[data-point]")) {
    e3.preventDefault();
    e3.target.dispatchEvent(new MouseEvent("click", { bubbles: true }));
  }
});
function formulaSources(N, X) {
  return formulaSourceData(N, X, names, charts[1][E2], minorIds, i => skyPoint(dates[0], i));
}
function formulaView(N, X) {
  const [labels] = formulaSources(N, X);
  return '<div class="formulaBox"><label>Formül adı<input id="fnName" maxlength="60" placeholder="Örn. Kişisel noktam"></label><label>İfade<textarea id="fnExpr" maxlength="360" rows="2" spellcheck="false" placeholder="Orta(Güneş; Ay)"></textarea></label><div class="fnKeys">' + ["ASC", "Güneş", "Ay", "+", "−", "×", "÷", "(", ")", ";", "Orta(", "Antisya(", "Kontraantisya("].map((k) => '<button data-token="' + k + '">' + k + "</button>").join("") + '</div><select id="fnInsert" aria-label="Gösterge ekle"><option value="">Gösterge ekle…</option>' + labels.concat(custom.map((r2) => r2[0])).map((n2, i2) => i2===34?"":'<option value="' + esc(n2) + '">' + esc(i2 >= 50 && i2 < labels.length ? builtNames[i2 - 50] + " · " + n2 : n2) + "</option>").join("") + '</select><div class="fnExamples"><button data-example="Orta(Güneş; Ay)">Orta nokta</button><button data-example="2 × Venüs - Mars + 22,5°">Uranyen örnek</button></div><small>Çok sözcüklü adları köşeli parantezle yazın. Orta(A; B) kısa yayı kullanır. Sonuç 0–360° aralığına getirilir. Evler natal haritaya göredir.</small><div id="fnPreview" role="status"></div><div class="fnKeys"><button class="primary" id="addF">Formülü kaydet</button><button id="fnClear">Temizle</button></div></div><div class="fnKeys"><button id="expF">JSON indir</button><button id="fnImport">İçe aktar</button><input type=file hidden id=impF accept=".json"></div><div id="fnSaved"></div>';
}
function bindFormulas() {
  const A2 = L(chartDisplayTimeFilter(charts[0][E2],p.birthTimeStatus)), N = names.slice(), X = A2.slice();
  appendLots(N,X,birthTimeStatus(p.birthTimeStatus)==="Bilinmiyor"?null:lotSect(dates[0],E2,+p.lon,+p.lat),true);
  const src = formulaSources(N, X), name = $("fnName"), input = $("fnExpr"), preview = $("fnPreview");
  let editing = -1;
  const read = (arr) => evaluateList(arr, ...src);
  const rows = read(custom);
  const display = (x) => x == null ? "Konum verisi eksik" : pos(x) + " · " + houseLabel(x, A2);
  html("fnSaved", rows.map((v, i2) => "<section><b>" + esc(v.name) + "</b><p>" + esc(v.expr) + "</p><div>" + display(v.x) + '</div><div class="fnKeys"><button data-edit="' + i2 + '">Düzenle</button><button data-pin="' + i2 + '">' + (layerKeys.includes("lot:" + (8 + i2) + ":" + v.name) ? "Haritadan kaldır" : "Haritada göster") + '</button><button data-remove="' + i2 + '">Sil</button></div></section>').join(""));
  function update() {
    preview.classList.remove("red");
    if (!input.value.trim()) {
      preview.textContent = "Sonuç burada görünecek.";
      return;
    }
    try {
      preview.innerHTML = display(formulaPreviewData(input.value, src, rows, editing));
    } catch (e3) {
      preview.classList.add("red");
      preview.textContent = e3.message;
    }
  }
  function insert(t2) {
    const a2 = input.selectionStart, b = input.selectionEnd;
    input.setRangeText(t2, a2, b, "end");
    input.focus();
    update();
  }
  function store(arr) {
    const next = formulaStoreData(arr, src, rows, layerKeys, editing);
    settingsStore.write("anFormula", next.custom);
    custom = next.custom;
    layerKeys = next.layerKeys;
    settingsStore.write("anLayers", layerKeys);
    study();
  }
  const report = (e3) => {
    preview.classList.add("red");
    preview.textContent = e3.message;
    preview.scrollIntoView({ block: "nearest" });
  };
  input.oninput = update;
  $("fnInsert").onchange = (e3) => {
    if (e3.target.value) insert("[" + e3.target.value + "]");
    e3.target.value = "";
  };
  $("out").querySelectorAll("[data-token]").forEach((b) => b.onclick = () => insert(b.dataset.token));
  $("out").querySelectorAll("[data-example]").forEach((b) => b.onclick = () => {
    input.value = b.dataset.example;
    update();
  });
  $("fnClear").onclick = () => {
    editing = -1;
    name.value = input.value = "";
    $("addF").textContent = "Formülü kaydet";
    update();
  };
  $("addF").onclick = () => {
    const arr = rows.map((v) => [v.name, v.expr]);
    arr[editing < 0 ? arr.length : editing] = [name.value.trim(), input.value.trim()];
    try {
      store(arr);
      msg("Formül kaydedildi.");
    } catch (e3) {
      report(e3);
    }
  };
  $("fnSaved").onclick = (e3) => {
    const d = e3.target.dataset;
    if (d.edit != null) {
      editing = +d.edit;
      name.value = rows[editing].name;
      input.value = rows[editing].expr;
      $("addF").textContent = "Değişikliği kaydet";
      update();
      name.focus();
      name.scrollIntoView({ block: "center" });
    }
    if (d.remove != null && confirm("Seçili formül silinsin mi?")) {
      try {
        store(rows.filter((_2, i2) => i2 !== +d.remove).map((v) => [v.name, v.expr]));
      } catch {
        report(Error("Önce bu noktayı kullanan formülleri düzenleyin."));
      }
    }
    if (d.pin != null) {
      const i2 = +d.pin, k = "lot:" + (8 + i2) + ":" + rows[i2].name, keys = new Set(layerKeys);
      if (keys.has(k)) keys.delete(k);
      else keys.add(k);
      mode = 0;
      layerPage = 0;
      openStudio(false);
      saveLayers(keys);
      $("chart").scrollIntoView({ block: "start" });
    }
  };
  $("expF").onclick = () => download("AstroNova-formuller.json", JSON.stringify(rows.map((v) => [v.name, v.expr])));
  $("fnImport").onclick = () => $("impF").click();
  $("impF").onchange = async (e3) => {
    try {
      const f2 = e3.target.files[0];
      if (!f2) return;
      if (f2.size > 2e5) throw Error("Dosya çok büyük.");
      const arr = JSON.parse(await f2.text());
      read(arr);
      if (!custom.length || confirm("Kayıtlı formüller dosyadakilerle değiştirilsin mi?")) store(arr);
    } catch (e4) {
      report(e4);
    }
  };
  update();
}

document.addEventListener("click", (e3) => {
  const k = e3.target.closest("[data-mobile]")?.dataset.mobile;
  if (!k) return;
  if (k === "menu") { menuState(!$("nav").classList.contains("phoneOpen")); e3.stopPropagation(); return; }
  if (k === "dial") showDial(cfg.dial || 0);
  else if (k === "tools") return finder(true);
  else if (k === "formula") launchTools(7);
  else {
    openStudio(false);
    if (k === "settings") $("settings").parentElement.classList.add("open");
    else if (window.innerWidth <= 760) $("settings").parentElement.classList.remove("open");
    document.body.dataset.screen = k;
    if (k === "chart") window.scrollTo(0, 0);
    else $(k).scrollIntoView({ block: "start" });
    return;
  }
  window.scrollTo(0, 0);
});
document.body.dataset.screen ||= "chart";
function menuState(on) {
  $("menuToggle").setAttribute("aria-expanded", String(on));
  $("nav").classList.toggle("phoneOpen", on);
}
$("menuToggle").onclick = () => menuState(!$("nav").classList.contains("phoneOpen"));
$("summaryToggle").onclick = () => {
  const on = $("signature").classList.toggle("summaryOpen");
  $("summaryToggle").setAttribute("aria-expanded", String(on));
};
document.addEventListener("click", (e3) => {
  if (!e3.target.closest("#menuToggle")) menuState(false);
  for (const dl of document.querySelectorAll(".actionList[open]")) if (!dl.querySelector("summary").contains(e3.target)) dl.open = false;
});
document.addEventListener("keydown", (e3) => {
  if (e3.key === "Escape") {
    menuState(false);
    for (const d of document.querySelectorAll(".actionList[open]")) d.open = false;
  }
  if (e3.target.matches("#menu h4") && ["Enter", " "].includes(e3.key)) {
    e3.preventDefault();
    e3.target.click();
  }
});
Object.assign(icons, { formula: "M3 4h16M3 20h16M5 4l8 8-8 8", dial: "M12 2a10 10 0 1 1 0 20 10 10 0 1 1 0-20M12 2v20M2 12h20M5 19 19 5", chart: "M12 2a10 10 0 1 1 0 20 10 10 0 1 1 0-20M12 5v14M5 12h14M7 7l10 10M7 17 17 7" });
for (const b of $("phoneDock").children) b.insertAdjacentHTML("afterbegin", icon(b.dataset.mobile === "tools" ? "grid" : b.dataset.mobile));
$("uranav").innerHTML = icon("dial") + " Uranyen";
$("menuToggle").innerHTML = '<span aria-hidden="true">☰</span> Menü';

// Audit 16: initial calculation and direct route only after all bindings.
if (sw && run(false)) { directDial(); shortcutView(); }

 
