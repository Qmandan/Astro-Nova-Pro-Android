import {chartEngine as anpSharedEngine} from '../../api/chart-engine.mjs';
import {birthTimeStatus} from './birth-time-policy.mjs';
import {jd} from './calendar-core.mjs';
import {range} from './shared-helpers.mjs';
import {analysisEnglish, titles} from './study-menu.mjs';

function anpMergedStudy(module,input,service){const result=anpSharedEngine.studyExecute({module,input},service);if(!result.success)throw Error(result.errors[0].message);return result.data;}
function anpMergedPoints(values){return Array.from(values,x=>Number.isFinite(x)&&x>=0&&x<360?x:null);}
function aspectGrid(mode2) {
  const a2 = mode2 === 2 ? range(9).map((i2) => 22.5 * i2) : mode2 === 1 ? [0, 30, 45, 60, 72, 90, 120, 135, 144, 150, 180] : [0, 60, 90, 120, 180];
  return a2.flatMap((x) => x === 0 || x === 180 ? [x] : [x, -x]);
}
const dl06cP2Entry = (id,label) => ({key:"analysis:"+id, id, label:label||titles[id-1], english:typeof analysisEnglish==="undefined"?"":analysisEnglish[id-1]||""});
const dl06cP2Native = (key,label,english="") => ({key:"native:"+key,label,english});
const dl06cP2Pages = (ids)=>ids.map(id=>dl06cP2Entry(id));
const dl06cP2Catalog = [
 ["Kişiler",[dl06cP2Native("people","Kişi Kütüphanesi","People Saved Charts"),dl06cP2Native("sf","Solar Fire kişi içe aktar","SFcht import"),dl06cP2Entry(45,"Analiz Arşivi / Raporlar"),dl06cP2Entry(68),dl06cP2Native("history","Harita Geçmişi","History")]],
 ["Haritalar",[dl06cP2Native("mode-0","Doğum Haritası","Natal Chart"),dl06cP2Native("mode-1","Transit","Transit"),dl06cP2Entry(61,"Transit Animasyonu"),dl06cP2Native("mode-2","Çift Harita","Biwheel"),dl06cP2Native("mode-4","Üçlü Harita","Triwheel"),dl06cP2Entry(66,"Dörtlü Harita"),dl06cP2Entry(37,"Çoklu Harita Karşılaştırması"),dl06cP2Entry(24,"Sekonder Progresyon"),dl06cP2Entry(25),dl06cP2Entry(64),dl06cP2Entry(22,"Solar Arc"),dl06cP2Entry(71),dl06cP2Entry(65),dl06cP2Entry(21,"Solar Return"),dl06cP2Entry(23,"Lunar Return"),dl06cP2Entry(54),dl06cP2Entry(55),dl06cP2Entry(26,"Sinastri"),dl06cP2Entry(50,"Kompozit"),dl06cP2Entry(51,"Davison"),dl06cP2Entry(42,"Horary · Soru Haritası"),dl06cP2Entry(53,"Relokasyon Haritası"),dl06cP2Entry(28,"Vedik Varga Haritaları (D1–D12)"),dl06cP2Entry(27),dl06cP2Entry(52),dl06cP2Entry(56)]],
 ["Öngörüler",[dl06cP2Entry(19,"Kesin Temaslar · Transit–Transit"),dl06cP2Entry(20,"Kesin Temaslar · Transit–Natal"),...dl06cP2Pages([38,39,48,67,62,18,47,16])]],
 ["Rektifikasyon",dl06cP2Pages([63,69])],
 ["Uranyen",[dl06cP2Entry(17,"Uranyen Kadranlar"),dl06cP2Entry(7,"Formül Atölyesi"),dl06cP2Entry(40,"Asteroitler ve küçük cisimler")]],
 ["Geleneksel",dl06cP2Pages([13,14,6,49,43,15,58])],
 ["Vedik Astroloji",dl06cP2Pages([29,30,31,32,33,34,35,36])],
 ["Medikal",[dl06cP2Entry(75,"Medikal Astroloji")]],
 ["Element ve Mizaç",dl06cP2Pages([11,12])],
 ["Astrocoğrafya",dl06cP2Pages([44,72,57])],
 ["Araçlar",[...dl06cP2Pages([46,70,8,9,73]),dl06cP2Native("compare","Karşılaştırma ve test sonuçları")]],
 ["Kütüphane",[dl06cP2Native("dictionary","Anahtar Kelimeler ve Sözlük","Dictionary"),dl06cP2Entry(74,"Kaynaklar")]],
 ["Ayarlar",[dl06cP2Native("settings","Hesaplama Ayarları","Calculation settings"),dl06cP2Native("appearance","Uygulama Görünümü","Appearance theme")]]
];
const dl06cP2Tables = [["Harita Tabloları",dl06cP2Pages([1,2,3,4,5,10,41,59,60])]];
function dl06cP2SearchKey(value){return String(value??"").toLocaleLowerCase("tr-TR").normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/ı/g,"i").trim();}
function dl06cP2Filter(groups,category,query){
 const words=dl06cP2SearchKey(query).split(/\s+/).filter(Boolean);
 return groups.flatMap(([name,items])=>{
  if(category&&name!==category)return [];
  const entries=items.filter(item=>words.every(word=>dl06cP2SearchKey(name+" "+item.label+" "+item.english).includes(word)));
  return entries.length?[[name,entries]]:[];
 });
}
function dl06cP3Filtered(entries,query){const words=dl06cP2SearchKey(query).split(/\s+/).filter(Boolean);return entries.filter(v=>words.every(w=>dl06cP2SearchKey(v.name+" "+v.key).includes(w)));}
function dl06cP3ValidRecord(record){
 if(!record?.p)return false;const q=record.p;
 try{jd(q.date,q.time,q.zone);return q.lat!=null&&q.lon!=null&&String(q.lat).trim()!==""&&String(q.lon).trim()!==""&&Math.abs(+q.lat)<90&&Math.abs(+q.lon)<=180;}catch{return false;}
}
const dl06cP4GroupKey="anpPeopleGroupsV1",dl06cP4SlotKey="anpPeopleSlotsV1",dl06cP4CalcKey="anpCalcPrefsV1",dl06cP4OrbKey="anpOrbPrefsV1";
const dl06cP4NameKey=v=>dl06cP2SearchKey(v);
const dl06cP4Profile=r=>!!r?.p&&!r.studio;
const dl06cP4Meta=r=>({id:typeof r?.dl06cMeta?.id==="string"?r.dl06cMeta.id:"",group:typeof r?.dl06cMeta?.group==="string"?r.dl06cMeta.group:"",notes:typeof r?.dl06cMeta?.notes==="string"?r.dl06cMeta.notes:""});
function dl06cP4GroupNames(value){return [...new Map((Array.isArray(value)?value:[]).filter(v=>typeof v==="string"&&v.trim()&&v.trim()!=="*"&&v.trim().length<=60).map(v=>[dl06cP4NameKey(v.trim()),v.trim()])).values()].sort((a,b)=>a.localeCompare(b,"tr"));}
const dl06cP4Id=()=>typeof crypto?.randomUUID==="function"?crypto.randomUUID():"person-"+Date.now()+"-"+Math.random().toString(36).slice(2);
function dl06cP4PartnerKey(r){return JSON.stringify([r?.name,r?.p?.date,r?.p?.time,r?.p?.zone,r?.p?.lat,r?.p?.lon,r?.p?.place,birthTimeStatus(r?.p?.birthTimeStatus)]);}
const dl06cP4CalcFields=["engine","z","h","node"];
const dl06cP4SettingsGroups={
 "engine":{title:"Hesaplama Motoru",fields:[["engine","Hesaplama motoru"]]},
 "zodiac":{title:"Zodyak ve Ayanamsa",fields:[["z","Zodyak ve ayanamsa"]]},
 "houses":{title:"Ev Sistemleri",fields:[["h","Ev sistemi"]]},
 "calculation":{title:"Astrolojik Hesaplama Tercihleri",fields:[["node","Ay düğümü"]]}
};

export {anpMergedStudy, anpMergedPoints, aspectGrid, dl06cP2Entry, dl06cP2Native, dl06cP2Pages, dl06cP2Catalog, dl06cP2Tables, dl06cP2SearchKey, dl06cP2Filter, dl06cP3Filtered, dl06cP3ValidRecord, dl06cP4GroupKey, dl06cP4SlotKey, dl06cP4CalcKey, dl06cP4OrbKey, dl06cP4NameKey, dl06cP4Profile, dl06cP4Meta, dl06cP4GroupNames, dl06cP4Id, dl06cP4PartnerKey, dl06cP4CalcFields, dl06cP4SettingsGroups};
