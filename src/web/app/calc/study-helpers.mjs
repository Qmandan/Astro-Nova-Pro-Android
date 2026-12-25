import {renderCurrentUiRings as anpRenderRings} from '../../api/render-engine.mjs';
import {prepareRingData as anpPrepareRings} from '../../api/ring-data.mjs';
import {stars_default} from '../data/stars.mjs';
import {deg, mod2, pad} from './angular-format.mjs';
import {personSearchMatch} from './archive-core.mjs';
import {r34Mod, r34Part, r34Sign, r34Valid, r34Varga} from './audit.mjs';
import {birthTimeUncertain, chartTimeFilter} from './birth-time-policy.mjs';
import {rectFixedContact} from './birth-time-study.mjs';
import {jd, stampUTC} from './calendar-core.mjs';
import {r33HourAngle} from './geography-core.mjs';
import {r33StarCatalog, r33StarIdentity} from './index.mjs';
import {land} from './lib.mjs';
import {uValid} from './midpoints.mjs';
import {houseIndex} from './rings.mjs';
import {range} from './shared-helpers.mjs';
import {analysisEnglish, normalizeSearch} from './study-menu.mjs';
import {colors, element, glyph, names, signNames, signs} from './symbol-catalog.mjs';
import {R36_D, R36_LORD, R36_MOOL, R36_NAT, R36_REL, R36_VALUES, r35StrengthParts, r36Array, r36Mod, r36Signed, r36Sum, r36Valid, r38Mod12, r38Natural, r38Valid, r31Offset, r34Nm, r36Relations, r36Sthana, r36Nathonnata, r36Paksha, R36_EPOCH, R36_ORDER, r36Ahargana, r36SolarTime, R36_KRANTI, r36Kranti, r36Ayana, r36WarCandidates, r36Drishti, r36Drik, r36Cheshta, r36KalaTotals, R37_EPOCH, R37_MEAN_RATE, R37_MEAN_EPOCH, R37_DISC, R37_MIN, r37Numeric7, r37MeanAt, r37CheshtaAt, r37PreKala, r37Yuddha, r37Kala, r37Combine, r37Unknown, R39_TYPES, R39_ZERO, R39_WEIGHTS, r39Mod, r39Madhya, r39Type, r39Dig, r39Bhava, R41_DASHA_TO_STRENGTH, r41Power, r41Pair, r41Luminaries, r41FromInputs, r41ScreenFmt, r41Cmp, R42_K, R42_GOOD, R42_BAD, R42_A, R42_S, R42_META, R42_ALIAS, r42Seq, r42Set, r42Exact, r42HouseGeometry, r42Nabhasa} from './vedic-core.mjs';

var results_default = {
  "Sun": {
    "n": 804,
    "max": 0.0032104931960930116,
    "date": "2076-07-01",
    "limit": 0.1,
    "over": 0
  },
  "UT apparent": {
    "n": 8040,
    "max": 0.5973599204025959,
    "date": "2033-04-01",
    "limit": 0.01,
    "over": 1435
  },
  "TT apparent": {
    "n": 8040,
    "max": 9413270163349807e-24,
    "date": "1938-04-01",
    "limit": 0.01,
    "over": 0
  },
  "Moon": {
    "n": 804,
    "max": 0.006401625341823092,
    "date": "2100-04-01",
    "limit": 0.1,
    "over": 0
  },
  "Mercury": {
    "n": 804,
    "max": 0.0041492348373139976,
    "date": "2095-07-01",
    "limit": 0.1,
    "over": 0
  },
  "Venus": {
    "n": 804,
    "max": 0.007873725735407788,
    "date": "1900-07-01",
    "limit": 0.1,
    "over": 0
  },
  "Mars": {
    "n": 804,
    "max": 0.028072814166080207,
    "date": "1909-10-01",
    "limit": 0.1,
    "over": 0
  },
  "Jupiter": {
    "n": 804,
    "max": 0.019102088845102116,
    "date": "2093-10-01",
    "limit": 0.1,
    "over": 0
  },
  "Saturn": {
    "n": 804,
    "max": 0.0023187352326203836,
    "date": "1913-01-01",
    "limit": 0.1,
    "over": 0
  },
  "Uranus": {
    "n": 804,
    "max": 0.09139885305557982,
    "date": "2062-04-01",
    "limit": 0.1,
    "over": 0
  },
  "Neptune": {
    "n": 804,
    "max": 0.32619425783195766,
    "date": "2100-04-01",
    "limit": 0.1,
    "over": 281
  },
  "Pluto": {
    "n": 804,
    "max": 0.247471934017085,
    "date": "2100-10-01",
    "limit": 0.1,
    "over": 194
  },
  "ASC geometry": {
    "n": 3216,
    "max": 4092726157978177e-25,
    "date": "1902-01-01",
    "limit": 0.01,
    "over": 0
  },
  "MC geometry": {
    "n": 3216,
    "max": 4092726157978177e-25,
    "date": "1908-01-01",
    "limit": 0.01,
    "over": 0
  },
  "house opposition": {
    "n": 19296,
    "max": 20463630789890885e-26,
    "date": "1900-01-01",
    "limit": 1e-5,
    "over": 0
  }
};
var chartNames = ["Natal", "Transit", "Progres (İkincil İlerletim)", "Solar Arc", "Drakonik"];
var eng = ["Swiss Eph.", "Moshier"];
var houses = ["Placidus", "Koch", "Eşit", "Tam burç", "Regiomontanus", "Campanus"];
var cities = {
  "Greenwich, UK": [51.48333333, 0, "+00:00"],
  İstanbul: [41.0082, 28.9784, "+03:00"],
  Ankara: [39.9334, 32.8597, "+03:00"],
  İzmir: [38.4237, 27.1428, "+03:00"]
};
function stationWindowText(window){
  if(!window||window.kind!=="numerical-window")return "";
  return "Yaklaşık geçiş: "+stampUTC(window.lower)+" – "+stampUTC(window.upper)+" UTC";
}
var modes = ["Natal", "Transit", "Çift harita", "Üçlü harita"];
function chartIdentity(name, q){
 return [name || "Adsız kişi", "Doğum: " + q.date + " · " + q.time, q.place, "UTC" + q.zone].join(" | ");
}
function bindPersonSelectSearch(input,select){if(!input||!select)return;const options=Array.from(select.options).map(o=>o.cloneNode(true));input.addEventListener('input',()=>{const selected=select.value;select.replaceChildren(...options.filter(o=>o.value===''||personSearchMatch(o.textContent,input.value)).map(o=>o.cloneNode(true)));select.value=Array.from(select.options).some(o=>o.value===selected)?selected:'';});}
var starNames = [
  ...new Set(
    stars_default.split("\n").filter((x) => /^[A-Za-z][^,]*,/.test(x)).map((x) => x.split(",")[0].trim())
  )
].sort();
const r33Catalog=r33StarCatalog(stars_default);
var sign = (x) => Math.floor(mod2(x) / 30);
var S2 = (x) => signNames[sign(x)];
var L = (a2) => a2.map((x) => x?.[0]);
var home = (x, a2) => houseIndex(x, a2) ?? "—";
function partnerID(r){return JSON.stringify([r.name,r.p.place,r.p.date,r.p.time,r.p.zone,r.p.lat,r.p.lon]);}
var scales = [90, 22.5, 45, 360];
function rectCategoryLabel(c){return c==='career'?'Meslek / statü':c==='personal'?'Kişisel / beden':'Genel';}
function rectQuestionsDefault() {
  return [{"q": "İlk evlilik tarihi?", "c": "personal", "g": "İlişkiler", "w": "1", "active": true}, {"q": "İkinci evlilik tarihi?", "c": "personal", "g": "İlişkiler", "w": "1", "active": true}, {"q": "Boşanma tarihi?", "c": "personal", "g": "İlişkiler", "w": "1", "active": true}, {"q": "Nişan tarihi?", "c": "personal", "g": "İlişkiler", "w": "1", "active": true}, {"q": "Önemli ilişkinin başlangıcı?", "c": "personal", "g": "İlişkiler", "w": "1", "active": true}, {"q": "Ayrılık tarihi?", "c": "personal", "g": "İlişkiler", "w": "1", "active": true}, {"q": "İlk çocuğun doğumu?", "c": "personal", "g": "Çocuklar", "w": "1", "active": true}, {"q": "İkinci çocuğun doğumu?", "c": "personal", "g": "Çocuklar", "w": "1", "active": true}, {"q": "Üçüncü çocuğun doğumu?", "c": "personal", "g": "Çocuklar", "w": "1", "active": true}, {"q": "Evlat edinme tarihi?", "c": "personal", "g": "Çocuklar", "w": "1", "active": true}, {"q": "Okula başlangıç?", "c": "career", "g": "Eğitim", "w": "1", "active": true}, {"q": "Lise mezuniyeti?", "c": "career", "g": "Eğitim", "w": "1", "active": true}, {"q": "Üniversite başlangıcı?", "c": "career", "g": "Eğitim", "w": "1", "active": true}, {"q": "Üniversite mezuniyeti?", "c": "career", "g": "Eğitim", "w": "1", "active": true}, {"q": "Önemli sınav sonucu?", "c": "career", "g": "Eğitim", "w": "1", "active": true}, {"q": "İlk işe giriş?", "c": "career", "g": "Meslek", "w": "1", "active": true}, {"q": "Terfi tarihi?", "c": "career", "g": "Meslek", "w": "1", "active": true}, {"q": "İş değişikliği?", "c": "career", "g": "Meslek", "w": "1", "active": true}, {"q": "İşten ayrılma?", "c": "career", "g": "Meslek", "w": "1", "active": true}, {"q": "İş kurma tarihi?", "c": "career", "g": "Meslek", "w": "1", "active": true}, {"q": "Emeklilik tarihi?", "c": "career", "g": "Meslek", "w": "1", "active": true}, {"q": "İlk taşınma?", "c": "general", "g": "Yerleşim", "w": "1", "active": true}, {"q": "Yurt dışına taşınma?", "c": "general", "g": "Yerleşim", "w": "1", "active": true}, {"q": "Ülkeye dönüş?", "c": "general", "g": "Yerleşim", "w": "1", "active": true}, {"q": "Ev satın alma?", "c": "general", "g": "Yerleşim", "w": "1", "active": true}, {"q": "Ameliyat tarihi?", "c": "personal", "g": "Sağlık", "w": "1", "active": true}, {"q": "Hastaneye yatış?", "c": "personal", "g": "Sağlık", "w": "1", "active": true}, {"q": "Önemli kaza tarihi?", "c": "personal", "g": "Sağlık", "w": "1", "active": true}, {"q": "Anne kaybı tarihi?", "c": "general", "g": "Aile", "w": "1", "active": true}, {"q": "Baba kaybı tarihi?", "c": "general", "g": "Aile", "w": "1", "active": true}, {"q": "Kardeş doğumu?", "c": "general", "g": "Aile", "w": "1", "active": true}, {"q": "Yakın aile kaybı?", "c": "general", "g": "Aile", "w": "1", "active": true}, {"q": "Önemli gelir artışı?", "c": "general", "g": "Maddi", "w": "1", "active": true}, {"q": "Önemli maddi kayıp?", "c": "general", "g": "Maddi", "w": "1", "active": true}, {"q": "Miras tarihi?", "c": "general", "g": "Maddi", "w": "1", "active": true}, {"q": "Büyük yatırım tarihi?", "c": "general", "g": "Maddi", "w": "1", "active": true}, {"q": "Önemli ödül tarihi?", "c": "general", "g": "Diğer", "w": "1", "active": true}, {"q": "Vatandaşlık tarihi?", "c": "general", "g": "Diğer", "w": "1", "active": true}, {"q": "Diğer önemli yaşam olayı?", "c": "general", "g": "Diğer", "w": "1", "active": true}];
}
function rectQuestionMove(rows,i,delta) { const next=rows.slice(), j=i+delta; if(Number.isInteger(i)&&i>=0&&i<next.length&&j>=0&&j<next.length) [next[i],next[j]]=[next[j],next[i]]; return next; }
function rectQuestionGroup(c) { return ({general:"Genel",career:"Meslek",personal:"Kişisel"})[c]||"Genel"; }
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
async function rectRangePreview(e,j,h,read,dateRead,control=()=>true) {
  const checkpoint=async pct=>{await new Promise(resolve=>setTimeout(resolve,0));if(!control(pct))throw Error("Tarama iptal edildi.");};
  const rule=e.rule;if(!rule)throw Error('Önce sabit olay modeli seçin.');
  const start=dateRead(e.start||e.when,e.clock||'00:00',e.offset), end=dateRead(e.end||e.when,e.clock||'23:59:59',e.offset);
  if(start<j||end<start||end-start>366.01)throw Error('Aralık doğumdan sonra ve en fazla 366 gün olmalı.');
  const count=Math.max(1,Math.ceil((end-start)*96));let best=null;const contacts=[],turns=[],points=[];
  const at=t=>({...rectFixedContact(rule,j,t,h,read),t});
  const add=r=>{if(!contacts.some(x=>Math.abs(x.t-r.t)*86400<0.2))contacts.push(r);};
  const delta=(a,b)=>((a-b+540)%360)-180;
  for(let k=0;k<=count;k++){if(k%64===0)await checkpoint(40*k/count);points.push(at(start+(end-start)*k/count));}
  // Detect sampled extrema of unwrapped angular motion, then refine locally.
  for(let k=1;k<points.length-1;k++){if(k%64===1)await checkpoint(40+30*k/points.length);const a=points[k-1],b=points[k],c=points[k+1],d1=delta(b.signed,a.signed),d2=delta(c.signed,b.signed);if(d1*d2>0 || (d1===0&&d2===0))continue;
    let l=a.t,u=c.t;const sign=Math.sign(d1||-d2),f=t=>sign*delta(at(t).signed,b.signed);
    for(let n=0;n<60&&(u-l)*86400>0.05;n++){const x=l+(u-l)/3,y=u-(u-l)/3;if(f(x)<f(y))l=x;else u=y;}
    turns.push(at((l+u)/2));}
  const nodes=points.concat(turns).sort((a,b)=>a.t-b.t);
  for(let k=0;k<nodes.length;k++){if(k%64===0)await checkpoint(70+30*k/nodes.length);const r=nodes[k];if(!best||r.gap<best.gap)best=r;if(r.gap<1e-8 && !(k&&nodes[k-1].gap<1e-8))add(r);if(!k)continue;
    for(const target of new Set([rule.a,-rule.a])){const f=x=>delta(x.signed,target);let l=nodes[k-1],u=r,fl=f(l),fu=f(u);if(fl*fu<0&&Math.abs(fl-fu)<180){for(let n=0;n<50&&(u.t-l.t)*86400>0.1;n++){const mid=at((l.t+u.t)/2),fm=f(mid);if(fl*fm<=0)u=mid;else{l=mid;fl=fm;}}const hit=at((l.t+u.t)/2); if(hit.gap<0.0001){add(hit);if(hit.gap<best.gap)best=hit;}}}}
  await checkpoint(100);contacts.sort((a,b)=>a.t-b.t);return {...best,samples:count+1,contacts,turns};
}
function rectManualOffset(value,delta) {
  if(String(value).trim()==="" || !Number.isInteger(Number(value))) throw Error("Tam saniye girin.");
  const n=Number(value)+delta;
  if(!Number.isInteger(n)||Math.abs(n)>7200) throw Error("Aralık ±7200 saniye.");
  return n;
}
const r32Methods=["Regiomontanus · konum çemberi","Placidus klasik · orantılı yarı-yay (Ptolemaios)","RA farkı · yalnız karşılaştırma"];
function r32TargetName(t){return t<4?["ASC","MC","DSC","IC"][t]:names[t-4];}
function r32ArcLabel(a){return a===0?"Kavuşum":(a>0?"+":"−")+Math.abs(a)+"°";}
function r32MissingLabel(x){if(typeof x==="number")return names[x];const [i,t]=x.split(":").map(Number);return names[i]+" → "+r32TargetName(t);}
function r32Profile(opt){return (opt.target?r32Methods[opt.method]:"Dört eksen · ortak astronomik geometri")+" · "+["Zodyakal, enlem 0°","Mundan, gerçek RA/δ","Zodyakal, yalnız kavuşum gerçek enlem"][opt.mode]+" · "+(opt.key?"Ptolemaios 1°/yıl":"Naibod 0°59′08,33″/yıl");}
function r33GeoNames(){return [...names.slice(0,10),...starNames.map(n=>"✦ "+n)];}
function r33GeoIdentity(i){
 if(!Number.isInteger(i)||i<0||i>=10+starNames.length)return null;
 if(i<10)return "P:"+i;
 const id=r33StarIdentity(r33Catalog,starNames[i-10]);
 return id?"S:"+id:null;
}
function r33GeoLabel(i){return r33GeoNames()[i]??"Eksik";}
const r33Fmt=x=>Number.isFinite(x)?x.toFixed(5)+"°":"—";
function r33MapCoast(){return land.map(poly=>poly[0].map(([x,y],i)=>(i?"L":"M")+(x+180)+" "+(90-y)).join(" ")+"Z").join(" ");}
function relationshipTimeFilter(v,uncertain){return uncertain?chartTimeFilter(v,'Bilinmiyor'):v;}
function mapHorizonAngle(eq,lat,visible){return r33HourAngle(eq,lat,visible)??NaN;}
function r29VocIds(mode){return mode===1?[0,2,3,4,5,6,7,8,9]:[0,2,3,4,5,6];}
const R40_PALETTE=["#007b89","#a23aad","#c05a16","#3157b6","#a53662","#348343"];
function r40Degree(x){return deg(x);}
const R34_VI=[0,1,4,2,5,3,6,10,11,29];
const R34_VN=["Sun","Moon","Mars","Mercury","Jupiter","Venus","Saturn","Rahu","Ketu","Ascendant"];
function r34House(x,asc){const a=r34Sign(x),b=r34Sign(asc);return a===null||b===null?"—":r34Mod(a-b,12)+1;}
function r34Pos(x){
 const s=r34Sign(x);if(s===null)return "—";
 // Do not round across an actual nakshatra / varga border.
 const z=Math.max(0,Math.min(107999,Math.floor((x-s*30)*3600)));
 return signNames[s]+" "+Math.floor(z/3600)+"° "+pad(Math.floor(z/60)%60)+"′ "+pad(z%60)+"″";
}
function r34PadaLabel(index){
 const v=index*12000,s=Math.floor(v/108000),z=v%108000;
 return signNames[s]+" "+Math.floor(z/3600)+"° "+pad(Math.floor(z/60)%60)+"′ 00″";
}
function r34Circular(W,d){
 // Use local classical glyphs and options. The shared svgLayers adapter merges
 // global Western aspect/layer options and cannot be used for a Varga chart.
 const n=names.slice(),g=glyph.slice(),c=colors.slice();
 n[10]="Rahu";n[11]="Ketu";g[11]="☋";c[11]="#704eb1";
 const input={layers:[{name:"D"+d+" · Vedik",v:W}],list:range(7).concat([10,11]),glyph:g,names:n,signs,element,colors:c,aspect:false,orb:0,labels:true,rounded:false,view:{retro:false}};
 return anpRenderRings({...input,prepared:anpPrepareRings(input)});
}
function houseLabel(x, base) {
  const h2 = houseIndex(x, base);
  return h2 ? h2 + ". ev" : "Ev verisi eksik";
}
function filterButtons(node, q) {
  let terms = normalizeSearch(q).split(/\s+/), shown2 = 0, heading;
  const directMatch = terms.some(Boolean) && [...node.querySelectorAll("button[data-page]")].some((b) => terms.every((t2) => normalizeSearch(b.textContent+" "+(analysisEnglish[Number(b.dataset.page)-1]||"")).includes(t2)));
  for (const b of node.children) {
    if (b.tagName === "H4") {
      heading = b;
      b.hidden = true;
      continue;
    }
    if (b.tagName !== "BUTTON") continue;
    const keys = { 1: "natal", 42: "horary soru", 63: "rektifikasyon doğum saati", 69: "rektifikasyon", 17: "uranian dial 22,5 22.5 90 orta nokta", 21: "solar return", 23: "lunar return", 40: "asteroit asteroid chiron", 70: "de440 bsp", 73: "motor testler cl",74:"nihai kaynak referans bibliyografya kitap pdf" };
    let raw = normalizeSearch([directMatch ? "" : heading?.textContent, b.textContent, analysisEnglish[Number(b.dataset.page)-1], keys[b.dataset.page]].join(" "));
    b.hidden = !terms.every((t2) => raw.includes(t2));
    if (!b.hidden) {
      shown2++;
      if (heading) heading.hidden = false;
    }
  }
  node.scrollTop = 0;
  return shown2;
}
function classicalPosition(x){
  if(!uValid(x))return "Eksik";
  const k=Math.floor(x/30),s=Math.min(107999,Math.floor((x-k*30)*3600));
  return signNames[k]+" "+Math.floor(s/3600)+"°"+String(Math.floor(s/60)%60).padStart(2,"0")+"′"+String(s%60).padStart(2,"0")+"″";
}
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
function minorReferenceExtra(id){return ({"5":"Bitirmekte zorlanma","34":"Destek","128":"Suçlama","30":"Soyut düşünme","80":"Dostluk","16":"Kırılganlık","1181":"Bölünmüş sadakat","763":"Görünüş","433":"Yaşam tutkusu","26":"Ayrılık","93":"Strateji","1":"Bakım","2":"Onay arayışı","3":"İlişkide adalet","4":"İşe adanma","2060":"Bireysellik","1221":"Sevginin sınırları","1862":"Tekrarlanan krizler","407":"Karmaşık bağlantılar","1198":"Mahremiyet","273":"Tamamlanma","2063":"Aşırılık","4580":"Çocukluk","1864":"Tasarım","1108":"Besleme","78":"Doğayla bağ","75":"Bağımlılık","6":"Hizmet","100":"Sezgi","2212":"Ebeveyn çatışması","103":"Ortaklık hakları","944":"İlkelere bağlılık","2938":"Aidiyet","4950":"Mekân","430":"Beklentiler","10":"Temizlik","1566":"Risk alma","389":"Meslek","42":"Bütünleştirme","114":"Öğüt","97":"Başlangıç","120":"Araya girme","71":"Gurur","1143":"Uzaklaşma","171":"Aşırı tepki","3361":"Yas","2878":"Çözüm arayışı","55":"Beklenmedik sonuçlar","399":"Geçiş","3200":"Kontrolsüzlük","443":"Görsel hafıza","2254":"Kabullenme","1866":"Yeniden başlama","1170":"Dönüşüm","140":"Dönüşüm","896":"Bilinmezlik","2102":"Ulaşılamayan arzu","81":"Dans","466":"Adalet arayışı","1685":"Rekabet","447":"Tutku","1027":"Şifa sembolizmi","4581":"Şifa sembolizmi","4946":"Şifa sembolizmi","398":"Gecikme","358":"Çoklu uğraşlar","4464":"Güç"})[id]||''}
function uranianReference(name){return ({"Koç noktası":"Kamusal temas, toplumsal çevre","Cupido":"Aile, grup, sanat","Hades":"Geçmiş, araştırma, yıpranma","Zeus":"Yönlendirilmiş enerji, üretim","Kronos":"Yetki, yönetim, yeterlilik","Apollon":"Çoğalma, ticaret, bilim","Admetos":"Gecikme, engel, uzmanlaşma","Vulkanus":"Güç, etki, dayanma","Poseidon":"Fikirler, ilham, etik"})[name]||null;}
function dictionarySource(v){
 const page=({1:93,2060:94,3:98,103:98,2:103,93:103,4:113})[v.id];
 return {page,uranian:String(v.id).startsWith('uranian:'),extra:minorReferenceExtra(v.id)};
}

export {results_default, chartNames, eng, houses, cities, stationWindowText, modes, chartIdentity, bindPersonSelectSearch, starNames, r33Catalog, sign, S2, L, home, partnerID, scales, rectCategoryLabel, rectQuestionsDefault, rectQuestionMove, rectQuestionGroup, rectEventDate, rectEventLabel, rectEligible, rectRangePreview, rectManualOffset, r32Methods, r32TargetName, r32ArcLabel, r32MissingLabel, r32Profile, r33GeoNames, r33GeoIdentity, r33GeoLabel, r33Fmt, r33MapCoast, relationshipTimeFilter, mapHorizonAngle, r31Offset, r29VocIds, R40_PALETTE, r40Degree, R34_VI, R34_VN, r34Nm, r34House, r34Pos, r34PadaLabel, r34Circular, r36Relations, r36Sthana, r36Nathonnata, r36Paksha, R36_EPOCH, R36_ORDER, r36Ahargana, r36SolarTime, R36_KRANTI, r36Kranti, r36Ayana, r36WarCandidates, r36Drishti, r36Drik, r36Cheshta, r36KalaTotals, R37_EPOCH, R37_MEAN_RATE, R37_MEAN_EPOCH, R37_DISC, R37_MIN, r37Numeric7, r37MeanAt, r37CheshtaAt, r37PreKala, r37Yuddha, r37Kala, r37Combine, r37Unknown, R39_TYPES, R39_ZERO, R39_WEIGHTS, r39Mod, r39Madhya, r39Type, r39Dig, r39Bhava, R41_DASHA_TO_STRENGTH, r41Power, r41Pair, r41Luminaries, r41FromInputs, r41ScreenFmt, r41Cmp, R42_K, R42_GOOD, R42_BAD, R42_A, R42_S, R42_META, R42_ALIAS, r42Seq, r42Set, r42Exact, r42HouseGeometry, r42Nabhasa, houseLabel, filterButtons, classicalPosition, progressNotes, minorReferenceExtra, uranianReference, dictionarySource};
