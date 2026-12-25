var starNames=starCatalogNames(stars_default);
const r33Catalog=r33StarCatalog(stars_default);
var playing;
var reportParts = [];
var reportTitle = "Astro Nova Pro";
var page = 1;
var orb = 1;
var custom = [];
var cfg = {};
// MASTER-FINAL: existing application defaults, not certified source profiles.
var anSessionMedGeometry = {aspect:1.5,midpoint:1.5};

var weights = [5, 4, 3, 2, 1];
var sz = true;
try {
  custom = settingsStore.read("anFormula", []);
} catch {
}
var choose = (k, l2, arr, i2 = 0) => "<label>" + l2 + ' <select data-key="' + k + '">' + arr.map(
  (v, j) => '<option value="' + j + '" ' + ((cfg[k] ?? i2) === j ? "selected" : "") + ">" + esc(v) + "</option>"
).join("") + "</select></label>";
var inp = (k, l2, v) => "<label>" + l2 + ' <input data-text="' + k + '" value="' + esc(cfg[k] ?? v) + '"></label>';
var box = (s2) => "<div class=bar>" + s2 + "</div>";
var para = (t2) => "<p>" + t2 + "</p>";
var head = (t2) => "<h3>" + t2 + "</h3>";
var button = (id, t2) => '<button id="' + id + '">' + t2 + "</button>";
var sign = (x) => Math.floor(mod2(x) / 30);
var S2 = (x) => signNames[sign(x)];
// Physical coordinates remain tropical even for a sidereal zodiac chart.
function checkedEphemeris(j,id,engine,flags=0){
  const requested=engine?4:2;
  const a=sw.swe_calc_ut(j,id,requested|256|flags);
  if(!a||a.length<7||!a.slice(0,6).every(Number.isFinite)||(a[6]&7)!==requested||!(a[6]&256)||(a[6]&65536)!==(flags&65536)||(a[6]&2048)!==(flags&2048))
    throw Error("Seçilen efemeris / koordinat verisi kullanılamıyor (gösterge "+id+").");
  return a;
}
var at = (j, i2, flag = 0) => checkedEphemeris(j,ids()[i2],E2,flag);
var L = (a2) => a2.map((x) => x?.[0]);
var home = (x, a2) => houseIndex(x, a2) ?? "—";

var aspect = (x, y) => {
  if (x == null || y == null) return "";
  let d = Math.abs(diff(x, y)), k = [0, 60, 90, 120, 180].find((k2) => Math.abs(d - k2) <= orb);
  return k == null ? "" : k + "° ± " + deg(d - k);
};
function studyResult(module,input,service){
  const result=studyExecute({module,input},service);
  if(!result.success)throw Error(result.errors[0].message);
  return result.data;
}
function studyPoints(values){
  return Array.from(values,x=>uValid(x)?x:null);
}
var phase = (x,y,data=studyResult(5,{sun:x,moon:y})) => {
  const {elongation:d,phaseIndex:n2}=data;
  return para(
    [
      "Yeniay",
      "Hilal",
      "İlk dördün",
      "Büyüyen şişkin Ay",
      "Dolunay",
      "Küçülen şişkin Ay",
      "Son dördün",
      "Balzamik Ay"
    ][n2] + " · " + deg(d) + " · " + [
      "Yeni girişimler ve sezgisel kararlar öne çıkabilir.",
      "Güven ararken kendi yönünü bulmak önem kazanabilir.",
      "Gerilim, harekete geçme isteğini artırabilir.",
      "Ayrıntıları düzeltmek duygusal doyum sağlayabilir.",
      "İlişkiler kişinin kendi ihtiyaçlarını görmesine yardım edebilir.",
      "Deneyimi paylaşmak aidiyet duygusunu artırabilir.",
      "Var olan düzeni sorgulamak yenilenme getirebilir.",
      "Geri çekilme ve biten döngüleri sindirme ihtiyacı öne çıkabilir."
    ][n2]
  );
};
function openStudio(on) {
  if (!on) document.body.dataset.screen = "chart";
  if (!on) clearInterval(playing);
  if (!on && (location.hash.startsWith("#uranyen") || location.hash.startsWith("#analiz-")))
    setViewHash("");
  $("studio").hidden = !on;
  document.querySelector("main").hidden = on;
  [...$("nav").children].forEach((b, i2) => b.classList.toggle("on", i2 === +on));
  if (!on) {
    if (charts && natalReady && mode === 0) draw();
    return;
  }
  if (dirty) {
    openStudio(false);
    return msg("Değişen ayarları önce Hesapla ile uygulayın.");
  }
  html(
    "studio",
    "<div class=head><div><h1>Astroloji Kategorileri</h1><small>" + esc(chartIdentity(caseName,p)+" · "+[p.z,p.h,p.engine].join(" · ")) + "</small></div><button class=push id=back>Haritaya dön</button><button id=archiveView class=primary>Analizi kaydet</button><details class=actionList><summary>Raporlar</summary><div>" + button("reportAdd", "Rapora ekle") + button("reportOpen", "Rapor (" + reportParts.length + ")") + button("pdf", "Yazdır / PDF") + button("xls", "Excel") + button("csvReport", "CSV") + "</div></details></div><div class=layout><aside id=menu></aside><article><div class=bar><select id=pick>" + studyGroups.map(([title, ids2]) => '<optgroup label="' + title + '">' + ids2.map((n2) => '<option value="' + n2 + '">' + pad(n2) + " · " + titles[n2 - 1] + "</option>").join("") + "</optgroup>").join("") + '</select><label class=orb>Orb ° <input type=number min=0 max=15 step=.1 id=orbs value="' + orb + '"></label></div><div id=out></div></article></div>'
  );
  html("menu", '<input id=filterMenu type=search placeholder="Astroloji kategorileri ara…" aria-label="Astroloji kategorilerini filtrele">' + toolList(true) + "<p id=noTools hidden>Sonuç bulunamadı.</p>");
  $("filterMenu").oninput = () => {
    const q = $("filterMenu").value.trim();
    $("menu").classList.toggle("searching", !!q);
    $("noTools").hidden = !!filterButtons($("menu"), q);
  };
  $("filterMenu").onkeydown = (e3) => {
    if (e3.key === "Enter" && e3.target.value.trim()) $("menu").querySelector("button:not([hidden])")?.click();
  };
  $("pick").setAttribute("aria-label", "Analiz seçin");
  $("pick").onchange = (e3) => go(+e3.target.value);
  $("menu").onclick = (e3) => {
    const h2 = e3.target.closest("h4");
    if (h2) {
      h2.setAttribute("aria-expanded", String(h2.getAttribute("aria-expanded") !== "true"));
      return;
    }
    if (e3.target.dataset.page) go(+e3.target.dataset.page);
  };
  $("archiveView").onclick = () => {
    let n2 = prompt("Analiz adı", caseName + " · " + titles[page - 1]);
    if (!n2) return;
    cases.unshift({
      ...snap(),
      name: n2,
      studio: {
        page,
        orb,
        cfg: structuredClone(
          page === 69 ? cfg : Object.fromEntries(
            Object.entries(cfg).filter(
              ([k]) => k !== "life" && k !== "lifeOwner"
            )
          )
        ),
        weights: [...weights],
        sz,
        formulas: JSON.stringify(custom)
      }
    });
    if (persist()) msg("Analiz Kişi Doğum Haritaları bölümüne kaydedildi.");
  };
  $("back").onclick = () => openStudio(false);
  $("reportAdd").onclick = captureReport;
  $("reportOpen").onclick = reportEditor;
  $("pdf").onclick = () => {
    const hidden = [...$("out").querySelectorAll("details:not([open])")];
    hidden.forEach((el) => el.open = true);
    try {
      window.print();
    } finally {
      hidden.forEach((el) => el.open = false);
    }
  };
  $("xls").onclick = excel;
  $("orbs").onchange = (e3) => {
    orb = Math.max(0, Math.min(15, +e3.target.value));
    e3.target.value = orb;
    study();
  };
  go(page);
}
function go(i2) {
  const route=studyRoute(i2);
  if(!route)return;
  document.body.dataset.screen = route.screen;
  page = i2;
  if (route.hash!==null) setViewHash(route.hash);
  $("uranav")?.classList.toggle("on", i2 === 17);
  $("nav").children[1].classList.toggle("on", i2 !== 17);
  document.body.classList.toggle("udial", i2 === 17);
  $("pick").value = i2;
  const orbField=$("orbs")?.closest("label");if(orbField)orbField.hidden=!route.showOrb;
  if ($("filterMenu").value) {
    $("filterMenu").value = "";
    $("filterMenu").oninput();
  }
  for (const b of $("menu").querySelectorAll("button")) b.classList.toggle("on", Number(b.dataset.page) === i2);
  for (const h2 of $("menu").querySelectorAll("h4")) h2.setAttribute("aria-expanded", String(route.group===+h2.dataset.group));
  study();
  let activeNav = $("menu").querySelector(".on");
  if (activeNav) $("menu").scrollTop = Math.max(0, activeNav.offsetTop - 145);
  window.scrollTo(0, 0);
}
function download(name, data2, mime = "application/json") {
  return browserFileService.writeText(name,data2,mime).catch(err=>alert('Dışa aktarılamadı: '+err.message));
}
let activeFigurisReport=null;
async function excel() {
  const tables=activeFigurisReport?.page===page?activeFigurisReport.tables:Array.from($("out").querySelectorAll("table"),(t,i)=>{
    let rows=Array.from(t.rows,r=>Array.from(r.cells,c=>c.textContent)),title="Tablo "+(i+1),widths,formulas;
    if(page===13||page===14){
      title=["Almuten Figuris","Nokta","Nokta puanları","Evler","Asaletler"][i]||title;
      if(t.closest("#figuris")){
        rows=Array.from(t.rows,r=>Array.from(r.cells,c=>c.innerText.trim()));
        rows[0]=["Gösterge","Konum veya saat",...names.slice(0,7)];
        for(let j=1;j<rows.length;j++){const [label,where=""]=rows[j][0].split("\n");rows[j]=[label,where,...rows[j].slice(1).map(x=>x==="—"?null:Number(x))];}
        formulas=Object.fromEntries(Array.from("CDEFGHI",c=>[c+rows.length,"SUM("+c+"2:"+c+(rows.length-1)+")"]));widths=[25,24,...range(7).map(()=>13)];
      }else widths=Array.from(t.rows[0]?.cells||[],()=>22);
    }
    return {title,rows,widths,formulas};
  });
  const bytes=reportXlsx({title:titles[page-1],settings:Object.values(p),orb,notes:Array.from($("out").querySelectorAll("p,.note"),v=>v.textContent),tables});
  await browserFileService.writeBytes("AstroNova-"+page+".xlsx",bytes,"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
}
function relationshipPersonName(side){
 return side===1?String(caseName||p.place||"Adsız kişi"):String(cfg.person||"Kişi B (elle giriş)");
}
function partnerFields(){
 const entries=cases.map((r,i)=>{
   if(!r?.p)return '';
   const q=r.p;
   return '<option value="'+i+'" '+(cfg.partnerSource===partnerID(r)?'selected':'')+'>'+esc([r.name,q.date,q.time,q.place].join(" · "))+'</option>';
 });
 const card=(title,name,details,content)=>'<fieldset style="border:1px solid #b9ccdf;border-radius:10px;padding:12px;margin:8px 0;min-width:0"><legend style="font-weight:700">'+title+'</legend><strong style="display:block;font-size:1.15em;overflow-wrap:anywhere">'+esc(name)+'</strong><small>'+esc(details)+'</small>'+content+'</fieldset>';
 return '<section class=partner17>'+card('1. Harita · Kişi A',relationshipPersonName(1),[p.date,p.time,p.place,'UTC '+p.zone].join(' · '),'<label>1. kişi ara<input type="search" id="partnerASearch" placeholder="Ad veya soyad"></label><label>1. haritanın kişisini değiştir<select id=partnerA17 style="width:100%;max-width:100%"><option value="">Mevcut kişi: '+esc(relationshipPersonName(1))+'</option>'+entries.map(v=>v.replace(' selected>','>')).join("")+'</select></label><button type="button" id="partnerAApply">Seçili kişiyi A olarak ekle</button>')+
 card('2. Harita · Kişi B',relationshipPersonName(2),[cfg.bd??p.transit,cfg.bt??p.tt,cfg.partnerPlace||'Konum: '+(cfg.bl??p.lat)+', '+(cfg.bo??p.lon),'UTC '+(cfg.bz??p.tz)].join(' · '),'<label>2. kişi ara<input type="search" id="partnerBSearch" placeholder="Ad veya soyad"></label><label>2. haritanın kişisini değiştir<select id=partner17><option value="">Kişi seçin / elle girin</option>'+entries.join("")+'</select></label><button type="button" id="partnerApply" class="primary wide">Seçili kişiyi B olarak ekle</button>'+box(inp("person","2. harita adı","Kişi B")+inp("bd","Doğum tarihi",p.transit)+inp("bt","Saat",p.tt)+inp("bz","UTC farkı",p.tz)+inp("bl","Enlem",p.lat)+inp("bo","Boylam",p.lon)))+
 '<button type="button" id="partnerArchive">Profil arşivi / yedek aktar</button>'+(!entries.some(Boolean)?para("Bu tarayıcıda kayıtlı kişi yok. Önceki HTML dosyasındaki kayıtlar burada görünmüyorsa profil yedeğini aktarın."):"")+'<small>Her iki haritada A kişisinin hesaplama ayarları kullanılır. Halka sırası değiştirildiğinde İç/Dış seçimlerinde kişi adı görünür.</small></section>';
}
function partnerID(r){return JSON.stringify([r.name,r.p.place,r.p.date,r.p.time,r.p.zone,r.p.lat,r.p.lon]);}
function applyPartner(i){
 if(i===""){delete cfg.partnerSource;delete cfg.partnerPlace;delete cfg.partnerBirthTimeStatus;cfg.contactUnknownB=1;study();return;}
 const r=cases[Number(i)];if(!r?.p){msg("Kayıtlı kişi bulunamadı.");return;}
 const q=r.p;
 try{jd(q.date,q.time,q.zone);if(q.lat==null||q.lon==null||String(q.lat).trim()===''||String(q.lon).trim()===''||!(Math.abs(+q.lat)<90&&Math.abs(+q.lon)<=180))throw Error("Koordinat geçersiz");}catch(err){msg("Profil eklenemedi: "+err.message);return;}
 Object.assign(cfg,{person:r.name,bd:q.date,bt:q.time,bz:q.zone,bl:q.lat,bo:q.lon,partnerSource:partnerID(r),partnerPlace:q.place,partnerBirthTimeStatus:birthTimeStatus(q.birthTimeStatus),contactUnknownB:birthTimeUncertain(q.birthTimeStatus)?1:0});
 study();
}
function applyPartnerA(i){
 if(i==="")return msg("Önce A için kayıtlı bir kişi seçin.");
 const r=cases[Number(i)];if(!r?.p)return msg("Kayıtlı kişi bulunamadı.");
 const q={...r.p,birthTimeStatus:birthTimeStatus(r.p.birthTimeStatus)}, keys=["date","time","zone","lat","lon","place","birthTimeStatus"];
 try{jd(q.date,q.time,q.zone);if(q.lat==null||q.lon==null||String(q.lat).trim()===''||String(q.lon).trim()===''||!(Math.abs(+q.lat)<90&&Math.abs(+q.lon)<=180))throw Error("Koordinat geçersiz");}catch(err){return msg("Profil eklenemedi: "+err.message);}
 clearAtlas();
 for(const k of keys)fields[k].value=q[k];
 restoreAtlasZone(r.atlasTimeZone,{...q,transit:fields.transit.value,tt:fields.tt.value,tz:fields.tz.value});
 if(!run(false))return;
 if(keys.some(k=>String(p[k])!==String(fields[k].value)))return;
 cfg.contactUnknownA=birthTimeUncertain(q.birthTimeStatus)?1:0;
 caseName=r.name;
 refreshChartIdentity();
 openStudio(true);
}
function bindPartner(){
 const select=$("partner17");
 bindPersonSelectSearch($("partnerASearch"),$("partnerA17"));
 bindPersonSelectSearch($("partnerBSearch"),select);
 if($("partnerAApply"))$("partnerAApply").onclick=()=>applyPartnerA($("partnerA17").value);
 select.onchange=e=>{e.stopPropagation();};
 $("partnerApply").onclick=()=>{if(select.value==="")return msg("Önce kayıtlı bir kişi seçin.");applyPartner(select.value);};
 $("partnerArchive").onclick=()=>go(68);
}
function pointPrefs(k, checked) {
  drawOptions[k] = checked;
  document.querySelectorAll('[data-pointopt="' + k + '"]').forEach((el) => el.checked = checked);
  applyView();
}
function natalPanel() {
  const root2 = $("extra17");
  if (root2.hidden || !natalReady || mode !== 0) return;
  const groups = layerCatalog().groups.filter((g) => g.entries.some((v) => v.calc));
  const old = $("pointGroup")?.value;
  const index = groups.findIndex((g) => old ? g.title === old : g.title.startsWith("Arap"));
  const current = groups[Math.max(0, index)], set = new Set(layerKeys);
  const entries = current.entries;
  const scroll = root2.querySelector(".pointList")?.scrollTop || 0;
  root2.innerHTML = '<div class="pointHead"><strong>Ek göstergeler</strong><button id=closeExtra>Kapat</button></div>' + pointHeader() + '<select id=pointGroup aria-label="Gösterge grubu">' + groups.map((g) => '<option value="' + esc(g.title) + '" ' + (g === current ? "selected" : "") + ">" + esc(g.title) + " · " + g.entries.filter((v) => set.has(v.key)).length + "/" + g.entries.length + "</option>").join("") + "</select><div class=pointOpts><button id=selectExtra>Grubu aç</button><button id=clearExtra>Grubu kapat</button><button id=allExtra>" + (drawOptions.extras === false ? "Katmanları göster" : "Katmanları gizle") + "</button></div><div class=pointList>" + entries.map((v, i2) => '<label><input type=checkbox data-extra17="' + i2 + '" ' + (set.has(v.key) ? "checked" : "") + ">" + esc(v.name) + "</label>").join("") + "</div>";
  root2.querySelector(".pointList").scrollTop = scroll;
  $("pointGroup").onchange = () => {
    root2.querySelector(".pointList").scrollTop = 0;
    natalPanel();
  };
  $("closeExtra").onclick = () => toggleExtra(false);
  $("allExtra").onclick = () => {
    drawOptions.extras = drawOptions.extras === false;
    applyView();
  };
  function pick(items, on) {
    const chosen = new Set(items.map((v) => v.key));
    const others = layerKeys.filter((k) => !chosen.has(k));
    if (on) drawOptions.extras = true;
    layerPage = 0;
    layerKeys = on ? [...chosen, ...others] : others;
    group = 0;
    applyView();
    render();
  }
  $("selectExtra").onclick = () => pick(entries, true);
  $("clearExtra").onclick = () => pick(entries, false);
  root2.onchange = (e3) => {
    const d = e3.target.dataset;
    if (d.pointopt) pointPrefs(d.pointopt, e3.target.checked);
    if (d.extra17 != null) pick([entries[+d.extra17]], e3.target.checked);
  };
}
function toggleExtra(on) {
  $("extra17").hidden = !on;
  $("extraBtn").setAttribute("aria-expanded", String(on));
  if (on) {
    viewPanel(false);
    natalPanel();
  }
}
var bind17;
var long = (j, i2) => point(j, i2, E2)?.[0];
var star = (n2) => r33StarAt(n2,dates[0],E2,sid())?.longitude??null;
var trig = (x, a2) => a2.slice(0, 11).map((y, i2) => aspect(x, y) ? names[i2] + " " + aspect(x, y) : "").filter(Boolean).join(", ") || "—";
function medFoodTable(q,c,k){const rows=medFoodRows(q,c,k);const e=v=>esc(String(v??'Belirtilmemiş'));return rows.length?'<div style="display:grid;gap:10px">'+rows.map(r=>'<article style="border:1px solid currentColor;border-radius:12px;padding:14px"><strong style="font-size:1.1em">'+e(r[0])+'</strong><small style="display:block">'+e(r[1])+'</small><p><b>'+e(r[2])+'</b> · <b>'+e(r[4])+'</b></p><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><div><small>Sıcaklık / soğukluk derecesi</small><br>'+e(r[3])+'</div><div><small>Nemlilik / kuruluk derecesi</small><br>'+e(r[5])+'</div></div><p><small>'+e(r[6])+'</small></p><small>'+e(r[7])+'</small></article>').join('')+'</div>':note('Eşleşen kaynak kaydı yok.');}

function study() {
  activeFigurisReport=null;
  
  bind17 = null;
  if(page===11){html("out",head("Element ve nitelik")+'<div id="elementF"></div>');$("out").onchange=null;$("out").onkeydown=null;mountElementF($("elementF"),natalReady&&charts[0]?.[E2]?L(chartTimeFilter(charts[0][E2],p.birthTimeStatus)):[],true);return;}
  if(page===75){
    const medDefaults={aspect:1.5,midpoint:1.5};
    const medValid=v=>typeof v==="number"&&Number.isFinite(v)&&v>=0&&v<=5;
    let med={...anSessionMedGeometry};
    const links=[[11,"Element ve nitelik"],[12,"Mizaç"],[17,"Orta noktalar"],[40,"Asteroidler"],[1,"Kraliyet yıldızları"],[2,"Behennyan yıldızları"],[41,"Sabit yıldız kataloğu"],[20,"Transit"],[24,"İkincil ilerletim"],[22,"Solar Arc"],[42,"Horary"],[74,"Kaynaklar"]];
    let content=head("Medikal astroloji · tarihsel çalışma alanı")+note("Astroloji sağlık durumunu belirleyemez. Bu ekran teşhis, tedavi, hastalık riski veya prognoz üretmez.");
    const medCirculationTable=q=>table(["Türkçe","İngilizce","Latince","Tarihsel nitelik","El-Kânûn Cilt I","Mevcut Ebertin aktarımı (yeniden doğrulanmadı)"],medSearchRows(medCirculationAudit,q).map(r=>r.map(esc)));
    const medNerveCanonIIITable=q=>table(['Yapı','Konu','Tarihsel açıklama','Cilt III, 2018, s.'],medSearchRows(medNerveCanonIII,q).map(r=>r.map(esc)));
    const medNerveParacelsusTable=q=>table(["Yapı","Konu","Tarihsel açıklama","Turner, 1656, s."],medSearchRows(medNerveParacelsus,q).map(r=>r.map(esc)));
    const medNerveTable=q=>table(["Türkçe","İngilizce","Latince","Tarihsel nitelik","El-Kânûn Cilt I","Mevcut Ebertin aktarımı (yeniden doğrulanmadı)"],medSearchRows(medNerveAudit.concat(medNerveExpanded),q).map(r=>r.map(esc)));
    const medAuditTable=q=>{const norm=x=>x.toLocaleLowerCase('tr');const canon=medInterpret52.canonOrgans().rows;const ranks=medInterpret52.canonOrganRanks().groups;return table(['Sistem','Organ / yapı','Ebertin mevcut kayıt','İbn Sînâ mevcut kayıt','Otomatik karşılaştırma'],medAuditInventory.filter(r=>norm(r.join(' ')).includes(norm(q.trim()))).map(([g,n])=>{const keys=[norm(n),...(medAuditAliases[n]||[])];const eb=medLibrary.filter(r=>r[1].split(',').some(x=>keys.includes(norm(x.trim()))));const ca=canon.find(r=>norm(r[0])===norm(n));const rr=ranks.flatMap(r=>r.items.filter(x=>keys.includes(norm(x))).map(()=>r.quality));return [esc(g),esc(n),esc(eb.length?eb.map(r=>r[0]+' (s. '+r[3]+', '+r[4]+')').join('; '):'Eşleşme yok'),esc([ca?'Temel kayıt':null,...rr].filter(Boolean).join(', ')||'Eşleşme yok'),['Kalp','Beyin','Karaciğer','Kemik','Kan','Et dokusu','Akciğer','Mide'].includes(n)?'Var':'Yok'];}));};
    const medGroups=["Natal konumlar ve ev başlangıçları","Natal açılar, orta noktalar ve ev yerleşimleri","Kozmobiyolojik geometri ve deklinasyon","Grafik efemeris ve yaşam grafiği"];
    let medVisible=[false,false,false,false];
    try{const v=JSON.parse(settingsStore.readRaw("anMedVisible")||"null");if(Array.isArray(v)&&v.length===4&&v.every(x=>typeof x==="boolean"))medVisible=v;}catch(_){}
    const medRows=q=>medSearchRows(medLibrary,q).map(r=>[esc(r[0]),esc(r[1]),esc(r[2]||"Belirtilmemiş"),"Tablo C · s. "+r[3],esc(r[4])]);
    const medTable=q=>table(["Gösterge","Organ / doku","Tarihsel biyolojik karşılık","Kaynak","Metin durumu"],medRows(q));
    const medTabs=["Astrolojik Göstergeler","Organ ve Sistem Kütüphanesi","Mizaç Teorisi","Mizaç Kaymaları","Besin ve Mizaç Kütüphanesi","Hazırlama ve Kombinasyonlar","Kaynaklar ve Yöntemler"];
    const medDescriptions=["Gezegenler, burçlar, evler, orta noktalar, sabit yıldızlar","Tarihsel anatomik karşılıklar","Dört ve dokuz mizaç, doğuştan ve edinilmiş mizaç","Basit ve bileşik niteliklerin karşılaştırılması","12 besin kategorisi, kaynaklı nitelikler ve dereceler","Pişirme, olgunluk, işleme ve tarihsel bileşimler","Yazar, eser, sayfa ve görüş farklılıkları"];
    const medIcons=["◎","♙","◉","⇄","♧","♨","▤"];
    content+='<div id="medHome" role="navigation" aria-label="Medikal Astroloji bölümleri" style="display:grid;grid-template-columns:minmax(0,1fr);gap:10px;margin:12px 0;width:100%;height:auto;overflow:visible">'+medTabs.map((t,i)=>'<button type="button" data-med-tab="'+i+'" aria-expanded="false" style="display:flex;align-items:center;text-align:left;white-space:normal;width:100%;min-width:0;height:auto;min-height:80px;box-sizing:border-box;padding:12px;gap:12px;border:1px solid #d4dfec;border-radius:12px;background:#fff;color:#183752;font:600 15px/1.4 system-ui"><span aria-hidden="true" style="font-size:25px">'+medIcons[i]+'</span><span style="flex:1;min-width:0;overflow-wrap:anywhere"><strong style="font:600 16px/1.4 system-ui;color:inherit">'+esc(t)+'</strong><small style="display:block;margin-top:5px;opacity:.8">'+esc(medDescriptions[i])+'</small></span><span aria-hidden="true">›</span></button>').join('')+'</div><button id="medBack" hidden>‹ Medikal Astroloji menüsü</button>';
    const medOpen=i=>'<section data-med-panel="'+i+'" hidden style="margin-top:16px">'+head(medTabs[i]);
    const medClose='</section>';
    content+=medOpen(4);
    content+=head("Besin kütüphanesi · MED-51")+note(medFoodCatalog.foods.length+" besin. Tarihsel kaynak görüşleri; beslenme veya tedavi önerisi değildir. Doğrulama bekleyen kayıtlar kesin kabul edilmez.")+'<section id="medFoodLibrary"><label>Besin ara <input id="medFoodSearch" type="search"></label> <label>Kategori <select id="medFoodCategory"><option value="">Tümü</option>'+[...new Set(medFoodCatalog.foods.map(f=>f.category))].sort().map(c=>'<option>'+esc(c)+'</option>').join('')+'</select></label> <label>Nitelik <select id="medFoodQuality"><option value="">Tümü</option>'+['Sıcak','Soğuk','Kuru','Nemli'].map(c=>'<option>'+c+'</option>').join('')+'</select></label><div id="medFoodResults">'+medFoodTable('','','')+'</div></section>';
    content+=medClose+medOpen(1);
    content+=head("Türkçe medikal referans kütüphanesi")+note("Reinhold Ebertin · Astrological Healing · Tablo C, basılı s. 372–373. Tarihsel sembolizm; klinik geçerlilik iddiası yoktur.")+'<label>Organ, doku veya gezegen ara <input id="medLibrarySearch" type="search" placeholder="Örn. kalp, Satürn"></label><div id="medLibraryResults">'+medTable("")+'</div>';
    {const h=medInterpret52.canonOrgans();content+=head('İbn Sînâ — Organların doğal mizaçları')+note(esc(h.source))+note(esc(h.limit))+'<div id="medCanonResults">'+table(['Organ / doku','Isı niteliği','Nem niteliği','Kaynak'],h.rows.map(r=>r.map(esc)))+'</div>';}
    const medRankTable=q=>medInterpret52.searchOrganRanks(q).map(g=>'<details'+(q.trim()?' open':'')+'><summary>'+esc(g.quality+' — '+g.source)+'</summary>'+(g.rows.length?table(['Sıra','Organ / doku'],g.rows.map(r=>[String(r.rank),esc(r.name)])):note('Eşleşme yok.'))+'</details>').join('');
    {const r=medInterpret52.canonOrganRanks();content+=head('Organların dört nitelik sıralaması')+note(esc(r.limit))+note(esc(r.context))+'<div id="medRankResults">'+medRankTable('')+'</div>';}
    content+=head('Sinir sistemi — kaynak denetimi')+note('İbn Sînâ §487 (s. 271): uyku baskınlığını soğuk-nemli, uyanıklık baskınlığını sıcak-kuru beyin mizacıyla ilişkilendirir. Bu tarihsel gözlem, uyku bozukluğu tanısı veya astrolojik çıkarım değildir. §50 (s. 68): motor ve duyu sinirlerinin itidali kendi yapılarına göre değerlendirilir. Alt yapılara genel beyin niteliği aktarılmaz.')+note('Sıralama numaraları mizaç derecesi değildir. Tarihsel nitelikler sağlık ölçümü değildir. Ebertin sütunu mevcut aktarımı gösterir; yeni kaynak teyidi değildir.')+'<details><summary>Sinir sistemi kayıtları</summary><div id="medNerveResults">'+medNerveTable('')+'</div></details>';
    content+=head('Dolaşım sistemi — kaynak denetimi')+note('Kan ve tarihsel hıltlar modern kan hücreleriyle eşitlenmez. Sıralama mizaç derecesi değildir. Astrolojik ilişkiler sağlık göstergesi değildir.')+'<details><summary>Dolaşım sistemi kayıtları</summary><div id="medCirculationResults">'+medCirculationTable('')+'</div></details>';
    content+=head('Sinir sistemi — El-Kânûn Cilt III')+note('Tokadî Mustafa Efendi tercümesi, Türkiye Yazma Eserler Kurumu, 2018. Tarihsel açıklamalar modern tanı veya tedavi önerisi değildir.')+'<details><summary>Cilt III kaynak kayıtları</summary><div id="medNerveCanonIIIResults">'+medNerveCanonIIITable('')+'</div></details>';
    content+=head('Sinir sistemi — Paracelsus')+note('Of the Supreme Mysteries of Nature, Robert Turner, 1656. Tarihsel sembolizm; klinik geçerlilik veya tedavi önerisi değildir. İçindekilerden alınan kayıtlar ayrıca işaretlidir.')+'<details><summary>Paracelsus kaynak kayıtları</summary><div id="medNerveParacelsusResults">'+medNerveParacelsusTable('')+'</div></details>';
    content+=head('Organ envanteri — kapsam denetimi')+note('Kontrol listesi anatomik kapsam hedefidir; yeni tarihsel eşleştirme değildir. Eşleşme yok ifadesi kaynakta yok anlamına gelmez. Ebertin kayıtları mevcut aktarım durumuyla gösterilir; eş adlar yalnızca arama amaçlıdır.')+'<details><summary>Envanter denetimi</summary><div id="medAuditResults">'+medAuditTable('')+'</div></details>';
    content+=head('Genel mizaç ve organ karşılaştırması')+note('Seçili A/B/C hesabı otomatik aktarılır; organın sağlık durumu hesaplanmaz.')+'<label>Organ <select id="medOrganChoice">'+['Kalp','Beyin','Karaciğer','Kemik','Kan','Et dokusu','Akciğer','Mide'].map(x=>'<option>'+esc(x)+'</option>').join('')+'</select></label><div id="medOrganCompare" aria-live="polite"></div>';
    content+=medClose;
    content+=medOpen(2)+note("Tarihsel mizaç modeli; astrolojik element puanları ile aynı veri değildir.")+table(["Mizaç","Nitelikler","Tarihsel element"],[["Demevî","Sıcak – Nemli","Hava"],["Safravî","Sıcak – Kuru","Ateş"],["Balgamî","Soğuk – Nemli","Su"],["Sevdavî","Soğuk – Kuru","Toprak"],["Sıcak","Sıcak","—"],["Soğuk","Soğuk","—"],["Nemli","Nemli","—"],["Kuru","Kuru","—"],["Mutedil","Dengeli","—"]])+note("Doğuştan ve edinilmiş mizaç: tarihsel kaynak ayrıntıları doğrulama bekliyor.")+head("Element ve Nitelik modülünden alınan sonuçlar")+note("Salt okunur ortak sonuçlar. Konum ve puan değişikliklerini Element ve Nitelik modülünde yapın.")+'<div id="elementFMed"></div>'+head("Astrolojik mizaç hesaplama")+ '<label>Hesaplama yöntemi <select id="medOrb"><option value="A">A — Lilly / Orb A</option><option value="B">B — Lilly / Orb B</option><option value="C">C — Basit astrolojik mizaç</option></select></label>'+note("A: Yükselen, Ay fazı, mevsim, açılar ve otomatik ön aday veya elle seçilen hâkim gezegen; geniş orb tablosu. B: Aynı yöntem, daha dar orb tablosu. C: ASC, Ay, ASC yöneticisi ve Güneş burçlarının elementleri; isteğe bağlı Merkür–Satürn. Faz ve mevsim düzeltmesi yok. A/B deneysel Lilly uyarlamalarıdır; ASC toleransı 3°06′ (örnek haritadan türetilmiş deneysel tercih; genel tarihsel kural değildir), Ay için toplam yarım orb geçici tercihtir.")+'<div id="medLordWrap"><label>Hâkim gezegen <select id="medLord"><option value="auto">Otomatik ön aday</option><option value="-1">Seçilmedi</option><option value="0">Güneş</option><option value="1">Ay</option><option value="2">Merkür</option><option value="3">Venüs</option><option value="4">Mars</option><option value="5">Jüpiter</option><option value="6">Satürn</option></select></label><div id="medLordDetails"></div></div><label id="medExtendedWrap"><input type="checkbox" id="medExtended"> Merkür–Satürn dahil</label><div id="medAstroResult"></div>'+'<button type="button" id="medAstroReset">Varsayılan puanlara dön</button><p id="medAstroProfile" role="status"></p>'+head("Formüller ve puanlama ayarları")+note("Gezegen ve burç nitelikleri karşılaştırılır; karşıtlar iptal edilir. Kalan katkılar ağırlıkla çarpılır. Eksik veri sınıflandırılmaz. Bu model özgün Lilly hesabı olarak doğrulanmamıştır. A/B genel hesapları, III. kitap s. 743–744 örneğini yeniden üreten ayrı denetim fonksiyonundan farklıdır. C modern basit puanlama tercihidir; Lilly yöntemi değildir.")+medClose;
    content+=medOpen(3)+note("Yalnızca tarihsel nitelik karşılaştırması; kişisel diyet veya tedavi önerisi değildir.")+'<label>Mizaç <select id="medOppSelect">'+medOpp.map((r,i)=>'<option value="'+i+'">'+r[0]+'</option>').join('')+'</select></label><div id="medOppResult"></div>'+head('Mizaç sınıfları arasında değişim yönü')+note('Başlangıç ve sonraki sınıfı örnek olarak seçin. Gerçek sağlık değişimi hesaplanmaz.')+'<label>Başlangıç <select id="medShiftFrom">'+medOpp.map(r=>'<option>'+esc(r[0])+'</option>').join('')+'</select></label><label>Sonraki <select id="medShiftTo">'+medOpp.map(r=>'<option>'+esc(r[0])+'</option>').join('')+'</select></label><div id="medShiftResult" aria-live="polite"></div>'+head('Nitelik puanları arasında değişim')+note('Örnek puanları girin. Aynı yöntem ve ağırlıkları kullanın; sağlık ölçümü değildir.')+['Başlangıç','Sonraki'].map((label,i)=>'<fieldset><legend>'+label+'</legend>'+['Sıcak','Soğuk','Nemli','Kuru'].map((k,j)=>'<label>'+k+' <input type="number" min="0" step="1" id="medShiftScore'+i+j+'" value="'+[[4,5,2,7],[3,6,4,5]][i][j]+'"></label>').join('')+'</fieldset>').join('')+'<div id="medShiftScoreResult" aria-live="polite"></div>'+(()=>{const h=medInterpret52.canonShiftRelations();return '<details><summary>'+esc(h.title)+'</summary>'+table(['Başlangıç','Tarihsel bileşik yön','Açıklama'],h.rows.map(r=>[esc(r.from),esc(r.to),esc(r.text+' ('+r.locator+')')]))+note(esc(h.compound))+note(esc(h.causes))+note(esc(h.limit))+note(esc(h.source))+'</details>';})()+medClose;
    content+=medOpen(5)+note("Hazırlama ve bileşik mizaç kaynak denetimi sürüyor. Dereceler toplanarak yemek mizacı hesaplanmaz.")+table(["Araştırma kaydı","Durum"],[["Arpa tanesi / arpa suyu","Ayrı katalog kayıtları"],["Mercimek / arpa suyu","Kaynak doğrulaması bekliyor"],["Mercimek / Silq","Kaynak ve botanik doğrulaması bekliyor"]])+medClose;
    content+=medOpen(0);
    content+=head("Haritadan veri seç")+note("Varsayılan olarak hesaplama tabloları kapalıdır. Seçimler saklanır.")+medGroups.map((g,i)=>'<label style="display:block"><input type="checkbox" id="medGroup'+i+'" '+(medVisible[i]?'checked':'')+'> '+esc(g)+'</label>').join("")+'<button id="medGroupsApply">Veri seçimini uygula</button>';
    content+=head("Medikal geometri ayarları")+note("Bağımsız deneysel sınırlar: açı "+med.aspect+"°, orta nokta "+med.midpoint+"°. Genel harita orb ayarı değişmez.")+'<label>Açı orb (°) <input id="medAspectOrb" type="number" min="0" max="5" step="0.01" value="'+med.aspect+'"></label> <label>Orta nokta orb (°) <input id="medMidOrb" type="number" min="0" max="5" step="0.01" value="'+med.midpoint+'"></label> <button id="medApply">Uygula</button> <button id="medReset">Varsayılan</button><p id="medStatus" role="status"></p>';
    if(medVisible[0] && natalReady && charts[0]?.[E2]){
      const a=L(chartDisplayTimeFilter(charts[0][E2],p.birthTimeStatus));
      content+=head("1. Natal gezegen ve burç konumları")+table(["Gösterge","Konum"],range(11).map(i=>[body(i),pos(a[i])]));
      content+=head("2. Ev başlangıçları")+(birthTimeStatus(p.birthTimeStatus)==="Bilinmiyor"?note("Doğum saati bilinmiyor; evler hesaplanmış kabul edilmez."):note(esc(chartTimeNotice(p.birthTimeStatus)||"Seçili ev sistemi"))+table(["Ev","Konum"],range(12).map(i=>[i+1,pos(a[17+i])])));
    }else if(medVisible[0]) content+=note("Natal veriler hazır değil.");
    if(medVisible[1] && natalReady && charts[0]?.[E2]){
      const a=L(chartDisplayTimeFilter(charts[0][E2],p.birthTimeStatus));
      const raw=medNatalData(a,diff,aspect,mod2);
      const pairs=raw.pairs.map(([i,j,angle,label])=>[body(i),body(j),deg(angle),label]);
      const mids=raw.mids.map(([i,j,m,opposite])=>[body(i),body(j),pos(m),Number.isFinite(m)?pos(opposite):"Belirsiz"]);
      content+=head("3. Natal açı incelemesi")+note("Genel açı motoru; orb: "+esc(String(orb))+"°. Tıbbi anlam yüklenmez.")+table(["Nokta A","Nokta B","Ayrım","Açı"],pairs.length?pairs:[["—","—","—","Eşleşme yok"]]);
      content+=head("4. Orta nokta geometrisi")+note("On gezegenin kısa yay orta noktaları ve karşıtları. Tam karşıtlıkta tekil kısa yay orta noktası yoktur. Ebertin yorumları doğrulanmadı.")+table(["Nokta A","Nokta B","Orta nokta","Karşıt nokta"],mids);
      const known=birthTimeStatus(p.birthTimeStatus)!=="Bilinmiyor";
      content+=head("5. Natal ev yerleşimleri")+(known?table(["Gezegen","Konum","Ev"],range(10).map(i=>[body(i),pos(a[i]),Number.isFinite(a[i])?home(a[i],a):"Eksik"])):note("Doğum saati bilinmiyor; ev yerleşimleri gösterilmez."));
    }
    if(medVisible[2] && natalReady && charts[0]?.[E2]){
      const a=L(chartDisplayTimeFilter(charts[0][E2],p.birthTimeStatus));
      const {ix,ap:rawAp,mp:rawMp}=studyResult(75,{positions:studyPoints(a),known:birthTimeStatus(p.birthTimeStatus)!=="Bilinmiyor",med:{aspect:med.aspect,midpoint:med.midpoint}});
      const nm=i=>i===29?"ASC":i===30?"MC":body(i);
      const fold=(x,n)=>((x%n)+n)%n;
      const ap=rawAp.map(([i,j,k,r])=>[nm(i),nm(j),k+"°",r.toFixed(4)+"°"]);
      const mp=rawMp.map(([t,i,j,m,q,e])=>[nm(t),nm(i)+" / "+nm(j),pos(m),q+"°",e.toFixed(4)+"°"]);
      content+=head("Ebertin · ayrı geometrik profil")+note("Tarihsel kozmobiyoloji geometrisi. Kullanıcı ayarlı deneysel tarama sınırları; doğrulanmış Ebertin gezegen orb profili değildir. Evler ve varsayımsal gezegenler bu tabloya dahil edilmez.");
      content+=table(["Nokta","Boylam","90° kadran","45° kadran"],ix.map(i=>[nm(i),pos(a[i]),fold(a[i],90).toFixed(4)+"°",fold(a[i],45).toFixed(4)+"°"]));
      content+=head("90° kadran · geometrik görünüm")+note("Renkli glifler ve katlanmış derece/dakika. Kılavuz çizgileri gerçek açısal konumu gösterir; etiketler çakışmayı azaltmak için kaydırılabilir.")+medDialSvg(a,ix,glyph,names,esc);
      const dc=medDeclinationSamples(ix,dates[0],at);
      const ds=v=>(v>=0?"+":"")+v.toFixed(5)+"°";
      const {dp:rawDp,dm:rawDm}=medDeclinationData(dc);
      const dp=rawDp.map(([i,j,k,d])=>[nm(i),nm(j),k,ds(d)]),dm=rawDm.map(([i,j,d])=>[nm(i),nm(j),ds(d)]);
      content+=head("Deklinasyon · on gezegen")+note("Mevcut ekvatoryal koordinat servisi. Eksik veri sayısı: "+(10-dc.length))+table(["Nokta","Deklinasyon"],dc.map(([i,v])=>[nm(i),ds(v)]));
      content+=head("Paralel ve kontra paralel")+note("Deneysel 1° tarama sınırı; kaynak orb doğrulaması açık.")+table(["A","B","Tür","Fark"],dp);
      content+=head("Deklinasyon orta noktaları")+table(["A","B","İşaretli ortalama"],dm);
      content+=head("Kozmobiyolojik açılar")+table(["A","B","Açı","Orb"],ap);
      content+=head("Orta nokta temasları")+note("Tam karşıt çiftler atlanır; hedef nokta çiftin üyesi olamaz. 180° karşıt orta nokta aynı 45° ailesindedir.")+table(["Hedef","Çift","Orta nokta","Açı","Orb"],mp);
    }
    if(medVisible[3] && natalReady && charts[0]?.[E2]){
      const start=dates[1], natal=dates[0];
      if(Number.isFinite(start)&&Number.isFinite(natal)){
        const graph=(title,base,span,step,scale,description)=>{
          const series=medGraphSamples(base,span,step,(t,i)=>skyPoint(t,i,E2),mod2);
          const {svg,palette,missing}=medGraphSvg(series,span,scale,title,glyph,names,esc);
          return head(title)+note(description)+svg+para(series.map(s=>`<span style="color:${palette[s.i]}">${esc((glyph[s.i]||"")+" "+(names[s.i]||"—"))}</span>`).join(" · "))+para("Eksik örnek: "+missing);
        };
        content+=graph("45° grafik efemeris",start,365,1,"gün","Seçili transit tarihinden itibaren 365 gün; günlük örnekleme. Kesin temas veya durağanlaşma taraması değildir.");
        content+=graph("İkincil ilerletim · deneysel yaşam grafiği",natal,100,1,"yıl","Doğumdan itibaren bir efemeris günü = bir yaş yılı; yıllık örnekleme, 45° katlama. Ebertin özgün yaşam diyagramının tam uygulaması değildir. Doğum saati belirsizse özellikle Ay yaklaşık kabul edilir.");
      }
    }
    content+=head("6. İlgili hesaplama modülleri")+"<p>Mevcut hesaplama ekranlarına bağlantılar; medikal yorum veya risk puanı içermez.</p>"+links.map(([n,label])=>'<button data-jump="'+n+'">'+label+'</button>').join("");
    content+=medClose+medOpen(6);
    content+=head("7. Kaynak doğrulama durumu")+table(["Alan","Durum"],[["Burç ve anatomi","Kaynak sayfası doğrulanmadı"],["Gezegen ve fizyoloji","Ebertin Tablo C, s. 372–373; Venüs satır adı teyit bekliyor"],["Evler ve tarihsel sağlık sembolizmi","Kaynak sayfası doğrulanmadı"],["Ebertin orta nokta yorumları","Kaynak sayfası doğrulanmadı"],["Decumbiture","Yöntem doğrulanmadı; hesaplama yok"],["Medikal Horary","Genel Horary erişimi; ayrı yöntem yok"]]);
    content+=head("8. Tarihsel çalışma raporu")+note("Rapor görüntülenen referansları, seçilen geometrik tabloları ve kaynak denetim durumunu içerir. Sağlık değerlendirmesi değildir.")+'<button id="medReportExport">Raporu HTML olarak kaydet</button>';
    content+=medClose;
    html("out",content);$("out").onchange=null;$("out").onkeydown=null;
    const medPanels=[...$("out").querySelectorAll("[data-med-panel]")],medButtons=[...$("out").querySelectorAll("[data-med-tab]")];
    const showMedTab=n=>{medPanels.forEach(el=>{el.hidden=Number(el.dataset.medPanel)!==n;el.style.display=el.hidden?'none':'';});medButtons.forEach(el=>el.setAttribute('aria-expanded',String(Number(el.dataset.medTab)===n)));$("medHome").style.display=n<0?'grid':'none';$("medBack").hidden=n<0;$("medBack").style.display=n<0?'none':'';try{sessionStorage.setItem('anMedTab',String(n));}catch(_){} };
    medButtons.forEach(el=>el.addEventListener("click",e=>{e.preventDefault();e.stopPropagation();showMedTab(Number(el.dataset.medTab));}));$("medBack").addEventListener("click",e=>{e.preventDefault();e.stopPropagation();showMedTab(-1);});let medInitial=-1;try{const v=sessionStorage.getItem('anMedTab');if(v!==null&&/^[0-6]$/.test(v))medInitial=Number(v);}catch(_){}showMedTab(medInitial);
    const medEls=["Ateş","Toprak","Hava","Su"], medPositions=natalReady&&charts[0]?.[E2]?L(chartDisplayTimeFilter(charts[0][E2],p.birthTimeStatus)):[];
    const shared=elementResultH(elementStateH(natalReady&&charts[0]?.[E2]?L(chartTimeFilter(charts[0][E2],p.birthTimeStatus)):[]));
    $("elementFMed").innerHTML=shared.missing||!shared.total?note('Ortak element sonucu eksik. Doğum saati kesin değilse ASC ve MC hesap dışında kalır; Element ve Nitelik ekranında eksik göstergeleri kontrol edin veya puanlarını sıfırlayın.'):table(['Element','Puan','Yüzde'],medEls.map((n,i)=>[n,shared.e[i],(100*shared.e[i]/shared.total).toFixed(1)+'%']))+table(['Nitelik','Puan','Yüzde'],['Öncü','Sabit','Değişken'].map((n,i)=>[n,shared.m[i],(100*shared.m[i]/shared.total).toFixed(1)+'%']));
    let medPrefs={method:'A',weights:{A:{},B:{},C:{}},extended:false,lord:'auto'};
    try{const saved=JSON.parse(settingsStore.readRaw("anMedMethodsS"));if(saved&&['A','B','C'].includes(saved.method)){medPrefs.method=saved.method;medPrefs.extended=saved.extended===true;if(['auto','-1','0','1','2','3','4','5','6'].includes(saved.lord))medPrefs.lord=saved.lord;for(const k of ['A','B','C'])for(const [id,v] of Object.entries(saved.weights?.[k]||{}))if(Number.isInteger(v)&&v>=0&&v<=1000)medPrefs.weights[k][id]=v;}}catch(_){}
    const saveMedPrefs=()=>{try{settingsStore.writeRaw("anMedMethodsS",JSON.stringify(medPrefs));}catch(_){}};
    $("medOrb").value=medPrefs.method;$("medExtended").checked=medPrefs.extended;$("medLord").value=medPrefs.lord;
    let astroWeights;

    const medTransferStatus={"Biliniyor":"exact","Yaklaşık":"approximate","Bilinmiyor":"unknown","Belirtilmemiş":"unspecified"}[birthTimeStatus(p.birthTimeStatus)];
    const compareAllMed=(current)=>{
      const asc=medPositions[29], ruler=Number.isFinite(asc)?rulers[sign(asc)]:-1;
      const candidate=classicalLordCandidateU(medPositions,lotSect(dates[0],E2,+p.lon,+p.lat),charts[0]?.[E2]?.map(r=>r?.[1]),Object.fromEntries(["Regulus","Spica","Algol"].map(n=>[n,star(n)])));
      const lord=medPrefs.lord==='auto'?(candidate?.selected??-1):Number(medPrefs.lord);
      const houses=Array.from({length:9},(_,i)=>{const x=i<7?medPositions[i]:i===7?medPositions[10]:Number.isFinite(medPositions[10])?(medPositions[10]+180)%360:NaN;return Number.isFinite(x)&&Array.from(medPositions.slice(17,29)).length===12&&Array.from(medPositions.slice(17,29)).every(Number.isFinite)?houseIndex(x,medPositions):null;});
      const inputs=['A','B','C'].map(method=>{if(method===current.method)return current;try{if(method==='C'){const ids=[29,1,ruler,0,...(medPrefs.extended?[2,3,4,5,6]:[])];return medTransfer20.transfer({method,birthTime:medTransferStatus,rows:ids.map((i,j)=>({id:'C-'+j+'-'+i,weight:medPrefs.weights.C[j]??1,quality:Number.isFinite(medPositions[i])?medLillyR.signQuality(medPositions[i]):null}))});}const rows=medLillyR.addLordContributors(medLillyR.chartRows(medPositions,ruler,lord,method,houses,3.1),medPositions,lord,candidate?.rows?.slice().sort((a,b)=>b.total-a.total).map(r=>r.i)??[]).map(r=>({...r,weight:medPrefs.weights[method][r.id]??r.weight??1}));return medTransfer20.transfer({method,rows,birthTime:medTransferStatus,lord:lord>=0?lord:null,lordMode:lord<0?'unselected':medPrefs.lord==='auto'?'numeric-candidate':'manual',ascOrb:3.1});}catch(_){return {method,status:'unavailable'};}});
      const c=medInterpret52.compareMethods(inputs),fmt=x=>x===null?'—':(x>0?'+':'')+x.toFixed(2)+'%';
      return '<details open><summary>A / B / C karşılaştırmalı yorum</summary>'+table(['Yöntem','Sınıf','Isı','Nem','Durum'],c.rows.map(r=>[r.method,esc(r.classification),fmt(r.heat),fmt(r.moisture),r.valid?(r.status==='provisional'?'Geçici':'Hesaplandı'):'Eksik']))+note(esc(c.text))+c.pairs.map(r=>note(esc(r.pair+': '+r.text))).join('')+note(esc(c.limitation))+'</details>';
    };
    const observationsHtml=()=>{const x=medInterpret52.canonObservations();return '<details><summary>'+esc(x.title)+'</summary>'+x.rows.map(r=>'<details><summary>'+esc(r.id+'. '+r.title)+'</summary>'+note(esc(r.text))+note(esc(r.limit))+note(esc(r.locator))+'</details>').join('')+note(esc(x.source))+note(esc(x.limit))+'</details>';};
    const acquiredHtml=data=>{const x=medInterpret52.interpretAcquired(data);return '<details><summary>'+esc(x.title)+'</summary>'+note(esc(x.astro))+note(esc(x.innate))+note(esc(x.acquired))+x.observations.map(t=>note(esc(t))).join('')+note(esc(x.conclusion))+note(esc(x.source))+'</details>';};
    let currentOrganTransfer=null;
    const refreshOrganCompare=()=>{const r=medInterpret52.compareOrganTransfer(currentOrganTransfer,$("medOrganChoice").value);$("medOrganCompare").innerHTML=r.available?note(esc('Yöntem '+r.method+' · '+r.classification+(r.provisional?' · Geçici sonuç':'')))+note(esc(r.profile))+table(['Eksen','Genel','Organ','İlişki'],r.rows.map(x=>[x.axis,x.general,x.organ,x.relation].map(esc)))+note(esc(r.explanation))+note(esc(r.context))+(r.ranks.length?table(['Nitelik','Kaynak sırası','Kaynak'],r.ranks.map(x=>[x.quality,String(x.rank),x.source].map(esc))):note('Doğrudan sıralama kaydı yok.'))+note(esc(r.limit))+note(esc(r.source)):note(esc(r.text));};
    $("medOrganChoice").onchange=refreshOrganCompare;
    const clearOrganTransfer=()=>{currentOrganTransfer=null;refreshOrganCompare();};
    const showTransfer=(data,elementData=shared,labels={})=>{currentOrganTransfer=data;refreshOrganCompare();const el=$("medAstroScore");if(!el)return;const r=medInterpret52.interpret(data);if(!r.available){el.insertAdjacentHTML("beforeend",note(r.text)+acquiredHtml(data)+observationsHtml()+compareAllMed(data));return;}const er=medInterpret52.interpretElements(elementData.missing?null:elementData.e,data,data.method==='C'?'C':'shared');const elementHtml=head(esc(er.title||'Element yorumu'))+note(esc(er.text))+(er.available?er.relations.map(x=>note(esc(x))).join('')+note(esc(er.comparison))+note(esc(er.limitation)):'');const cr=medInterpret52.interpretContributions(data,labels);const contributionHtml=head('Göstergelerin bireysel katkıları')+(cr.available?'<details><summary>Her göstergenin puanı ve etkisi</summary>'+cr.rows.map(x=>note(esc(x.label+': '+x.points.map((v,i)=>['Sıcak','Soğuk','Nemli','Kuru'][i]+' '+v).join(', ')+'. Isı: '+x.heatRole+'; nem: '+x.moistureRole+'.'))).join('')+note('Aynı gezegen farklı gösterge rolleriyle katkı sağlayabilir. Bunlar mevcut hesaplama satırlarıdır, yeni puan eklenmez.')+'</details>':note('Katkı ayrıntıları doğrulanamadı.'));const rr=medInterpret52.interpretRoles(data,labels);const roleHtml=rr.available?head('Temel göstergelerin yorumu')+rr.sections.map(s=>head(esc(s.title))+note(esc(s.text))).join('')+note(esc(rr.lordText))+note(esc(rr.limitation)):'';const mix=medInterpret52.interpretMixture(data);const mixHtml=mix.available?head('Karma eğilim ve karşıtlık analizi')+mix.axes.map(a=>note(esc(a.text))).join('')+note(esc(mix.text))+note(esc(mix.adjacentText))+note(esc(mix.limitation)):'';const canon=medInterpret52.interpretCanon(data);const canonHtml=canon.available?'<details><summary>İbn Sînâ — tarihsel mizaç yorumu</summary>'+head(esc(canon.kind))+note(esc(canon.text))+note(esc(canon.context))+note(esc(canon.limit))+note(esc(canon.source))+'</details>':'';const bars=Object.entries(data.scores).map(([k,v])=>{const labels={hot:'Sıcak',cold:'Soğuk',wet:'Nemli',dry:'Kuru'},colors={hot:'#dc2626',cold:'#2563eb',wet:'#0891b2',dry:'#b7791f'},total=k==='hot'||k==='cold'?data.scores.hot+data.scores.cold:data.scores.wet+data.scores.dry;return '<div style="margin:8px 0">'+labels[k]+' · '+v+'<div style="height:12px;background:#ddd;border-radius:4px"><div style="height:12px;border-radius:4px;background:'+colors[k]+';width:'+(total?100*v/total:0)+'%"></div></div></div>';}).join('');el.insertAdjacentHTML("beforeend",head(esc(r.title))+bars+head('Isı ve nem analizi')+note(esc(r.heatDirection+' · %'+r.heat+' / '+r.moistureDirection+' · %'+r.moisture))+head('Genel mizaç yorumu')+note(esc(r.text))+note(esc(r.description))+head('Baskınlık yapısı')+note(esc(r.profile))+head('Karşıt katkılar')+note(esc(r.counter))+mixHtml+canonHtml+acquiredHtml(data)+observationsHtml()+compareAllMed(data)+elementHtml+roleHtml+contributionHtml+(r.provisional?note('Geçici astrolojik sonuç: yöntem veya veri sınırlamaları mevcut.'):'')+'<details><summary>Kaynak ve yorum sınırları</summary>'+note(esc(r.historical))+'</details>');};
    const refreshMedCalc=()=>{clearOrganTransfer();
      const method=$("medOrb").value;medPrefs.method=method;astroWeights=new Map(Object.entries(medPrefs.weights[method]));$("medLordWrap").hidden=method==='C';$("medExtendedWrap").hidden=method!=='C';$("medLordWrap").style.display=method==='C'?'none':'';$("medExtendedWrap").style.display=method==='C'?'':'none';saveMedPrefs();
      if(birthTimeStatus(p.birthTimeStatus)==='Bilinmiyor'){$("medAstroResult").innerHTML=note('Doğum saati bilinmiyor: ASC modeli hesaplanamaz.');$("medLordDetails").innerHTML="";$("medAstroProfile").textContent="";return;}
      if(method==='C'){
        const asc=medPositions[29],ids=[29,1,Number.isFinite(asc)?rulers[sign(asc)]:-1,0,...($("medExtended").checked?[2,3,4,5,6]:[])];
        $("medAstroResult").innerHTML=table(['Gösterge','Burç','Element','Puan'],ids.map((i,j)=>{const a=medPositions[i],valid=Number.isFinite(a);return [esc(names[i]||'Eksik gösterge'),valid?esc(S2(a)):'Eksik',valid?medEls[sign(a)%4]:'—','<input type="number" min="0" max="1000" step="1" id="medAstroWeight'+j+'" value="'+(astroWeights.get(String(j))??1)+'" style="width:70px">'];}))+'<div id="medAstroScore"></div>';
        const update=()=>{clearOrganTransfer();const weights=ids.map((_,j)=>$("medAstroWeight"+j).valueAsNumber);if(weights.some(w=>!Number.isInteger(w)||w<0||w>1000)){$("medAstroScore").innerHTML=note('Geçersiz puan.');return;}const r=elementTallyF(ids.map((i,j)=>[Number.isFinite(medPositions[i])?sign(medPositions[i]):-1,weights[j]]));weights.forEach((w,j)=>medPrefs.weights.C[j]=w);saveMedPrefs();const t=medTemperScore(r.e);const transferRows=ids.map((i,j)=>({id:"C-"+j+"-"+i,weight:weights[j],quality:Number.isFinite(medPositions[i])?medLillyR.signQuality(medPositions[i]):null}));$("medAstroScore").innerHTML=r.missing?note('Eksik konum: sınıflandırma yapılmadı.'):table(['Element','Puan','Yüzde'],medEls.map((n,i)=>[n,r.e[i],r.total?(100*r.e[i]/r.total).toFixed(1)+'%':'—']))+table(['Sıcak','Soğuk','Nemli','Kuru'],[[t.hot,t.cold,t.wet,t.dry]])+head('Matematiksel sınıf: '+t.result);$("medAstroProfile").textContent=(birthTimeUncertain(p.birthTimeStatus)?"Doğum saati doğrulanmamış; sonuç geçici. ":"")+(weights.some(w=>w!==1)?'Kullanıcı puanlaması':'Varsayılan basit puanlama');showTransfer(medTransfer20.transfer({method:'C',rows:transferRows,birthTime:medTransferStatus}),r,Object.fromEntries(transferRows.map((x,j)=>[x.id,(j===0?"Yükselen":j===2?"ASC yöneticisi / ":"")+(j===0?"":names[ids[j]]||"Eksik")])));};ids.forEach((_,j)=>$("medAstroWeight"+j).oninput=update);update();return;
      }
      const candidate=classicalLordCandidateU(medPositions,lotSect(dates[0],E2,+p.lon,+p.lat),charts[0]?.[E2]?.map(r=>r?.[1]),Object.fromEntries(["Regulus","Spica","Algol"].map(n=>[n,star(n)])));
      const elevation=Array.from({length:7},(_,i)=>r31Altitude(dates[0],i,E2,+p.lon,+p.lat));
      const lord=$("medLord").value==='auto'?(candidate?.selected??-1):Number($("medLord").value);
      $("medLordDetails").innerHTML=note('Ön aday: esas asalet, ev, hareket, hız, yön ve Güneş yakınlığı. Açı, düğüm ve yıldız puanları 1° geçici toleransla dahil. Eksik hız, düğüm veya yıldız varsa otomatik seçim yapılmaz. Kuşatılma: yalnızca boylam komşuluğu adayı, kesin ceza hesaplanmaz. Karşılıklı ağırlama: yönetim +5, yücelim +4, karma belirsiz; en yüksek tek puan gösterilir. İkisi de toplam puana dahil edilmez. mevcut Lilly horary Ptolemaik sınır ve üçlü tablosu kullanılır (kaynak denetimi bekliyor). Ufuk yüksekliği karşılaştırma amaçlıdır; toplam puana eklenmez. Tam Lilly profili değildir. '+(candidate?(candidate.selected>=0?'Otomatik sayısal ön aday: '+names[candidate.selected]+'; ikinci adayla puan farkı: '+candidate.scoreGap+' (tarihsel kesin seçim değildir)':'Otomatik seçim yapılamadı; sayısal adaylar: '+candidate.candidates.map(i=>names[i]).join(' / ')):'Eksik veri'))+(candidate?table(['Gezegen','Esas','Ev puanı','Ev no','Ufuk yüksekliği','Hareket','Hız','Yön','Güneş','Açı','Düğüm','Yıldız','Kuşatma (bilgi)','Ağırlama (bilgi)','Toplam'],candidate.rows.map(r=>[names[r.i],r.essential,r.house,houseIndex(medPositions[r.i],medPositions),Number.isFinite(elevation[r.i])?elevation[r.i].toFixed(2)+'°':'Eksik',r.motion??'Eksik',r.pace??'Eksik',r.orientation,r.solar,r.aspects,r.nodes,r.fixed,r.enclosureCandidate===true?'Aday · doğrulanmadı':r.enclosure??'Belirsiz',r.reception??'Belirsiz',r.total])):'');
      const asc=medPositions[29],baseRows=medLillyR.chartRows(medPositions,Number.isFinite(asc)?rulers[sign(asc)]:-1,lord,$("medOrb").value,Array.from({length:9},(_,i)=>{const x=i<7?medPositions[i]:i===7?medPositions[10]:Number.isFinite(medPositions[10])?(medPositions[10]+180)%360:NaN;return Number.isFinite(x)&&Array.from(medPositions.slice(17,29)).length===12&&Array.from(medPositions.slice(17,29)).every(Number.isFinite)?houseIndex(x,medPositions):null;}),3.1);
      const rows=medLillyR.addLordContributors(baseRows,medPositions,lord,candidate?.rows?.slice().sort((a,b)=>b.total-a.total).map(r=>r.i)??[]);
      const quality=q=>q?[q[0]>0?'Sıcak':q[0]<0?'Soğuk':'',q[1]>0?'Nemli':q[1]<0?'Kuru':''].filter(Boolean).join(' – ')||'Katkı yok':'Eksik';
      $("medAstroResult").innerHTML=note("Ay burcu yöneticisi örnek haritada bulunur; genel kurallarda ayrı sayılmadığından varsayılan 0 puandır. Güney düğümü: ortak kuruluk deneysel varsayımdır. Mars/Satürn kare ve karşıtlık satırlarının ağırlığı düzenlenebilir; kaynak sabit ek puan vermez. Ek hâkim gezegen satırları varsayılan 0 puandır; asalet tablosunu inceleyerek katkıyı elle açabilirsiniz. Hâkim gezegen seçiminde yükselim ve yakın güçteki adaylar ayrıca değerlendirilmelidir (Lilly, s. 531–534).")+table(['Gösterge','Nitelik','Puan'],rows.map((r,j)=>[esc(r.label),quality(r.quality),'<input type="number" min="0" max="1000" step="1" id="medAstroWeight'+j+'" value="'+(astroWeights.get(r.id)??r.weight??1)+'" style="width:70px">']))+'<div id="medAstroScore"></div>';
      const update=()=>{clearOrganTransfer();try{const weighted=rows.map((r,j)=>({...r,weight:$("medAstroWeight"+j).valueAsNumber}));const result=medLillyR.score(weighted);weighted.forEach((r,j)=>{if(r.weight===(rows[j].weight??1))delete medPrefs.weights[method][r.id];else medPrefs.weights[method][r.id]=r.weight;});saveMedPrefs();$("medAstroScore").innerHTML=table(['Sıcak','Soğuk','Nemli','Kuru'],[[result.hot,result.cold,result.wet,result.dry]])+head('Matematiksel sınıf: '+result.result)+note('Dört klasik sınıfa matematiksel eşleme: '+medLillyR.historicalClass(result))+(()=>{const b=medLillyR.balanceReview(result);const fmt=x=>x===null?'Veri yok':(x>0?'+':'')+x.toFixed(1)+'%';return b?table(['Nitelik ekseni','Normalize fark'],[['Sıcak − soğuk',fmt(b.heat)],['Nemli − kuru',fmt(b.moisture)]])+note('Farkın işareti yalnızca matematiksel eğilimi gösterir. Lilly (III, s. 743–744), 7/6/6/7 örneğinde belirgin fazlalık saptamamış ve karma mizaç yorumu yapmıştır. Genel bir eşik tanımlamamıştır. Bu sonuç tıbbi teşhis değildir.'):'';})();$("medAstroProfile").textContent=(birthTimeUncertain(p.birthTimeStatus)?"Doğum saati doğrulanmamış; sonuç geçici. ":"")+(weighted.some((r,j)=>r.weight!==(rows[j].weight??1))?'Kullanıcı puanlaması':'Deneysel varsayılan puanlama');showTransfer(medTransfer20.transfer({method,rows:weighted,birthTime:medTransferStatus,lord:lord>=0?lord:null,lordMode:lord<0?'unselected':$("medLord").value==='auto'?'numeric-candidate':'manual',ascOrb:3.1}),shared,Object.fromEntries(rows.map(x=>[x.id,x.label])));}catch(e){$("medAstroScore").innerHTML=note('Geçersiz puan.');}};
      rows.forEach((_,j)=>$("medAstroWeight"+j).oninput=update);update();
    };
    $("medLord").onchange=()=>{medPrefs.lord=$("medLord").value;refreshMedCalc();};$("medOrb").onchange=refreshMedCalc;$("medExtended").onchange=()=>{medPrefs.extended=$("medExtended").checked;refreshMedCalc();};$("medAstroReset").onclick=()=>{medPrefs.weights[$("medOrb").value]={};refreshMedCalc();};refreshMedCalc();
    const refreshOpp=()=>{const r=medOpp[Number($("medOppSelect").value)];$("medOppResult").innerHTML=table(["İncelenen nitelikler","Tarihsel karşıt"],[[r[1],r[2]]]);};$("medOppSelect").onchange=refreshOpp;refreshOpp();
    const refreshShift=()=>{const r=medInterpret52.compareTemperamentShift($("medShiftFrom").value,$("medShiftTo").value);$("medShiftResult").innerHTML=r.available?table(['Eksen','Değişim'],[['Isı',esc(r.heat)],['Nem',esc(r.moisture)]])+note(esc(r.text))+note(esc(r.limit)):note(esc(r.text));};$("medShiftFrom").onchange=refreshShift;$("medShiftTo").onchange=refreshShift;refreshShift();
    const refreshShiftScores=()=>{const read=i=>Object.fromEntries(['hot','cold','wet','dry'].map((k,j)=>[k,$('medShiftScore'+i+j).valueAsNumber]));const r=medInterpret52.compareTemperamentScores(read(0),read(1));const fmt=v=>(v>0?'+':'')+v.toFixed(2).replace('.',',');$('medShiftScoreResult').innerHTML=r.available?note(esc(r.beforeClass+' → '+r.afterClass))+table(['Eksen','Başlangıç (%)','Sonraki (%)','Fark (yüzde puan)'],[['Isı',fmt(r.heat.before),fmt(r.heat.after),fmt(r.heat.delta)],['Nem',fmt(r.moisture.before),fmt(r.moisture.after),fmt(r.moisture.delta)]])+note(esc(r.heat.text+' '+r.moisture.text))+note(esc(r.text))+note(esc(r.limit)):note(esc(r.text));};for(let i=0;i<2;i++)for(let j=0;j<4;j++)$('medShiftScore'+i+j).oninput=refreshShiftScores;refreshShiftScores();

    const refreshFood=()=>{$("medFoodResults").innerHTML=medFoodTable($("medFoodSearch").value,$("medFoodCategory").value,$("medFoodQuality").value);};
    $("medFoodSearch").oninput=refreshFood;$("medFoodCategory").onchange=refreshFood;$("medFoodQuality").onchange=refreshFood;
    $("medLibrarySearch").oninput=()=>{$("medLibraryResults").innerHTML=medTable($("medLibrarySearch").value);const q=$("medLibrarySearch").value.trim().toLocaleLowerCase("tr");$("medRankResults").innerHTML=medRankTable(q);$("medAuditResults").innerHTML=medAuditTable(q);$("medNerveResults").innerHTML=medNerveTable(q);$("medNerveCanonIIIResults").innerHTML=medNerveCanonIIITable(q);$("medNerveParacelsusResults").innerHTML=medNerveParacelsusTable(q);$("medCirculationResults").innerHTML=medCirculationTable(q);$("medCanonResults").innerHTML=table(["Organ / doku","Isı niteliği","Nem niteliği","Kaynak"],medInterpret52.canonOrgans().rows.filter(r=>r[0].toLocaleLowerCase("tr").includes(q)).map(r=>r.map(esc)));};
    $("medGroupsApply").onclick=()=>{try{settingsStore.writeRaw("anMedVisible",JSON.stringify(medGroups.map((_,i)=>$("medGroup"+i).checked)));}catch(_){$("medStatus").textContent="Seçim kaydedilemedi.";return;}study();};
    const saveMed=v=>{anSessionMedGeometry={...v};study();};
    $("medApply").onclick=()=>{const aspect=$("medAspectOrb").valueAsNumber,midpoint=$("medMidOrb").valueAsNumber;if(!medValid(aspect)||!medValid(midpoint)){$("medStatus").textContent="0 ile 5 arasında geçerli bir değer girin.";return;}saveMed({aspect,midpoint});};
    $("medReset").onclick=()=>saveMed(medDefaults);
    $("medReportExport").onclick=()=>{
      const copy=$("out").cloneNode(true);
      copy.querySelectorAll("[data-med-panel]").forEach(el=>{el.hidden=false;el.style.display="";});
      copy.querySelectorAll("button,input,select,textarea").forEach(el=>el.remove());
      const report='<!doctype html><html lang="tr"><meta charset="utf-8"><title>Astro Nova Pro · Tarihsel çalışma</title><style>body{font:16px system-ui;max-width:1000px;margin:32px auto;padding:16px}table{border-collapse:collapse;width:100%}td,th{border:1px solid #ccc;padding:8px;text-align:left}.note{padding:12px;background:#eee}h2,h3{margin-top:24px}</style><h1>Astro Nova Pro · Medikal astroloji</h1><p>Motor: '+esc(eng[E2]||"Belirsiz")+' · Rapor oluşturma: '+esc(new Date().toISOString())+'</p>'+copy.innerHTML+'</html>';
      download("AstroNovaPro-medikal-tarihsel-rapor.html",report,"text/html;charset=utf-8");
    };workBindings();return;
  }
  if(page===74){html("out",head("Nihai kaynaklar")+sourceRegistryPanel());workBindings();$("out").onchange=null;$("out").onkeydown=null;return;}
  let afBind;
  let t2 = page, A2 = L(chartDisplayTimeFilter(charts[0][E2],p.birthTimeStatus)), B = L(charts[1][E2]), [J, T] = dates, asc = A2[29], F = birthTimeStatus(p.birthTimeStatus)==="Bilinmiyor"?null:lotSect(J,E2,+p.lon,+p.lat), day = F===1, ten = range(10), seven = range(7), all = range(17), N = names.slice(), X = A2.slice(), s2 = "", year = +p.transit.slice(-4), jan = (y) => Date.UTC(y, 0, 1) / 864e5 + 24405875e-1, op = (d) => pos(mod2(d)), dign = ["Yönetim", "Yücelim", "Üçlü", "Sınır", "Yüz"], combine = (a2, b, c) => mod2(a2 + b - c);
  try {
    function studyChart(module,extra={}){
      const input={J,T,engine:E2,h:p.h,z:p.z,node:p.node,lat:+p.lat,lon:+p.lon,birthTimeStatus:birthTimeStatus(p.birthTimeStatus),...extra};
      if(module===21||module===37||(module===66&&extra.panes.includes(5))){
        input.year=year;input.birthDate=p.date;
      }
      const result=studyResult(module,input,createEphemerisService(sw,p));
      const fallback=result.fallback?result:result.views?.find(v=>v.fallback);
      if(fallback)s2+=note(year+" içinde dönüş yok. Doğum gününe en yakın Güneş dönüşü · "+stampUTC(fallback.j)+" UTC");
      return result;
    }
    let ret = i=>studyChart(i===0?21:23).j, compare = function(V, name, mutual = false) {
      return head(esc(name)) + para(
        "Halkaları ⇄ ile değiştirin · çizgiler orb içindeki ana açılar"
      ) + studioStack([extendRing({name:([26,50,51].includes(page)?"1. Harita · "+relationshipPersonName(1):"Natal"),v:A2},J),extendRing({name,v:V},mutual?jd(cfg.bd??p.transit,cfg.bt??p.tt,cfg.bz??p.tz):null)],[0,1]) + table(
        [
          "Gösterge",
          "Natal",
          "İkinci konum",
          "Natal ev",
          ...mutual ? ["Diğer ev"] : [],
          "Natal açılar"
        ],
        [...all, 29, 30].map((i2) => [
          body(i2),
          pos(A2[i2]),
          pos(V[i2]),
          home(V[i2], A2),
          ...mutual ? [home(A2[i2], V)] : [],
          trig(V[i2], A2)
        ])
      );
    };
    appendLots(N, X, F);
    let lotNames = N.slice(31), lots = X.slice(31);
    const minorNames = [...builtNames, ...userBodies.map((v) => v.n)], minorVals = [17, 38].includes(t2) ? minorNames.map((_2, i2) => skyPoint(J, i2 + 17)?.[0] ?? null) : [], skyNames = names.slice(0, 17).concat(minorNames), skyBody = (i2) => i2 < 17 ? body(i2) : esc(skyNames[i2]);
    if ([1,2,41].includes(t2)) s2+=r33StarScreen(t2,J,T,A2,ten);
    if (t2 === 3) {
      const data=reportAntisciaData(studyResult(3,{positions:A2.slice(0,10)}),names);
      s2+=table(data.headers,data.rows.map(r=>[body(r.index),pos(r.longitude),pos(r.antiscia),pos(r.contra)]));
      activeFigurisReport={page:t2,tables:[{title:"Antisya",rows:[data.headers,...data.rows.map(r=>[r.name,...[r.longitude,r.antiscia,r.contra].map(x=>reportLongitudeText(x,signNames))])]}]};
    }
    if (t2 === 4 || t2 === 10) {
      const dec=ten.map(i=>at(J,i,2048)[1]),limit=sw.swe_calc_ut(J,-1,2)[0];
      const response=studyExecute({module:4,input:{declinations:dec,indices:ten,names:ten.map(i=>names[i]),limit,orb}});
      if(!response.success)throw Error(response.errors[0].message);
      const data=response.data;
      const headers=["Gezegen","Deklinasyon","Sınır"], pairHeaders=["A","B","Açı","Fark"];
      const value=r=>deg(r.value)+(r.value<0?" G":" K");
      s2+=para("Tarihin gerçek ekliptik eğikliği ±"+deg(limit))+table(headers,data.rows.map(r=>[body(r.index),value(r),r.outside?"<span class=red>Dışarıda</span>":"İçeride"]))+(t2===10?table(pairHeaders,data.pairs.map(r=>[body(r.i),body(r.j),r.type,deg(r.difference)]))+para(data.pairs.length+" eşleşme"):"");
      activeFigurisReport={page:t2,tables:[{title:"Deklinasyon",rows:[headers,...data.rows.map(r=>[r.name,value(r),r.outside?"Dışarıda":"İçeride"])]},...(t2===10?[{title:"Paralel",rows:[pairHeaders,...data.pairs.map(r=>[names[r.i],names[r.j],r.type,deg(r.difference)])]}]:[])]};
    }
    if (t2 === 5){
      const lunar=studyResult(5,{sun:A2[0],moon:A2[1],illumination:sw.swe_pheno_ut(J,1,E2?4:2)[1]});
      s2 += phase(A2[0], A2[1],lunar) + para(
        "Aydınlık oranı %" + lunar.illuminationPercent.toFixed(2) + " · 45° genişliğinde sekiz evre."
      ) + wheel(A2, [A2[1]], ["Ay"]);
    }
    if ([
      11,
      12,
      16,
      27,
      28,
      29,
      31,
      32,
      33,
      35
    ].includes(t2) && asc == null)
      throw Error("Yükselen bulunamadı. Ev sistemini kontrol edin.");
    if (t2 === 6) {
      s2 += head("Yedi Hermetik nokta · Paulus Alexandrinus")+para(F===null?"Gündüz/gece belirlenemedi; noktalar hesaplanmadı.":(F===1?"Gündüz":"Gece")+" haritası · Güneş’in gerçek ufuk yüksekliği. Paulus, Bölüm 23.");
      s2 += wheel(A2,lots,lotNames)+table(["Nokta","Boylam","Ev","Natal temaslar"],reportLotData({lots,names:lotNames,indices:lotDisplayIndices(lots.length),chart:A2},home,trig).map(r=>[esc(r.name),pos(lots[r.index]),r.house??"—",r.contacts??"—"]));
    }
    if (t2 === 7) {
      s2 += note("Kişisel formüller standart Hermetik noktalardan ayrıdır; kullanıcı tanımlıdır ve kaynak doğrulaması yapılmış sayılmaz.")+formulaView(N,X);
      if(lotDisplayIndices(lots.length,"personal").length)s2+=head("Kişisel noktaların haritası")+wheel(A2,lots,lotNames);
    }
    if (t2 === 8 || t2 === 9) {
      const result=studyResult(t2,{J,engine:E2,h:p.h,z:p.z,node:p.node,lat:+p.lat,lon:+p.lon,
        birthTimeStatus:birthTimeStatus(p.birthTimeStatus)},createEphemerisService(sw,p));
      s2+=table(["Nokta",...result.columns],result.rows.map(r=>[body(r.index),...r.values.map(x=>pos(x))]));
    }
    if ([11, 12, 16].includes(t2)) {
      let tally = function(labels, vals) {
        let totals = vals.map((x) => x.length);
        return table(
          ["Grup", "Puan", "Kaynak", "Dağılım"],
          vals.map((o2, i2) => [
            labels[i2],
            o2.length + bar(o2.length / b.length * 100),
            o2.map((i3) => names[i3]).join(", ") || "—",
            !o2.length ? "Eksik" : o2.length === Math.max(...totals) ? "Baskın" : o2.length === Math.min(...totals) ? "En düşük" : ""
          ])
        );
      };
      const synthesis=t2===16?studyResult(16,{positions:A2.slice(0,cfg.synth?7:2),asc:A2[29],model:cfg.synth?1:0}):null;
      let e3 = ["Ateş" , "Toprak", "Hava", "Su"], m = ["Öncü", "Sabit", "Değişken"], b = synthesis ? synthesis.indices : t2 === 12 ? cfg.temper ? [29, 1, rulers[sign(asc)], 0, ...range(5, 2)] : [29, 1, rulers[sign(asc)], 0] : ten, counts = (n2) => range(n2).map((k) => b.filter((i2) => sign(A2[i2]) % n2 === k)), u = synthesis?.elements??counts(4), v = synthesis?.modalities??counts(3);
      if (t2 === 11)
        s2 += para("Güneş–Plüton, her gök cismi bir puan.") + tally(e3, u) + tally(m, v);
      if (t2 === 12) {
        s2 += choose("temper", "Mizaç modeli", ["Dört gösterge", "Dört gösterge + Merkür–Satürn"]) + table(["Gösterge", "Burç", "Sıcaklık", "Nem"], b.map((i2) => [body(i2), S2(A2[i2]), sign(A2[i2]) % 2 ? "Soğuk" : "Sıcak", sign(A2[i2]) % 4 < 2 ? "Kuru" : "Nemli"]));
        let traits = [
          "Sıcak / kuru",
          "Soğuk / kuru",
          "Sıcak / nemli",
          "Soğuk / nemli"
        ];
        s2 += para(
          "Temel dört gösterge · ASC, Ay, yükselen yöneticisi ve Güneş. Aynı gezegen farklı rollerde puan alabilir. Mevsim ve faz düzeltmesi yok."
        ) + tally(
          ["Safravi", "Sevdavi", "Kanlı", "Balgamî"].map(
            (x, i2) => x + " · " + traits[i2]
          ),
          u
        ) + para(
          "Sıcak " + (u[0].length + u[2].length) + " · Soğuk " + (u[1].length + u[3].length) + " · Kuru " + (u[0].length + u[1].length) + " · Nemli " + (u[2].length + u[3].length)
        ) + para(
          "Safravi harekete, sevdavi planlamaya, kanlı sosyal etkileşime, balgamî istikrara yönelimi simgeler."
        );
      }
      if (t2 === 16) {
        s2 += choose("synth", "Sentez modeli", ["Güneş, Ay ve ASC", "Yedi klasik gezegen ve ASC"]);

        s2 += para(
          "Seçilen göstergeler için her element ve nitelik eşleşmesi +1. En yüksek puan sentezi, karşı burç gölgeyi temsil eder. Bu bir yorum modelidir."
        ) + table(
          ["Sentez", "Gölge", "Puan"],
          synthesis.winners.map(r=>[signNames[r.sign],signNames[r.shadow],r.score])
        ) + tally(e3, u) + tally(m, v);
      }
    }
    if (t2 >= 13 && t2 <= 15) {
      if(F===null)throw Error("Gündüz/gece belirlenemedi; sekt asaletleri hesaplanamaz.");
      const tripMode=[0,1,2,3].includes(cfg.tripMode)?cfg.tripMode:0;
      const tripLabels=["Dorotheus · sekt ana yöneticisi","Dorotheus · üç yönetici (her biri tam puan)","Ptolemaios · ana yönetici (su: Mars)","Ptolemaios · su: Mars + sekt ortağı"];
      const dignities=x=>classicalDignities(x,F,tripMode);
      s2+=box(choose("tripMode","Üçlü yöneticilik modeli",tripLabels,tripMode));
      if(!classicalWeights(weights,5))throw Error("Geçersiz asalet puanları; 0–99 tam sayı gerekir.");
      let receptions = [];
      for (let i2 of seven)
        for (let j of seven)
          if (j > i2) {
            let roles = (i3, j2) => dign.filter((_2, k) => dignities(A2[i3])?.[k].includes(j2)).join(", "), u = roles(i2, j), v = roles(j, i2);
            if (u && v) receptions.push([body(i2), body(j), u, v]);
          }
      if (t2 === 15)
        s2 += table(
          ["A", "B", "A, B’nin asaletinde", "B, A’nın asaletinde"],
          receptions
        ) + para(receptions.length + " karşılıklı ağırlama · açı şartı aranmaz." ) + (A2.slice(0,7).every(uValid)?"":note("Eksik gezegen konumu; ağırlama listesi kısmi."));
      else {
        const syzygy=prenatalLunarPhase(J,[0,180],long,scan);
        const z=syzygy?.t;
        N.push("SZGY"); X.push(syzygy?.moon??null);
        if(cfg.single===34)cfg.single=29;
        const lotOptions=N.slice();delete lotOptions[34];
        const idx=Number.isInteger(cfg.single)&&cfg.single>=0&&cfg.single<N.length?cfg.single:0;
        const syz=X.length-1;
        const list=[0,1,29,31,...(sz?[syz]:[])];
        const label=i2=>i2===syz?"Syzygy":i2===31?"Şans Noktası":N[i2];
        const valid=i2=>i2!=null&&uValid(X[i2]);
        const score=i2=>classicalDignityScore(X[i2],F,tripMode,weights);
        const winners = classicalWinners;
        const win = (xs) => winners(xs).map((i2) => names[i2]).join(" • ") || "Pozitif puan yok";
        const full = cfg.bonus !== 0;
        const bonus = cfg.afBonus || classicalDefaultBonus();
        if(!classicalWeights(bonus,14))throw Error("Geçersiz ev/gün/saat puanları; 0–99 tam sayı gerekir.");
        const titlesAF = ["Yönetici", "Yücelim", "Üçlü yönetici", "Terim (sınır)", "Dekan (yüz)"];
        const key2 = JSON.stringify([J,p.lat,p.lon,p.h,p.z,p.node,p.engine,p.birthTimeStatus,A2,F,tripMode,weights,bonus,!!sz,full]);
        if (cfg.afKey !== key2) {
          cfg.afKey = key2;
          cfg.afCells = {};
          cfg.afMode = 0;
        }
        const manual=cfg.afMode===1,edits=cfg.afCells&&typeof cfg.afCells==="object"?cfg.afCells:(cfg.afCells={});
        const rows = [], missing = [];
        const add = (id, name, position, auto, why) => {
          if (!auto) missing.push(name);
          rows.push({ id, name, position, auto, why });
        };
        for (const i2 of list) {
          const ok = valid(i2);
          add("p" + i2, label(i2), ok ? classicalPosition(X[i2]) : "Eksik", ok ? score(i2) : null, (k) => titlesAF.flatMap((t3, j) => dignities(X[i2])?.[j].includes(k) ? [t3 + " +" + weights[j]] : []).join(" · ") || "Bu derecede puan veren asalet yok.");
        }
        if (full) {
          const hp=classicalHousePoints(A2,bonus),hours=birthHour(J);
          add("ev","Ev puanı","",hp?.points??null,k=>hp.houses[k]+". ev · "+hp.points[k]+" puan");
          for (const [id, n2, k, w] of [["gun", "Gün", hours?.lord, 12], ["saat", "Saat", hours?.ruler, 13]]) {
            const ok = seven.includes(k);
            add(id, ok ? n2 + " · " + names[k] : n2, ok && w === 13 ? hours.hour + 1 + ". saat" : "", classicalRulerPoints(k,bonus[w]), () => n2 + " yöneticisi " + names[k] + " · +" + bonus[w]);
          }
        }
        const matrix=classicalMatrixTotals(rows,edits,manual),tot=matrix.totals,changes=[];
        const cells = rows.map((r2,ri) => [esc(r2.name) + (r2.position ? "<br><small>" + r2.position + "</small>" : ""), ...seven.map((k) => {
          const id = r2.id + "_" + k, custom2 = manual && Object.hasOwn(edits, id);
          const base = r2.auto?.[k], v = matrix.values[ri][k];
          if (custom2) changes.push(r2.name + " / " + names[k] + " · " + (base ?? "eksik") + " → " + v);
          const desc = r2.name + " · " + names[k];
          return '<button type=button class="afCell' + (custom2 ? " afOverride" : "") + '" data-af="' + id + '" aria-label="' + esc(desc + " · " + (v ?? "Eksik")) + '">' + (v ?? "—") + "</button>";
        })]);
        const best=matrix.complete?winners(tot):[];
        const headers = seven.map((i2) => '<span class=afPlanet style="color:' + colors[i2] + '">' + glyph[i2] + "︎</span> " + names[i2]);
        const core = weights.concat(bonus);
        const params = titlesAF.concat(range(12).map((i2) => i2 + 1 + ". ev"), ["Gün", "Saat"]);
        const fieldAF = (i2) => "<label>" + params[i2] + '<input type=number min=0 max=99 step=1 required data-afweight="' + i2 + '" value="' + core[i2] + '"></label>';
        s2 += box(choose("bonus", "Figuris yöntemi", ["Temel asaletler", "Asalet + ev + gün + saat (uygulama modeli)"], 1) + choose("afMode", "Puanlama", ["Otomatik", "Manuel düzeltme"]) + "<label><input type=checkbox id=sz " + (sz ? "checked" : "") + "> Syzygy dahil</label>");
        s2 += "<div class=afResult><small>ALMUTEN FIGURIS · " + (manual ? "MANUEL" : "OTOMATİK") + (!matrix.complete ? " · EKSİK VERİ" : "") + (!sz?" · 4 NOKTA":"") + (birthTimeStatus(p.birthTimeStatus)!=="Biliniyor"?" · VARSAYIMSAL":"") + "</small><h3>" + (matrix.complete?win(tot)+" · "+Math.max(...tot)+" puan":"Almuten belirlenemedi")+"</h3>" + (best.length > 1 ? "Eşit puanlı gezegenler" : "") + "</div>";
        if(!matrix.complete)s2+=note("Eksik veya geçersiz veri"+(missing.length?" · "+missing.join(", "):"")+". Kısmi toplamdan kazanan belirlenmez; manuel giriş eksik astronomik veriyi doğrulamaz.");
        s2 += para("Puanın kaynağını görmek için hücreye dokunun. Hesaplama modeli veya ağırlıklar değişirse önceki manuel hücre düzeltmeleri sıfırlanır." + (manual ? " Düzeltilen puanlar turuncu gösterilir." : ""));
        s2 += "<div id=figuris class=afMatrix>" + table(["Gösterge / derece", ...headers], [...cells, [matrix.complete?"Toplam":"Kısmi toplam", ...tot.map((v, k) => best.includes(k) ? "<b class=afBest>" + v + "</b>" : v)]]) + "</div>";
        if (changes.length) s2 += para("Manuel değişiklikler · " + changes.join(" | "));
        if (Object.keys(edits).length) s2 += button("afClear", "Manuel puanları temizle");
        s2 += "<details class=afParams><summary>Asalet, ev, gün ve saat puanları</summary><div class=afGrid>" + range(5).map(fieldAF).join("") + "</div><div class=afGrid>" + range(14, 5).map(fieldAF).join("") + "</div>" + box(button("afApply", "Puanları uygula") + button("afDefault", "İbn Ezra ev puanlarına dön")) + "</details>";
        s2 += para("Yönetici / Yücelim / Üçlü / Terim / Dekan · " + weights.join(" / ") + (full ? " · Evler 1–12 · " + bonus.slice(0, 12).join(", ") + " · Gün +" + bonus[12] + " · Saat +" + bonus[13] : ""));
        s2+=para((day?"Gündüz":"Gece")+" haritası · Mısır sınırları, Kalde yüzleri · "+tripLabels[tripMode]+". Sekt: Güneş merkezinin gerçek yüksekliği ≥0° ise gündüz. Gün ve gezegen saati, yerel görünür gün doğumunda başlar. Ev puanı seçili ev sisteminde boylamla (5° kuralı yok).");
        s2+=para("Syzygy: doğumdan kesin önceki son yeniay/dolunayın Ay boylamı · "+(syzygy?(syzygy.phase===0?"Yeniay":"Dolunay")+" · "+stampUTC(z)+" UTC · "+classicalPosition(syzygy.moon):"Eksik")+". Asalet hesabı tam boylamla; konum gösterimi saniyeye aşağı kesilir.");
        s2+=note("İbn Ezra kaynaklı beş nokta ve asalet/ev puanları; tam tarihsel yeniden üretim değildir (dış gezegenlerin Güneş fazı ek puanları dahil değildir). İbn Ezra ev puanlarında 8. ev +5, 9. ev +4. Üçlü model ve puan ayarları seçime bağlıdır."+(!sz?" Syzygy dışarıda: dört noktalı özel model.":""));

        const detail2 = (i2) => valid(i2) ? [classicalPosition(X[i2]), ...dignities(X[i2]).map(ks=>ks.map(k=>names[k]).join(" / ")||"—"), win(score(i2)), Math.max(...score(i2))] : Array(8).fill("—");
        const cols = ["Konum", ...dign, "Almuten", "Puan"];
        s2 += head("Nokta Almuten’i") + para("Nokta ve ev tablolarında yalnızca temel asaletler kullanılır. Manuel puanlar Figuris tablosuna özeldir.") + box(choose("single", "Gösterge", lotOptions, idx));
        const point=valid(idx)?detail2(idx):null, pointScores=point?score(idx):null;
        const houses=range(12).map(i2=>[i2+1+". ev",...detail2(17+i2)]), dignityRows=list.map(i2=>[label(i2),...detail2(i2)]);
        activeFigurisReport={page:t2,tables:reportFiguris({rows,matrix,planets:names.slice(0,7),columns:cols,point,pointScores,houses,dignities:dignityRows})};
        if (point) s2 += table(cols, [point]) + table(names.slice(0, 7), [pointScores]);
        else s2 += note("Konum eksik");
        s2 += head("12 evin Almuten’i") + "<div class=afHouses>" + table(["Ev", ...cols], houses) + "</div>";
        s2 += head("Asalet dökümü") + table(["Gösterge", ...cols], dignityRows);
        afBind = () => {
          const refresh = () => {
            const x = $("figuris").querySelector(".scroll").scrollLeft;
            study();
            $("figuris").querySelector(".scroll").scrollLeft = x;
          };
          $("figuris").onclick = (e3) => {
            const b = e3.target.closest("[data-af]");
            if (!b) return;
            const id = b.dataset.af, [tag, k] = id.split("_"), r2 = rows.find((a2) => a2.id === tag), idx2 = +k, base = r2.auto?.[idx2];
            show(r2.name + " · " + names[idx2], para(r2.position) + para(r2.auto ? r2.why(idx2) : "Kaynak veri eksik.") + head("Otomatik puan · " + (base ?? "—")) + (manual ? '<label>Manuel puan<input id=afValue type=number min=0 max=999 step=1 required value="' + (edits[id] ?? base ?? "") + '"></label>' + box(button("afSave", "Uygula") + button("afUndo", "Otomatiğe dön")) : para("Puanı değiştirmek için Manuel düzeltme seçin.")));
            if (manual) {
              $("afSave").onclick = () => {
                if (!$("afValue").reportValidity()) return;
                edits[id] = +$("afValue").value;
                close();
                refresh();
              };
              $("afUndo").onclick = () => {
                delete edits[id];
                close();
                refresh();
              };
            }
          };
          if ($("afClear")) $("afClear").onclick = () => {
            cfg.afCells = {};
            refresh();
          };
          $("afApply").onclick = () => {
            const inputs = [...$("out").querySelectorAll("[data-afweight]")];
            if (inputs.some((el) => !el.reportValidity())) return;
            weights = inputs.slice(0, 5).map((el) => +el.value);
            cfg.afBonus = inputs.slice(5).map((el) => +el.value);
            refresh();
          };
          $("afDefault").onclick = () => {
            weights = [5, 4, 3, 2, 1];
            delete cfg.afBonus;
            refresh();
          };
        };
      }
    }
    if (t2 === 17) {
      s2 += uranian(A2, B, J, T, N, X, minorNames, minorVals);
      const d = scales[cfg.dial] || 90;
      s2 += head("Kadran temasları · " + d + "°") + choose("dialFocus", "Natal odak", names.slice(0, 11)) + table(["Transit", "Kadran konumu", "En kısa fark", "Durum"], reportDialContacts({natal:A2,transit:B,focus:cfg.dialFocus||0,period:d,orb},mod2).map(r=>[body(r.index),deg(r.longitude),(r.difference<0?"−":"+")+deg(r.difference),r.within?"Orb içinde":"—"]));
    }
    let progress = secondaryProgressDate(J,T), arc = () => solarArcSigned(A2[0],long(progress, 0)), shift = (v, k) => solarArcShift(v,k);
    if (t2 === 18) {
      s2 += box(
        inp("eYear", "Başlangıç yılı", year) + choose("eSpan", "Süre", ["1 yıl", "2 yıl", "3 yıl"])
      );
      year = Number(cfg.eYear ?? year);
      if (!Number.isInteger(year) || year < 1801 || year > 2398)
        throw Error("1801–2398 arası bir yıl girin");
      let rows = [];
      for (let k of [0, 1]) {
        let x = jan(year);
        for (let n2 = 0; n2 < 24; n2++) {
          let eclipse = k ? sw.swe_lun_eclipse_when(x, E2 ? 4 : 2, 0, false) : sw.swe_sol_eclipse_when_glob(x, E2 ? 4 : 2, 0, false), j = eclipse[0];
          if (j >= jan(Math.min(2399, year + 1 + (cfg.eSpan || 0)))) break;
          let v = long(j, k), type = eclipse.flags;
          rows.push([
            j,
            (k ? "Ay" : "Güneş") + " · " + (type & 32 ? "Hibrit" : type & 4 ? "Tam" : type & 8 ? "Halkalı" : type & 16 ? "Parçalı" : type & 64 ? "Yarı gölgeli" : "Belirsiz"),
            v,
            home(v, A2),
            trig(v, A2)
          ]);
          x = j + 10;
        }
      }
      rows.sort((a2, b) => a2[0] - b[0]);
      s2 += para(
        year + "–" + Math.min(2398, year + (cfg.eSpan || 0)) + " · küresel maksimum anı. Yerel görünürlük aşağıdaki ayrı tablodadır."
      ) + wheel(
        A2,
        rows.map((r2) => r2[2]),
        rows
      ) + table(
        ["No", "UTC", "Tutulma", "Boylam", "Ev", "Temas"],
        rows.map(([j, n2, v, h2, l2], i2) => [
          i2 + 1,
          '<button data-time="' + j + '">' + stampUTC(j) + "</button>",
          n2,
          pos(v),
          h2,
          l2
        ])
      );
    }
    if (t2 === 18) {
      const hits = localEclipses(sw, jan(year), jan(Math.min(2399, year + 1 + (cfg.eSpan || 0))), E2 ? 4 : 2, +p.lon, +p.lat);
      s2 += head("Yerel tutulmalar · " + esc(p.place)) + para(hits.length + " görünür olay · deniz seviyesi, engelsiz ufuk. Güneş için çap oranı, Ay için gölge büyüklüğü. Görünür aralık doğuş veya batışla sınırlanabilir.") + table(["Tür", "Başlangıç UTC", "Yerel maksimum UTC", "Bitiş UTC", "Büyüklük", "Yükseklik", "Natal ev", "Temas"], hits.map((v) => [v.lunar ? v.pen ? "Ay · yarı gölge" : "Ay" : "Güneş", v.first ? stampUTC(v.first) : "—", '<button data-time="' + v.j + '">' + stampUTC(v.j) + "</button>", v.last ? stampUTC(v.last) : "—", v.mag.toFixed(4), v.alt.toFixed(2) + "°", home(long(v.j, +v.lunar), A2), trig(long(v.j, +v.lunar), A2)]));
    }
    if ([19, 20, 39, 42].includes(t2)) {
      let start = cfg.now && t2 === 19 ? 24405875e-1 + Date.now() / 864e5 : T, V = t2===39?null:L(calc(start, E2)), cnt = [7, 30, 90][cfg.period || 0], rows = [];
      s2 += box(
        (t2 === 19 ? choose("now", "Gökyüzü", ["Transit tarihi", "Şimdi"]) : "") + (t2===42?"":choose("period", "Aralık", ["7 gün", "30 gün", "90 gün"]))
      ) + para(stampUTC(start) + " UTC · " + esc(p.place));
      if (t2 === 20) s2 += compare(V, "Transit");
      if (t2 === 42)
        s2 += inp("question", "Soru", "") + head(esc(cfg.question || "Soru anı")) + para(
          "Transit tarihi, saati ve seçilen konum kullanılır. Yedi klasik gezegen ve ana açılar; geometrik temas ve burç sürekliliği ayrıdır."
        ) + wheel(V);
      if (t2 === 19)
        s2 += wheel(V) + table(
          ["Gezegen", "Konum", "Hız °/gün"],
          ten.map((i2) => [
            body(i2),
            pos(V[i2]),
            point(start, i2, E2)[1].toFixed(5)
          ])
        );
      if (t2 === 39)
        s2 += table(
          ["UTC", ...ten.map((i2) => names[i2])],
          studyResult(39,{start,count:cnt,ids:ten,engine:E2,z:p.z,node:p.node},createEphemerisService(sw,p)).map(r=>[stampUTC(r.j),...r.points.map(({x,v})=>pos(x)+(v<0?" ℞":""))])
        );
      if(t2===19||t2===42){
        const pol=t2===42?(cfg.horaryOrb??1):0;
        if(t2===42)s2+=choose("horaryOrb","Açı orb politikası",["Genel sabit orb","Lilly · dar (s.107/110)","Lilly · geniş (s.107)"],1);
        s2+=r29AspectScreen(start,t2===42?seven:ten,pol,orb,(t,i)=>precisionPoint(t,i,E2));
      }
      if (t2 === 42) {
        if(!seven.every(i=>r29Valid(V[i])))throw Error("Klasik gezegen verisi eksik; horary hesaplanmadı.");
        s2 += choose(
          "questionHouse",
          "Soru evi",
          range(12, 1).map((x) => x + ". ev"),
          6
        );
        if (V[17] != null) {
          const solar = horarySolarRows(V,seven,r29Valid,sign,diff).map(r=>[body(r.i),deg(r.sep),r.status]);
          s2 += head("Güneş yakınlığı") + para("Boylam farkı · 17′ cazimi, aynı burçta <8°30′ yanıklık (Lilly s.113), 17° ışın altı. Enlem ve diğer hüküm koşulları ayrıca incelenir.") + table(["Cisim", "Uzaklık", "Durum"], solar);
          let a2 = rulers[sign(V[17])], b = rulers[sign(V[17 + (cfg.questionHouse ?? 6)])];
          s2 += table(
            ["Rol", "Yönetici", "Konum", "Ev"],
            [
              ["Soran", body(a2), pos(V[a2]), home(V[a2], V)],
              ["Konu", body(b), pos(V[b]), home(V[b], V)]
            ]
          ) + para(
            a2 === b ? "İki evin yöneticisi ortak." : aspect(V[a2], V[b]) || "Orb içinde ana açı yok."
          );
        }
        if(r29Valid(V[17])&&r29Valid(V[17+(cfg.questionHouse??6)])){
          const a2=rulers[sign(V[17])],b=rulers[sign(V[17+(cfg.questionHouse??6)])];
          s2+=r30HoraryScreen(T,E2,a2,b,cfg.horaryOrb??1,orb);
        }else s2+=note("Geçerli soru evi ve ASC gerekli; Horary zinciri hesaplanmadı.");
        s2 += head("Temel asaletler · burç ve yücelim") + table(["Gezegen", "Yöneticisi", "Yücelim yöneticisi"], seven.map((i2) => [body(i2), body(rulers[sign(V[i2])]), names[[0, 1, -1, 5, -1, 2, 6, -1, -1, 4, -1, 3][sign(V[i2])]] || "—"]));
        s2+=r29VocScreen(T,E2)+r30MoonOrbScreen(T,E2,cfg.horaryOrb??1)+r29LillyScreen(T,E2,cfg.horaryOrb??1);
        let rec = [];
        for (let i2 of seven)
          for (let j of seven)
            if (i2 < j && rulers[sign(V[i2])] === j && rulers[sign(V[j])] === i2)
              rec.push([body(i2), body(j)]);
        s2 += head("Yönetim resepsiyonu · " + rec.length) + table(["A", "B"], rec);
      } else {
        if(t2===19||t2===20){
          const opts = [...names.slice(0, 11), "On gezegen"];
          s2 += box(choose("tr", "Kesin temas gezegeni", opts) + choose("interval", "Adım", ["3 saat", "1 saat", "15 dakika"]) + choose("trSet", "Açı seçimi", ["Ana", "Ana ve minör", "Uranyen · 22,5° katları"]) + (t2 === 20 ? choose("trCusps", "Natal hedefler", ["Gezegenler, düğüm, eksenler", "12 ev başlangıcı"]) : ""));
          const input={start,days:cnt,engine:E2,z:p.z,node:p.node,mover:cfg.tr||0,
            stepHours:[3,1,.25][cfg.interval||0],aspectSet:cfg.trSet||0,
            ...(t2===20?{natal:studyPoints(A2.slice(0,31)),birthTimeStatus:birthTimeStatus(p.birthTimeStatus),targetHouses:!!cfg.trCusps}:{})};
          const result=studyExecute({module:t2,input},createEphemerisService(sw,p));
          if(!result.success)throw Error(result.errors[0].message);
          for(const w of result.warnings){
            const message={
              HOUSE_MISSING:"Natal ev başlangıçları eksik veya geçersiz; ev girişleri hesaplanmadı.",
              STATION_MISSING:"Durağan nokta taraması eksik · "+names[w.body],
              TARGET_MISSING:"Eksik natal hedef · "+names[w.target],
              NODE_BLOCKED:"Moshier gerçek düğümü kesin temas taramasında kullanılamaz.",
              BOUNDARY_ERROR:"Geçiş taraması eksik · "+names[w.body]+" · "+w.message,
              CONTACT_ERROR:"Kesin temas taraması eksik · "+names[w.body]+" / "+names[w.target]+" · "+w.message
            }[w.code];
            s2+=note(esc(message||w.code));
          }
          for(const h of result.data.events){
            const label=h.type==="contact"?(t2===20?"Natal ":"Gökyüzü ")+names[h.target]+" · "+Math.abs(h.angle)+"° · "+pos(h.longitude):
              h.type==="sign"?signNames[h.index]+" burcuna giriş":h.type==="house"?h.index+". natal eve giriş":h.retro?"Retro başlangıcı":"İleri dönüş";
            rows.push([h.t,body(h.body),label,h.window??null]);
          }
        }
        s2 += head("Olaylar · " + rows.length) + table(
          ["UTC", "Gösterge", "Olay"],
          rows.sort((a2, b) => a2[0] - b[0]).map(([j,b,description,window]) => [window?stationWindowText(window):'<button data-time="' + j + '">' + stampUTC(j) + "</button>",b,description])
        ) + para(
          "R24: Burç/ev girişleri ve durağan noktalar 6 saatlik ana adımın 1/256’sıyla, kesin temaslar seçilen adımın 1/256’sıyla taranır. Başlangıç dahil, bitiş hariç. Alt örnekten kısa dönüşler kesin olarak garanti edilmez. UTC saatine basarak transit haritasını açın." + (p.engine==="Moshier"?" Moshier Plüton durağan anı için sayısal geçiş aralığı gösterilir; diğer hassas olaylar için Swiss Ephemeris önerilir.":"")
        );
      }
    }
    if (t2 === 21 || t2 === 23) {
      if (t2 === 21) {
        s2 += inp("srYear", "Dönüş yılı", year);
        year = Number(cfg.srYear ?? year);
        if (!Number.isInteger(year) || year < 1801 || year > 2398)
          throw Error("1801–2398 arası bir yıl girin");
      }
      const {j,positions}=studyChart(t2);
      s2 += para(
        t2 === 21 ? "Güneş dönüşü · hedef yıl " + year : "Transit anından sonraki ilk Ay dönüşü"
      ) + compare(positions, stampUTC(j) + " UTC · " + p.place);
    }
    if (t2 === 22) {
      const a=arc();
      if(!Number.isFinite(a))throw Error("Güneş yayı hesaplanamadı.");
      const rows=kind=>lotSolarArcRows(lots,lotNames,lotDisplayIndices(lots.length,kind),a,esc,op,x=>trig(x,A2));
      s2+=compare(shift(A2,a),"Güneş yayı "+a.toFixed(6)+"°")+table(["Nokta","Yönelim","Natal temaslar"],rows("standard"));
      if(lotDisplayIndices(lots.length,"personal").length)s2+=head("Kişisel formüller · Güneş yayı")+table(["Kişisel nokta","Yönelim","Natal temaslar"],rows("personal"));
    }
    if (t2 === 24 || t2 === 25) {
      s2 += box(
        choose("ageMode", "Hedef", ["Transit tarihi", "Yaş"]) + (cfg.ageMode ? inp("age", "Yaş", "30") : "")
      );
      const {j,years:years2,positions:v}=studyChart(t2,{
        ...(cfg.ageMode?{age:Number(String(cfg.age??"30").replace(",","."))}:{}),
        ...(t2===25?{minorMonth:!!cfg.minorMonth}:{})
      });
      if (t2 === 25) s2 += choose("minorMonth", "Ay ölçeği", ["Yıldız ayı", "Sinodik ay · deneysel"]);
      s2 += para(
        "Bir tropik yıl = " + (t2 === 24 ? "1 gün" : cfg.minorMonth ? "29,530589 gün (sinodik ay)" : "27,321661 gün (yıldız ayı)") + " · hedef " + (cfg.ageMode ? years2 + " yaş" : p.transit)
      ) + phase(v[0], v[1]) + compare(v, stampUTC(j) + " UTC");
    }
    if (t2 === 26) {
      s2 += partnerFields();
      let la = +(cfg.bl ?? p.lat), lo = +(cfg.bo ?? p.lon);
      if (!(Math.abs(la) < 90 && Math.abs(lo) <= 180))
        throw Error("Koordinat geçersiz");
      let V = L(calc(jd(cfg.bd ?? p.transit, cfg.bt ?? p.tt, cfg.bz ?? p.tz), E2, {...p, lat:la, lon:lo}));
      const [ua,ub]=relationshipTimeFlags(), RA=relationshipTimeFilter(A2,ua); V=relationshipTimeFilter(V,ub);
      if(ua||ub)s2+=note("Doğum saati güvenilir değil: ilgili evler ve eksenler dışlandı; gezegen konumları ve zamanlama yaklaşık.");
      s2 += compare(V, "2. Harita · "+relationshipPersonName(2), true) + relationshipTable(RA, V) + contactCosmogramTable(RA,V,T,E2,J,jd(cfg.bd ?? p.transit, cfg.bt ?? p.tt, cfg.bz ?? p.tz)) + relationshipUranianTable(RA,V,J,jd(cfg.bd ?? p.transit, cfg.bt ?? p.tt, cfg.bz ?? p.tz),E2) + relationshipMinorTable(RA,V,J,jd(cfg.bd ?? p.transit, cfg.bt ?? p.tt, cfg.bz ?? p.tz)) + head("1. Harita · "+esc(relationshipPersonName(1))+" · öngörü") + relationshipForecast(RA,T,E2,J) + head("2. Harita · "+esc(relationshipPersonName(2))+" · öngörü") + relationshipForecast(V,T,E2,jd(cfg.bd ?? p.transit, cfg.bt ?? p.tt, cfg.bz ?? p.tz),false)
    }
    if (t2 === 27){
      const v=studyResult(27,{positions:studyPoints(A2)});
      s2 += compare(v, "Kuzey düğümü 0° Koç · " + p.node) + astroPair(A2,v);
    }
    if(t2>=28&&t2<=36)s2+=r34VedicScreen(t2,J,T);
    if (t2 === 37) {
      const result=studyChart(37),views=result.views.map(layer=>layer.positions);
      const sr=result.views[4].j,lr=result.views[5].j;
      s2 += studioStack(views.map((v, j) => ({ v, name: ["Natal", "Transit", "Progres (İkincil İlerletim)", "Solar Arc", "Güneş dönüşü", "Ay dönüşü", "Drakonik"][j] })), [0, 2, 1]);
      s2 += para(
        "Güneş dönüşü " + stampUTC(sr) + " · Ay dönüşü " + stampUTC(lr) + " UTC"
      ) + table(
        [
          "Gösterge",
          "Natal",
          "Transit",
          "Progres (İkincil İlerletim)",
          "Solar Arc",
          "Solar Return",
          "Lunar Return",
          "Drakonik"
        ],
        result.rows.map(r=>[body(r.index),...r.values.map(x=>pos(x))])
      );
    }
    if (t2 === 38) {
      let cat = [
        ten,
        range(6, 11).concat(range(minorVals.length, N.length + 16)),
        lotDisplayIndices(lots.length).map(i=>31+i),
        range(16, N.length),
        [10, 29, 30],
        range(12, 17),lotDisplayIndices(lots.length,"personal").map(i=>31+i)
      ], list = [...behen, "Fomalhaut"], values = X.concat(list.map(star), minorVals), labels = N.concat(
        list,
        minorNames.map((n2) => n2 + " (cisim)")
      ), types = ["Gezegen", "Küçük cisim", "Hermetik nokta", "Yıldız", "Düğüm ve eksenler", "Ev başlangıçları","Kişisel formül"], allowed = [0, 60, 90, 120, 180, 30, 45, 72, 135, 144, 150], rows = [];
      s2 += box(
        choose("aspectBand", "Orb sınırı", ["Genel orb", "En fazla 0,5°", "En fazla 1°", "En fazla 2°"]) + choose("g1", "A", types) + choose("g2", "B", types, 3) + choose("asp", "Açı", ["Ana", ...allowed.map((a2) => a2 + "°"), "Ana ve minör"])
      );
      const first=cfg.g1||0,second=cfg.g2??3;
      const left=cat[first],right=cat[second];
      if(left.length&&right.length){
        const hits=studyResult(38,{positions:studyPoints(values),left,...(first===second?{}:{right}),
          angles:cfg.asp===12?allowed:cfg.asp?[allowed[cfg.asp-1]]:allowed.slice(0,5),
          orb:Math.min(orb,[orb,0.5,1,2][cfg.aspectBand||0])});
        for(const {i,j,angle,difference} of hits)
          rows.push([esc(labels[i]),pos(values[i]),esc(labels[j]),pos(values[j]),angle+"° ± "+deg(difference)]);
      }
      s2 += para(
        rows.length + " eşleşme · yıldız grubu 15 Behennyan ve Fomalhaut. Eksik küçük cisim sayısı: " + minorVals.filter((x) => x == null).length + "."
      ) + table(["A", "Konum", "B", "Konum", "Açı"], rows);
    }
    if (t2 === 40) {
      s2 += head("Küçük cisim kataloğu · " + (88 + userBodies.length) + " · 88 yerleşik") + para(
        "Ek Swiss .se1 asteroit dosyaları yalnızca bu oturumda kullanılır. En fazla 66 farklı ek cisim. Çemberde her sayfada en fazla 22 seçim görünür. Yalnızca güvenilir efemeris dosyalarını kullanın."
      ) + '<input id=bodyFiles type=file accept=".se1" multiple>';
      let labels = names.slice(11, 17).concat(minorNames), list = range(labels.length).filter((i2) => cfg["ast" + i2] ?? i2 < 8);
      const report=studyResult(40,{J,T,engine:E2,z:p.z,node:p.node,h:p.h,lat:+p.lat,lon:+p.lon,
        birthTimeStatus:birthTimeStatus(p.birthTimeStatus),selected:list,minorIds:minorIds.concat(userBodies.map(v=>v.id)),
        orb,stations:!!cfg.astStation},createEphemerisService(sw,p));
      const speed=v=>v?v.speed.toFixed(5)+(v.speed<0?" ℞":""):"Eksik";
      const contacts=v=>v?(v.aspects.map(a=>names[a.target]+" "+a.angle+"° ± "+deg(a.difference)).join(", ")||"—"):"Eksik";
      const pages = Math.ceil(list.length / 22);
      cfg.astPage = Math.min(cfg.astPage || 0, Math.max(0, pages - 1));
      const offset = 22 * cfg.astPage;
      s2 += box(button("astAll", "Tümünü seç") + button("astDefault", "İlk 8") + button("astNone", "Seçimi temizle") + (pages > 1 ? choose("astPage", "Çember", range(pages).map((i2) => i2 * 22 + 1 + "–" + Math.min(i2 * 22 + 22, list.length))) : ""));
      s2 += para(
        "Kart için isme veya çember numarasına dokunun. Haritaya eklemek için kutuyu işaretleyin. Geçerlilik aralıkları dosyaya bağlıdır. Veri yoksa konum eksik gösterilir. Eros burada 433 numaralı asteroittir."
      ) + '<input id=astSearch type=search placeholder="Asteroit adı veya numarası" aria-label="Asteroit ara">' + box(
        range(labels.length).map(
          (i2) => '<span class="minorPick"><input aria-label="' + esc(labels[i2]) + ' seç" type=checkbox data-ast="' + i2 + '" ' + (list.includes(i2) ? "checked" : "") + ">" + infoButton(i2, labels[i2]) + "</span>"
        ).join("")
      ) + wheel(
        A2,
        report.rows.slice(offset,offset+22).map(r=>r.birth?.longitude??null),
        list,
        360,
        [],
        offset
      ) + para("Çemberdeki numaralar tablo sırasını gösterir. Tabloda tüm seçimler yer alır. Ek asteroitler Swiss dosyasından hesaplanır. Hız °/gün, ℞ geri hareket.") + table(["No", "Cisim", "Natal", "Ev", "Natal hız", "Transit", "Natal ev", "Transit hız", "Natalle açı"], report.rows.map(({index,birth,transit},j)=>[
        j+1,infoButton(index,labels[index]),pos(birth?.longitude),birth?.house??"—",speed(birth),
        pos(transit?.longitude),transit?.house??"—",speed(transit),contacts(transit)
      ]))+head("Hareket değişimleri · 30 gün")+choose("astStation","Seçili küçük cisimler",["Taramayı kapat","Durağan anları bul"])+
      (cfg.astStation?table(["Cisim","UTC","Konum","Yeni hareket"],report.rows.flatMap(({index,events,incomplete})=>{
        const rows=events.map(({t,retro,longitude})=>[infoButton(index,labels[index]),stampUTC(t),pos(longitude),retro?"Retro":"İleri"]);
        if(incomplete)rows.push([esc(labels[index]),"Eksik","—","—"]);
        return rows;
      })):"")+head("Natal küçük cisimlerin gezegenlerle açıları")+table(["Cisim","Temaslar"],
        report.rows.map(({index,birth})=>[infoButton(index,labels[index]),contacts(birth)]));
    }
    if(t2===43)s2+=timeLordScreen(J,T,asc,F,lots);
    if (t2 === 44) s2+=r33AstroMap();
    if (t2 >= 46) {
      const link = (n2, label = titles[n2 - 1]) => '<button data-jump="' + n2 + '">' + esc(label) + "</button>", span = [7, 30, 90, 365][cfg.span ?? 1], period = choose(
        "span",
        "Süre",
        ["7 gün", "30 gün", "90 gün", "365 gün"],
        1
      ), angles = [0, 30, 45, 60, 72, 90, 120, 135, 144, 150, 180], major = [0, 60, 90, 120, 180], ang = angles[cfg.angleX || 0], dir = (a2) => a2 === 0 || a2 === 180 ? [a2] : [a2, -a2], distance = (x, y) => Math.abs(diff(x, y)), coords = (lat, lon, j) => {
        if (!(Math.abs(lat) < 90 && Math.abs(lon) <= 180))
          throw Error("Koordinatları kontrol edin");
        return L(calc(j, E2, {...p, lat, lon}));
      }, num = (k, v) => Number(String(cfg[k] ?? v).replace(",", ".")), startInfo = para(
        "Başlangıç · " + stampUTC(T) + " UTC · " + esc(p.place)
      ), contact = (f2, a2, l2, h2, step) => dir(a2).flatMap((v) => scan((x) => diff(f2(x), v), l2, h2, step)).sort((x, y) => x - y), eventButton = (j) => '<button data-time="' + j + '">' + stampUTC(j) + "</button>", solar = (j,i2,k) => r31Rise(sw,j,i2,E2,+p.lon,+p.lat,k&15,(k&768)!==0), stamp = (x) => x == null ? "Eksik" : stampUTC(x);
      // R31 retained stamp alias
      
      if (t2 === 46) {
        s2 += link(74,"Nihai kaynaklar")+link(73,"Motor testleri")+rcOverview();
        let groups = [
          ["MASTER-FINAL", [74, 73, 70, 71, 72]],
          ["Harita ve hareket", [61, 66, 53, 52, 65, 64, 27, 8, 9]],
          ["Öngörü ve araştırma", [69, 47, 48, 49, 62, 63, 67, 68, 18, 20, 43]],
          ["İlişki", [26, 50, 51]],
          ["Dönüşler ve gökyüzü", [21, 23, 54, 55, 56, 57, 58, 39]],
          ["Teknik inceleme", [59, 60, 17, 13, 14, 38, 40, 41, 44, 45]]
        ];
        s2 += para(
          "Bir araç seçin. Tarihler ve konum Harita ayarlarından gelir. Olay saatine tıklayarak natal ve transit haritalarını açabilirsiniz."
        ) + "<div class=worklinks>" + groups.map(
          ([g, ls]) => "<section>" + head(g) + box(ls.map((n2) => link(n2)).join("")) + "</section>"
        ).join("") + "</div>" + head("Araç kapsamı") + note(
          "Bu ekran seçili işlev ailelerini izler. "
        ) + table(
          ["İşlev", "Durum", "Sınır"],
          [
            [
              "Dinamik raporlar",
              "Kısmi",
              "Tek cisim ve gruplar · ana, minör ve 22,5° katları · 365 güne kadar"
            ],
            [
              "Harita türleri",
              "Kısmi",
              "Kompozit, Davison, harmonik ve dönüş seçenekleri sınırlı"
            ],
            [
              "Seçim araması",
              "Kısmi",
              "Örnekleme temelli. Tam koşul düzenleyici yok"
            ],
            [
              "Uranyen",
              "Kısmi",
              "Dört kadran, orta noktalar ve sekiz varsayımsal nokta"
            ],
            [
              "Asteroitler",
              "Kısmi",
              "88 yerleşik küçük cisim ve yüklü dosyalarla dönüş araması. Veri tarih aralığı dosyaya bağlı."
            ],
            [
              "Yer ve zaman atlası",
              "Kısmi",
              "Şehir araması ve IANA saat dilimi. Tarayıcı verisine bağlı. ACS Atlas bağlı değil."
            ],
            [
              "Primer direksiyonlar",
              "Kısmi",
              "Eksenlere zodyakal ve mundan yöntemler. Gezegen çiftleri için deneysel ekvator yayı."
            ],
            [
              "Dosya uyumu",
              "Kısmi",
              "SFcht v3 okuma mevcut. Özel türler ve geri yazma yok"
            ],
            [
              "Tasarım ve raporlama",
              "Kısmi",
              "Sıralanabilir rapor bölümleri, not, tablo ve grafik seçimi var. Serbest koordinatlı tasarım eksik"
            ],
            [
              "Gökyüzü ve haritalama",
              "Kısmi",
              "45 gezegen çifti için geometrik paran taraması. Kırılma ve paralaks yok"
            ],
            [
              "Doğrulama",
              "Bekliyor",
              "CL referansları girilmeli."
            ]
          ]
        );
      }
      if (t2 === 47 || t2 === 67) {
        const kind = t2 === 67 ? 0 : cfg.motion || 0, missing = new Set();
        const natalKeys = [...range(11), 29, 30, ...range(6, 11)], targetNames = natalKeys.map((k) => names[k]);
        const targets = t2 === 67 ? [cfg.other ?? 5] : cfg.to ? [natalKeys[cfg.to - 1]] : natalKeys.slice(0, 13);
        const movers = [[cfg.mover ?? 4], ten, range(7), range(6, 11), range(5, 5)][cfg.batch || 0];
        const wanted = cfg.set === 12 ? angles : cfg.set === 13 ? range(9).map((x) => 22.5 * x) : cfg.set ? [angles[cfg.set - 1]] : major;
        s2 += startInfo + box(period + choose("batch", "Hareketli grup", ["Tek cisim", "On gezegen", "Yedi klasik", "Altı küçük cisim", "Jüpiter–Plüton"]) + (!cfg.batch ? choose("mover", "Hareketli", skyNames, 4) : "") + (t2 === 47 ? choose("motion", "Yöntem", ["Transit", "Progres (İkincil İlerletim)", "Solar Arc"]) + choose("to", "Natal", ["Gezegenler, düğüm ve eksenler", ...targetNames]) : choose("other", "Gökyüzü", skyNames, 5)) + choose("set", "Açı", ["Beş ana açı", ...angles.map((v) => v + "°"), "Ana ve minör", "22,5° katları"]) + choose("fine", "Tarama adımı", ["3 saat", "1 saat", "15 dakika"]) + choose("order", "Sıra", ["Tarihe göre", "Açıya göre", "Cisme göre"]));
        s2 += para("UTC · Aralık başlangıcı dahil, bitişi hariç. Seçilen adımın 1/256 alt örneklemesi; hız yön değişiminde aralık bölünür, kök kalıntısı denetlenir. Alt örnekten kısa birden çok dönüş kaçabilir. Ek asteroitler Swiss dosyalarını kullanır.");
        const input={start:T,days:span,engine:E2,z:p.z,node:p.node,movers,targets,angles:wanted,
          stepHours:[3,1,.25][cfg.fine||0],order:cfg.order||0,minorIds:minorIds.concat(userBodies.map(v=>v.id)),
          ...(t2===47?{method:kind,J,natal:studyPoints(A2.slice(0,31)),birthTimeStatus:birthTimeStatus(p.birthTimeStatus)}:{})};
        const result=studyExecute({module:t2,input},createEphemerisService(sw,p));
        if(!result.success)throw Error(result.errors[0].message);
        const rows=result.data.events;
        for(const w of result.warnings){
          if(w.code==='SAME_BODY')s2+=note("İki farklı gök cismi seçin.");
          else missing.add(skyNames[w.i]+" / "+(t2===67?skyNames[w.k]:names[w.k])+" · "+(w.message||"Konum kullanılamıyor."));
        }
        if (missing.size) s2 += note("Eksik taramalar · " + [...missing].map(esc).join("<br>"));
        s2 += head(rows.length + " kesin temas") + '<div id="exactReport">' + table(["UTC", "Hareketli", "Konum", "Açı", "Hedef", "Hız °/gün", "Kalan fark ″"], rows.map((r2) => [eventButton(r2.j), skyBody(r2.i), pos(r2.x), r2.angle + "°", t2 === 67 ? skyBody(r2.k) : body(r2.k), r2.speed.toFixed(6) + (r2.speed < 0 ? " ℞" : ""), r2.error.toFixed(6)])) + "</div>";
      }
      if (t2 === 48) {
        let m = [360, 90, 45, 22.5][cfg.modulo || 0], sel2 = [
          ten,
          [0, 1, 2, 3, 4],
          [5, 6, 7, 8, 9, 10],
          [11, 12, 13, 14, 15, 16],
          [cfg.graphBody ?? 17]
        ][cfg.track || 0], rate = [1, 4, 8, 24][cfg.rate || 0];
        s2 += startInfo + box(
          period + choose("modulo", "Ölçek", ["360°", "90°", "45°", "22,5°"]) + choose("track", "Gösterge", [
            "Gezegenler",
            "Hızlılar",
            "Dış gezegenler ve düğüm",
            "Küçük cisimler",
            "Tek cisim"
          ]) + (cfg.track === 4 ? choose("graphBody", "Cisim", skyNames, 17) : "") + choose("rate", "Örnekleme", ["Günlük", "6 saat", "3 saat", "Saatlik"])
        );
        const report=studyExecute({module:48,input:{start:T,days:span,engine:E2,z:p.z,node:p.node,
          movers:sel2,scale:m,rate,minorIds:minorIds.concat(userBodies.map(v=>v.id))}},createEphemerisService(sw,p));
        if(!report.success)throw Error(report.errors[0].message);
        let g = '<svg viewBox="0 0 860 420" style="width:100%;min-width:620px;background:#fafcff">';
        const stations = [];
        if(report.warnings.some(w=>w.code==='SAMPLE_MISSING'))s2+=note("Verisi eksik cisimlerin çizgileri kesilir. Ek asteroitler Swiss dosyalarını kullanır.");
        for(const w of report.warnings)if(w.code==='STATION_MISSING')s2+=note(esc(skyNames[w.body])+" · Durağanlaşma taramasında veri eksik.");
        for (let k of range(9)) {
          let y = 370 - k * 43;
          g += '<path d="M64 ' + y + 'H830" stroke="#d8e2f1"/><text x="2" y="' + (y + 5) + '" font-size="12">' + m * k / 8 + "°</text>";
        }
        for (let k of range(6)) {
          let x = 64 + k * 153;
          g += '<text x="' + x + '" y="400" text-anchor="middle" font-size="12">' + stampUTC(T + Math.round(span * k / 5)).slice(0, 10) + "</text>";
        }
        report.data.series.forEach(({body:i2,samples,stations:hits})=>{
          let path="";
          for(const {t:when,retro,window,longitude,value} of hits){
            stations.push([when,skyNames[i2],pos(longitude),retro?"Retro başlangıcı":"İleri dönüş",window]);
            g += '<circle cx="'+(64+(when-T)*765/span)+'" cy="'+(370-value*344/m)+'" r="4" fill="#b53935"><title>'+esc(skyNames[i2])+' · '+(window?stationWindowText(window):stampUTC(when))+'</title></circle>';
          }
          samples.forEach((sample,k)=>{
            if(sample)path+=(sample.segmentStart?"M":"L")+(64+k*765/(span*rate))+" "+(370-sample.value*344/m);
          });
          g += '<path fill="none" stroke="' + (colors[i2] || element[i2 % 4]) + '" stroke-width="1.8" d="' + path + '"><title>' + skyNames[i2] + "</title></path>";
        });
        s2 += "<div class=scroll>" + g + "</svg></div>" + box(
          sel2.map(
            (i2) => '<b style="color:' + (colors[i2] || element[i2 % 4]) + '">' + skyNames[i2] + "</b>"
          ).join("")
        ) + para(
          "Örnekleme " + 24 / rate + " saat · Kırmızı işaretler hızın yön değiştirdiği anları gösterir. Ölçek sınırında çizgi kesilir. Durağanlaşma ayrı ve en çok 5,625 dakikalık adımlarla taranır; daha yakın dönüşler atlanabilir."
        ) + head("Durağanlaşma · " + stations.length) + table(
          ["UTC", "Cisim", "Konum", "Hareket"],
          stations.sort((a2, b) => a2[0] - b[0]).map(([j,n,x,h,window]) => [window?stationWindowText(window):eventButton(j),n,x,h])
        ) + table(
          ["UTC", ...sel2.map((i2) => skyNames[i2])],
          report.data.series[0].samples.map((_,k)=>[eventButton(T+k/rate),...report.data.series.map(({samples})=>{
            const v=samples[k];
            return v?pos(v.longitude)+(v.speed<0?" ℞":""):"Eksik";
          })])
        );
      }
      if(t2===49)s2+=r31ElectionScreen(T,E2,angles);
      if (t2 === 50 || t2 === 51) {
        s2 += partnerFields();
        let j = jd(cfg.bd ?? p.transit, cfg.bt ?? p.tt, cfg.bz ?? p.tz), lat = num("bl", p.lat), lon = num("bo", p.lon), V = coords(lat, lon, j), mid = (x, y) => x == null || y == null ? null : mod2(x + diff(y, x) / 2), C;
        const [ua,ub]=relationshipTimeFlags(), RA=relationshipTimeFilter(A2,ua); V=relationshipTimeFilter(V,ub);
        if(ua||ub)s2+=note("Doğum saati güvenilir değil: gezegen konumları yaklaşık; evler ve eksenler dışlandı.");
        if (t2 === 50) {
          const result=compositeChart(RA,V,cfg.comHouse||0); C=result.positions;
          s2 += choose("comHouse","Ev modeli",["Bağımsız orta noktalar","Kompozit ASC ile eşit ev","Kompozit ASC ile tam burç"]);
          s2 += note("Kısa yay orta noktası; tam karşıtlıkta tekil orta nokta belirlenemez.");
          if(!result.valid) s2 += note("Evler eksik veya sırasız: ev çizgileri hesaplanmadı. ASC geçerliyse eşit ev veya tam burç seçilebilir.");
          if(result.ambiguous.length) s2 += note("Tam karşıtlık nedeniyle belirsiz gösterge sayısı: "+result.ambiguous.length);
        } else {
          s2 += choose("davGeo","Konum",["Koordinat ortası","Büyük daire ortası","A konumu","B konumu"]);
          try {
            const q=relationshipDavisonData(J,j,+p.lat,+p.lon,lat,lon,Number(cfg.davGeo||0),ua||ub,coords);
            C=q.positions;
            s2 += para("Düzeltilmemiş Davison · " + stampUTC(q.jd) + " UTC · " + q.lat.toFixed(4) + "°, " + q.lon.toFixed(4) + "°");
          } catch(err) { s2 += note(esc(err.message)); C=null; }
        }
        if(C) s2 += studioStack([{name:titles[t2-1],v:C}],[0]) + compare(C, titles[t2 - 1] + " · " + relationshipPersonName(1)+" / "+relationshipPersonName(2)) + relationshipForecast(C,T,E2,t2===51?J+(j-J)/2:null,true,t2===50?{A:RA,B:V,J,K:j}:null);
      }
      if (t2 === 52) {
        s2 += box(
          choose("ageH", "Harmonik", [
            "Sabit",
            "Kesirli yaş",
            "Tamamlanmış yaş"
          ]) + inp("harm", "Katsayı", 9) + choose("harmOrigin", "Başlangıç", ["Koç 0°", "Natal ASC", "Natal Güneş"])
        );
        const {k,v}=studyResult(52,{positions:studyPoints(A2),J,T,ageH:cfg.ageH??0,harmOrigin:cfg.harmOrigin??0,status:birthTimeStatus(p.birthTimeStatus),...(cfg.ageH===1||cfg.ageH===2?{}:{factor:num("harm",9)})});
        s2 += para(
          "Başlangıçtan ileri yay × " + k.toFixed(6) + " · 360° kalanı. Ev başlangıçları dönüştürülmez."
        ) + compare(v, "Harmonik");
      }
      if (t2 === 53) s2+=r33Relocation(J,A2);
      if ([54, 55, 56].includes(t2)) {
        const {i:i2,lo:l2,hi:h2,step,fn}=returnSearchPlan(t2,J,T,A2,cfg,jan,long);
        if (t2 === 54) {
          s2 += startInfo + box(
            choose("returnDir", "Hareket", ["Tümü", "İleri", "Retro"]) + choose("rplanet", "Cisim", skyNames, 3) + choose(
              "rdays",
              "Arama süresi",
              ["31 gün", "366 gün", "1100 gün", "4500 gün"],
              1
            )
          );
          s2 += para("Ek asteroitler Swiss dosyasıyla hesaplanır. Dönüş anında natal boylamla fark ve hareket yönü gösterilir.");
          if (!skyPoint(J, i2)) throw Error("Natal konum eksik");
        } else {
          s2 += choose("phaseR", "Faz", [
            "Natal faz",
            "Yeniay",
            "İlk dördün",
            "Dolunay",
            "Son dördün",
            "45°",
            "135°",
            "225°",
            "315°"
          ]);
          if (t2 === 56) {
            s2 += choose("preDays", "Doğum öncesi aralık", ["32 gün", "90 gün", "180 gün", "365 gün"]);
          }
        }
        const natal = t2 === 54 ? precisionSkyPoint(J, i2) : null;
        if(t2===54&&!natal)throw Error(precisionNodeBlocked(i2)?precisionNodeWarning():"Natal dönüş konumu eksik.");
        let events = t2 === 54 ? planetReturnEvents(natal,i2,l2,h2,step,cfg.returnDir,precisionSkyPoint,skyPoint,crossings) : lunarPhaseEvents(fn,l2,h2,step,scan);
        if (t2 === 54) s2 += table(["Dönüş UTC", "Cisim", "Natal", "Dönüş", "Fark ″", "Hareket"], planetReturnRows(events,i2,natal,skyPoint).map(r=>[eventButton(r.j),skyBody(i2),pos(natal[0]),pos(r.longitude),r.difference,r.motion]));
        if (t2 === 56) {
          events = prenatalPhaseOrder(events,J);
          s2 += table(["Önceki faz UTC", "Doğuma gün", "Ay", "Natal ev", "Natal açı"], prenatalPhaseRows(events,J,A2,long,home,trig).map(r=>[eventButton(r.j),r.days,pos(r.longitude),r.house,r.aspect]));
        }
        s2 += para(
          "Aralık " + stamp(l2) + " – " + stamp(h2) + " UTC · " + events.length + " eşleşme. Çok yakın retro geçişler atlanabilir."
        );
        if (events.length) {
          let n2 = Math.min(cfg.returnN || 0, events.length - 1);
          cfg.returnN = n2;
          s2 += choose("returnN", "Olay UTC", events.map(stamp)) + compare(L(calc(events[n2], E2)), stamp(events[n2]) + " UTC");
        }
      }
      if (t2 === 57 || t2 === 58) {
        let day0 = jd(p.transit, "00:00", p.tz);
        s2 += para(
          p.transit + " · " + esc(p.place) + " · deniz seviyesi, standart atmosfer · zamanlar UTC"
        );
        if (t2 === 57) {
          s2 += choose("riseRule", "Ufuk", ["Standart", "Merkez · kırılmasız"]) + choose("horizonDays", "Takvim", ["1 gün", "7 gün", "30 gün"]) + para("Takvim sabit transit UTC farkını kullanır. Çizgi, olayın o gün bulunmadığını veya verinin alınamadığını gösterir.");
          const count = [1, 7, 30][cfg.horizonDays || 0];
          let events = [];
          s2 += table(
            ["Yerel gün", "Cisim", "Doğuş", "Üst geçiş", "Batış", "Alt geçiş"],
            range(count).flatMap((offset) => ten.map((i2) => [
              stampUTC(jd(p.transit, "00:00", "+00:00") + offset).slice(0, 10),
              body(i2),
              ...[1, 4, 2, 8].map((k, n2) => {
                let j = solar(day0 + offset, i2, k + (cfg.riseRule && k <= 2 ? 768 : 0));
                if (!j || j < day0 + offset || j >= day0 + offset + 1) return "—";
                events.push([
                  j,
                  names[i2] + " · " + ["Doğuş", "Üst geçiş", "Batış", "Alt geçiş"][n2]
                ]);
                return eventButton(j);
              })
            ]))
          );
          events.sort((a2, b) => a2[0] - b[0]);
          if (events.length) {
            let n2 = Math.min(cfg.horizon || 0, events.length - 1);
            cfg.horizon = n2;
            s2 += choose(
              "horizon",
              "Olay haritası",
              events.map((v) => stamp(v[0]) + " · " + v[1])
            ) + compare(L(calc(events[n2][0], E2)), stamp(events[n2][0]) + " UTC");
          }
        } else {
          s2+=r31HourScreen(T,E2,day0);
        }
      }
      if (t2 === 59) {
        s2 += box(
          choose("matrix", "Karşılaştırma", [
            "Natal × Natal",
            "Transit × Natal",
            "Transit × Transit"
          ]) + choose("minorAsp", "Açılar", ["Ana", "Ana ve minör", "22,5° katları"]) + choose("pointSet", "Noktalar", [
            "Gezegenler",
            "Gezegenler ve eksenler",
            "Gezegenler ve küçük cisimler",
            "Tüm küçük cisimler",
            "Gezegenler ve ev başlangıçları"
          ])
        );
        let v = cfg.matrix ? B : A2, w = cfg.matrix === 2 ? B : A2, ls = cfg.pointSet === 3 ? range(skyNames.length - 11, 11) : cfg.pointSet === 4 ? [...ten, ...range(12, 17)] : cfg.pointSet === 2 ? all : cfg.pointSet === 1 ? [...range(11), 29, 30] : ten;
        const matrixBody = (i2) => cfg.pointSet === 3 ? skyBody(i2) : body(i2);
        if (cfg.pointSet === 3) {
          const natal = skyNames.map((_2, i2) => skyPoint(J, i2)?.[0]), trans = skyNames.map((_2, i2) => skyPoint(T, i2)?.[0]);
          v = cfg.matrix ? trans : natal;
          w = cfg.matrix === 2 ? trans : natal;
          s2 += para("Ek cisimler Swiss dosyalarından alınır. Eksik konumlar hesaplamaya katılmaz.");
        }
        const points=values=>Array.from(values,x=>Number.isFinite(x)?mod2(x):null);
        const response=studyExecute({module:59,input:{left:points(v),...(v===w?{}:{right:points(w)}),indices:ls,angles:cfg.minorAsp===2?range(9).map(k=>k*22.5):cfg.minorAsp?angles:major,orb}});
        if(!response.success)throw Error(response.errors[0].message);
        const matrix=response.data;
        const label=i=>cfg.pointSet===3?skyNames[i]:names[i];
        const cellText=c=>c.status==='missing'?'Eksik':c.status==='hidden'?'—':c.status==='hit'?c.angle+'° '+deg(c.difference):'';
        s2+=table(["Satır / sütun",...ls.map(i=>cfg.pointSet===3?esc(label(i)):label(i))],matrix.map(r=>[matrixBody(r.index),...r.cells.map(c=>c.status==='hit'?'<b class="'+(c.hard?'red':'green')+'">'+c.angle+'°</b> '+deg(c.difference):cellText(c))]));
        activeFigurisReport={page:t2,tables:[{title:"Açı matrisi",rows:[["Satır / sütun",...ls.map(label)],...matrix.map(r=>[label(r.index),...r.cells.map(cellText)])]}]};
      }
      if(t2===60){if(cfg.pattern===3){year=Number(cfg.srYear??year);if(!Number.isInteger(year)||year<1801||year>2398)throw Error("1801–2398 arası bir yıl girin");}s2+=r29PatternScreen(J,T,A2,B,E2,ret,progress);}
      if (t2 === 61) {
        s2 += startInfo + box(
          choose(
            "stepAnim",
            "Adım",
            ["1 dakika", "1 saat", "1 gün", "7 gün"],
            2
          ) + button("minusT", "Geri") + button("playT", "Oynat") + button("plusT", "İleri") + button("zeroT", "Başlangıç")
        ) + '<input type=range aria-label="Transit zamanı" id=scrub min=-180 max=180 value="' + (cfg.frame || 0) + '" style="width:100%;max-width:none"><div class=timeHint>← Geri · Haritayı yatay sürükleyin · İleri →</div><div id=animated></div>';
      }
      if (t2 === 62) {
        s2+=r29VocScreen(T,E2);
        let l2 = jan(year), r2 = jan(year + 1), rows = [];
        for (let i2 of range(4))
          for (let j of scan(
            (x) => diff(long(x, 1) - long(x, 0), 90 * i2),
            l2,
            r2,
            0.5
          ))
            rows.push([j, i2, long(j, 1)]);
        s2 += para(year + " · Ay ve Güneş boylam farkı 0°, 90°, 180°, 270°") + table(
          ["UTC", "Faz", "Ay", "Natal ev", "Temas"],
          rows.sort((a2, b) => a2[0] - b[0]).map(([j, i2, x]) => [
            eventButton(j),
            ["Yeniay", "İlk dördün", "Dolunay", "Son dördün"][i2],
            pos(x),
            home(x, A2),
            trig(x, A2)
          ])
        );
      }
      if (t2 === 63) {
        let width = [15, 30, 60, 120][cfg.widthR ?? 1], step = [1, 2, 5, 10, 0.5, 0.25][cfg.stepR ?? 2];
        s2 += box(
          choose("widthR", "± dakika", ["15", "30", "60", "120"], 1) + choose("stepR", "Adım", ["1", "2", "5", "10", "0,5", "0,25"], 2) + choose("sens", "Gösterge", names.slice(0, 17))
        ) + note(
          'Saat duyarlılığı taraması. <a href="#analiz-69">Hayat olaylarıyla puanlama</a>'
        ) + table(
          ["Sapma dk", "UTC", "ASC", "MC", "Ev", "ASC farkı", "MC farkı", "Ev değiştirenler"],
          studyResult(63,{J,engine:E2,h:p.h,z:p.z,node:p.node,lat:+p.lat,lon:+p.lon,
            birthTimeStatus:birthTimeStatus(p.birthTimeStatus),body:cfg.sens||0,widthMinutes:width,stepMinutes:step},
            createEphemerisService(sw,p)).map(r=>[
              r.offset,stamp(r.j),pos(r.asc),pos(r.mc),r.house??"—",
              r.ascDiff==null?"Eksik":deg(r.ascDiff),r.mcDiff==null?"Eksik":deg(r.mcDiff),
              r.changes==null?"Eksik":r.changes.map(c=>names[c.i]+" "+(c.from??"—")+"→"+(c.to??"—")).join(", ")||"—"
            ])
        );
      }
      if (t2 === 64) {
        let j = tertiaryProgressDate(J,T);
        s2 += para("Tersiyer I · bir yıldız ayına bir efemeris günü") + compare(L(calc(j, E2)), stamp(j) + " UTC");
      }
      if (t2 === 65) {
        s2 += box(
          choose("dirKey", "Anahtar", [
            "1° / yıl",
            "Naibod · 0°59′08,33″ / yıl",
            "Özel"
          ]) + choose("sense", "Yön", ["Direkt", "Konvers"]) + (cfg.dirKey === 2 ? inp("degYear", "° / yıl", 1) : "")
        );
        let delta = symbolicDirectionArc(J,T,cfg.sense,cfg.dirKey,num("degYear",1));
        s2 += para("Sembolik boylam yöneltmesi · primer direksiyon uygulanmaz.") + compare(shift(A2, delta), "Yay " + delta.toFixed(6) + "°");
      }
      if (t2 === 66) {
        let options = [
          "Natal",
          "Transit",
          "Progres (İkincil İlerletim)",
          "Solar Arc",
          "Drakonik",
          "Güneş dönüşü",
          "Ay dönüşü"
        ];
        const result=studyChart(66,{panes:range(4).map(i=>cfg["pane"+i]??i)});
        s2+=box(range(4).map(i=>choose("pane"+i,"Harita "+(i+1),options,i)).join(""));
        s2+='<div class=twocol>'+result.views.map(v=>"<div>"+head(options[v.kind])+wheel(v.positions)+"</div>").join("")+"</div>"+
          table(["Gösterge",...result.views.map(v=>options[v.kind])],result.rows.map(r=>[body(r.index),...r.values.map(x=>pos(x))]));
      }
      if (t2 === 68) {
        s2 += box(
          button("backup", "Profil yedeği indir") + button("restoreFile", "Yedeği aç") + "<input type=file hidden id=readbackup accept=.json>" + inp("findName", "Ad veya CL kodu", "") + choose("findPlanet", "Nokta", names) + choose("findSign", "Burç", ["Tümü", ...signNames]) + choose("findHouse", "Ev", ["Tümü", ...range(12, 1)])
        );
        const matches=studyResult(68,{cases,findName:cfg.findName||"",findPlanet:cfg.findPlanet||0,
          findSign:cfg.findSign||0,findHouse:cfg.findHouse||0},createEphemerisService(sw,p)).map(r=>[
          '<button data-case="'+r.index+'">'+esc(r.name)+'</button>',r.date,r.time,esc(r.place),pos(r.longitude),r.house??"—"
        ]);
        s2 += para(
          matches.length + " kayıt. Her kişi kendi zodyakı ve ev sistemiyle taranır."
        ) + table(["Kişi", "Tarih", "Saat", "Yer", "Konum", "Ev"], matches);
      }
    }
    if (t2 === 69) s2 += rectView();
    if (t2 === 70) s2 += kernelScreen();
    if (t2 === 71) s2 += primaryScreen(J);
    if (t2 === 72) s2 += paranScreen(J);
    if (t2 === 73) s2 += rcOverview() + precisionPanel() + masterPanel();
    if (t2 === 45)
      s2 += para(
        "Her analizde Yazdır / PDF ve Excel kullanılabilir. Arşiv için Harita bölümünden kişiyi kaydedin. Kişi Doğum Haritaları ve özel formüller bu tarayıcıda tutulur. Analizi kaydet ile seçenekleri saklayın. Formüller ortak kullanılır."
      ) + button("archive", "Kişi Doğum Haritalarını aç") + wheel(A2, B) + table(
        ["Gösterge", "Natal", "Transit", "Ev"],
        range(31).map((i2) => [body(i2), pos(A2[i2]), pos(B[i2]), home(A2[i2], A2)])
      ) + head("Kapsam · "+titles.length+" ekran") + table(
        ["Analiz", "Durum"],
        titles.map((v, i2) => [
          v,
          referenceProfile(i2+1)?.status||"Kaynak profili açık"
        ])
      );
  } catch (err) {
    activeFigurisReport=null;
    s2 += note("Hesaplanamadı · " + esc(err.message));
    console.error(err);
  }
  html(
    "out",
    head(titles[t2 - 1]) + (progressNotes()[t2] ? para("" + progressNotes()[t2]) : "") + (partial.includes(t2) ? "<span class=warn>Kısmi kapsam</span> " : "") + "<span class=chip>Bağımsız doğrulama bekliyor</span>" + sourceProfileSummary(t2) + (precisionNodeWarning()?note(precisionNodeWarning()):"") + (birthTimeUncertain(p.birthTimeStatus)?note(birthTimeStatus(p.birthTimeStatus)==="Bilinmiyor"?"Doğum saati bilinmiyor. Natal evler, eksenler ve bunlara bağlı noktalar kesin değildir; mümkün olan bölümlerde gizlendi. Ay ve zamanlama sonuçları varsayılan saate göre yaklaşıktır.":"Doğum saati belirtilmemiş veya yaklaşık: evler, eksenler ve zaman duyarlı sonuçlar geçicidir."):"") + s2 + para("Astrolojik yorumlar geleneksel ve semboliktir.")
  );
  workBindings();
  afBind?.();
  if ($("partner17")) bindPartner();
  if ($("points17")) bind17?.();
  $("out").onchange = (e3) => {
    let el = e3.target, d = el.dataset;
    if (d.key?.startsWith("branch") || d.key === "yearD") for (let n2 = d.key === "yearD" ? 0 : Number(d.key.slice(-1)) + 1; n2 < 4; n2++) delete cfg["branch" + n2];
    if (d.key?.startsWith("zr")) {
      for (let j = 1; j <= 3; j++) if (j > Number(d.key.slice(-1) || 0) || d.key === "zr") delete cfg["zrLevel" + j];
    }
    if (["person", "bd", "bt", "bz", "bl", "bo"].includes(d.text)) {
      delete cfg.partnerSource;
      delete cfg.partnerPlace;
      delete cfg.partnerBirthTimeStatus;
      cfg.contactUnknownB=1;
    }
    if (d.key) cfg[d.key] = +el.value;
    else if (d.text) cfg[d.text] = el.value;
    else if (d.weight != null)
      weights[d.weight] = Math.max(0, Math.min(99, +el.value || 0));
    else if (d.ast) cfg["ast" + d.ast] = el.checked;
    else if (el.id === "sz") sz = el.checked;
    else return;
    study();
  };
  $("out").onkeydown = (e3) => {
    if (e3.key === "Enter") e3.target.blur();
  };
  if ($("archive")) $("archive").onclick = () => records(false);
  if ($("addF")) bindFormulas();
}
var scales = [90, 22.5, 45, 360];

function showDial(i2 = 0) {
  if (!charts) return msg("Hesaplama motoru hazır değil.");
  page = 17;
  cfg.dial = i2;
  openStudio(true);
}
var shortcut = document.createElement("button");
shortcut.id = "uranav";
shortcut.hidden = true;
shortcut.style.display = "none";
shortcut.innerHTML = icon("clock") + " Uranyen";
$("nav").append(shortcut);
shortcut.onclick = () => showDial(cfg.dial || 0);
function directDial() {
  if (location.hash.startsWith("#uranyen"))
    showDial(Math.max(0, scales.indexOf(Number(location.hash.split("-")[1]))));
}
window.addEventListener("hashchange", directDial);
