var pos = (x) => {
    if (!Number.isFinite(x)) return "Eksik";
    const n = ((Math.round(x * 60) % 21600) + 21600) % 21600, j = Math.floor(n / 1800);
    return '<span title="'+signNames[j]+'" style="color:'+element[j % 4]+';font:18px DejaVu Sans">'+signs[j]+'︎</span> '+Math.floor(n / 60) % 30+'° '+pad(n % 60)+'′ <small>'+signNames[j]+'</small>';
};
var body = (i2) => i2>=31?esc(ringMinorEntries().find(e=>e.i===i2)?.n||"—"):(glyph[i2] ? '<b style="color:' + (colors[i2] || "#596c96") + '">' + glyph[i2] + "︎</b>" : "") + names[i2];
var table = (h2, r2) => "<div class=scroll><table><thead><tr>" + h2.map((x) => "<th>" + x + "</th>").join("") + "</tr></thead><tbody>" + r2.map(
  (a2) => "<tr>" + a2.map((x) => "<td>" + x + "</td>").join("") + "</tr>"
).join("") + "</tbody></table></div>";
var note = (t2) => '<div class="note warn">' + t2 + "</div>";
var field = (n2, l2, v) => "<label>" + l2 + (Array.isArray(v) ? '<select name="' + n2 + '">' + v.map((x) => "<option>" + x + "</option>").join("") + "</select>" : '<input required name="' + n2 + '" value="' + v + '">') + "</label>";
var pair = (a2, b) => "<div class=pair>" + a2 + b + "</div>";
var eng = [...calculationSettings.engines];
var houses = [...calculationSettings.houses];
html(
  "f",
  pair(
    field("date", "Doğum tarihi", "01.01.2000"),
    field("time", "Saat", "12:00:00")
  ) + field("birthTimeStatus", "Doğum saati güvenilirliği", ["Belirtilmemiş","Biliniyor","Yaklaşık","Bilinmiyor"]) + field("place", "Doğum yeri", "Greenwich, UK") + "<button type=button id=atlas>Şehir ve saat dilimi bul</button><small id=tzinfo></small><datalist id=cities></datalist>" + pair(
    field("lat", "Enlem (°)", "51.48333333"),
    field("lon", "Boylam (°)", "0")
  ) + pair(
    field("zone", "Doğum UTC", "+00:00"),
    field("tz", "Transit UTC", "+00:00")
  ) + "<hr>" + pair(
    field("transit", "Transit tarihi", "16.12.2026"),
    field("tt", "Saat", "12:00:00")
  ) + pair(
    field("z", "Zodyak", calculationSettings.zodiacs),
    field("h", "Ev sistemi", houses)
  ) + pair(
    field("node", "Ay düğümü", calculationSettings.nodes),
    field("engine", "Motor", eng)
  ) + '<button class="wide primary">' + icon("run") + " Hesapla</button><div id=dirty></div>"
);
var cities = {
  "Greenwich, UK": [51.48333333, 0, "+00:00"],
  İstanbul: [41.0082, 28.9784, "+03:00"],
  Ankara: [39.9334, 32.8597, "+03:00"],
  İzmir: [38.4237, 27.1428, "+03:00"]
};
var f = $("f");
var fields = f.elements;
// Keep the original form controls and their form ownership; move only the UI.
var transitControls = document.createElement("div");
transitControls.id = "transitDateControls";
transitControls.hidden = true;
transitControls.style.padding = "8px 12px";
transitControls.setAttribute("aria-label", "Transit tarih ve saat ayarları");
$("modes").parentElement.after(transitControls);
for (const key of ["transit", "tt", "tz"]) {
  const input = fields[key];
  const originalPair = input.closest(".pair");
  input.setAttribute("form", "f");
  transitControls.append(input.closest("label"));
  if (originalPair && !originalPair.children.length) originalPair.remove();
}
const transitApply = document.createElement("button");
transitApply.type = "button";
transitApply.textContent = "Transit hesapla";
transitApply.onclick = () => run();
transitControls.append(transitApply);
transitControls.addEventListener("input", () => f.oninput());

html(
  "cities",
  Object.keys(cities).map((x) => "<option>" + x + "</option>").join("")
);
fields.place.setAttribute("list", "cities");
fields.place.onchange = () => {
  clearAtlas();
  let a2 = cities[fields.place.value];
  if (a2) ["lat", "lon", "zone"].forEach((k, i2) => fields[k].value = a2[i2]);
  if (a2) {
    fields.tz.value = a2[2];
    atlasZone = fields.place.value.startsWith("Greenwich") ? "Europe/London" : "Europe/Istanbul";
    updateZone();
  }
  msg("Koordinatları ve tarihlere göre UTC farklarını kontrol edin.");
};
var dirty = false;
f.oninput = () => {
  dirty = true;
  html("dirty", note("Sonuçlar önceki girdilere ait. Hesapla düğmesine basın."));
};
var atlasZone = "";
var sw;
var p;
var charts;
var mode = 0;
var group = 0;
var tab = 0;
var threshold = 60;
var filterMode = 0;
var eventStep = 8;
var zoom = 1;
var refs = [{}, {}, {}, {}];
var cases = [];
var logs = [];
var focus = 0;
var days = 30;
var target = 0;
var angle = 0;
var moving = 2;
try {
  cases = profileStorage.loadCases();
  logs = profileStorage.loadRuns();
} catch {
}
function persist() {
  try {
    profileStorage.saveCases(cases);
    profileStorage.saveRuns(logs);
    return true;
  } catch {
    msg("Tarayıcı kaydı başarısız.");
    return false;
  }
}
var ids = () => ephemerisCore.ids(p.node);
var sid = () => ephemerisCore.sid(p.z);
function point(j,i,e){return ephemerisCore.point(sw,j,i,e,p);}
// R24 precision contract. Moshier true node is not accepted as a precision-event
// input. Preserve raw chart positions and selected engine; never silently use Swiss.
function precisionNodeBlocked(i,e=E2){return e===1&&i===10&&p.node==="Gerçek";}
function precisionNodeWarning(e=E2){return precisionNodeBlocked(10,e)?
  "Moshier gerçek Ay Düğümü: konum yaklaşık (Astrodienst'in JPL karşılaştırmasında en çok ~70″ fark); hassas temas/dönüş taramalarında gerçek düğüm kullanılmaz. Swiss Ephemeris seçilmesi önerilir.":"";}
function precisionPoint(j,i,e=E2){return precisionNodeBlocked(i,e)?null:point(j,i,e);}
function precisionSkyPoint(j,i,e=E2){return precisionNodeBlocked(i,e)?null:skyPoint(j,i,e);}
function precisionNatal(base,e=E2){const out=base.slice();if(precisionNodeBlocked(10,e))out[10]=null;return out;}
// For the documented R23 Pluto speed-root instability, keep the strict residual,
// but report a numerical transition window bounded by stable opposite speed signs.
// This is a local numerical window, NOT a physical/statistical confidence interval.
