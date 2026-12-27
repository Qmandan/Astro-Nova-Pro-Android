// Original application editorial symbolism, not published interpretations.
// Pair and midpoint templates do not calculate aspects or imply a chart hit.
import {priorityAsteroidThemes} from './priority-asteroid-themes.mjs';
import {planetSymbolism} from './planet-symbolism.mjs';
import {getExpandedIndicatorSymbolism} from './indicator-symbolism.mjs';
import {listExpandedPublishedAxisCatalog} from './axis-source-catalog.mjs';
import {describePlanetMinorDetail} from './priority-interpretation-detail.mjs';
import {uranianPictureId} from './uranian-symbolism-identity.mjs';

const planets=['sun','moon','mercury','venus','mars','jupiter','saturn','uranus','neptune','pluto'];
const ids=Object.freeze([...planets.map(v=>'planet:'+v),...priorityAsteroidThemes.map(v=>'asteroid:'+v.mpc)]);
const idSet=new Set(ids);
const ast=new Map(priorityAsteroidThemes.map(v=>['asteroid:'+v.mpc,v]));
// Individually written, original pair themes, canonical unordered planet pairs.
const pairRows=[
 ['sun','moon','İrade ile duygusal gereksinimlerin uzlaşması; iç ve dış yaşam arasında tutarlılık.','Reconcile intention and emotional needs; align private and public life.'],
 ['sun','mercury','Kendini tanımlama ve düşüncelerini görünür kılma; görüşlerini yenilemeye açık olma.','Self-definition through ideas; remain open to revising opinions.'],
 ['sun','venus','Kimliği değerler ve yakınlık üzerinden ifade etme; onaydan bağımsız özdeğer.','Express identity through values and affection; self-worth beyond approval.'],
 ['sun','mars','İnisiyatif ve kararlılık; amaç ile aceleciliği ayırma.','Initiative and resolve; distinguish purpose from haste.'],
 ['sun','jupiter','Yaşam hedeflerine geniş bir perspektiften bakma; güveni gerçekçi ölçülerle dengeleme.','Broaden life aims; balance confidence with realistic limits.'],
 ['sun','saturn','Kimliği sorumluluklarla yapılandırma; başarıyı kendine değer vermenin tek ölçüsü yapmama.','Structure identity through responsibility without making achievement the sole measure of worth.'],
 ['sun','uranus','Kişisel özgünlük ve bağımsızlık; değişimi bilinçli seçme.','Personal originality and independence; choose change deliberately.'],
 ['sun','neptune','Kimlik ve hayal gücü ilişkisi; idealleri somut olanla ayırt etme.','Identity and imagination; distinguish ideals from concrete realities.'],
 ['sun','pluto','Öz irade ve güç dinamikleri; kendini yeniden tanımlama.','Self-direction and power dynamics; redefine identity.'],
 ['moon','mercury','Duyguları söze dökme; düşünce ile hissi birbirine karıştırmama.','Give feelings a voice; distinguish thoughts from emotions.'],
 ['moon','venus','Duygusal yakınlık ve konfor; ihtiyaçlar ile karşılıklı ilginin dengesi.','Emotional closeness and comfort; balance needs with mutual care.'],
 ['moon','mars','Duygusal tepki ve sınır koruma; tepki ile bilinçli eylemi ayırma.','Emotional response and boundary protection; separate reaction from deliberate action.'],
 ['moon','jupiter','Duygusal cömertlik ve aidiyet; aşırılık yerine sürdürülebilir destek.','Emotional generosity and belonging; favor sustainable support over excess.'],
 ['moon','saturn','Güvenlik ve sorumluluk; duyguları bastırmadan sınır kurma.','Security and duty; create boundaries without suppressing feelings.'],
 ['moon','uranus','Değişen duygusal ritimler; yakınlık ile kişisel alanın dengesi.','Changing emotional rhythms; balance closeness and personal space.'],
 ['moon','neptune','İmgelem ve duygusal duyarlılık; empati ile yansıtmayı ayırma.','Imagination and emotional sensitivity; distinguish empathy from projection.'],
 ['moon','pluto','Yoğun duygular ve güven ilişkisi; denetim yerine farkındalık.','Intense feelings and trust; favor awareness over control.'],
 ['mercury','venus','Nazik iletişim ve estetik düşünce; uzlaşırken kendi görüşünü koruma.','Tactful communication and aesthetic thinking; retain your perspective while compromising.'],
 ['mercury','mars','Hızlı düşünme ve açık ifade; tartışmada dinlemeye yer verme.','Quick thinking and direct speech; make room for listening in disagreement.'],
 ['mercury','jupiter','Bilgi arayışı ve geniş perspektif; genellemeleri ayrıntılarla sınama.','Curiosity and broad perspective; test generalizations against details.'],
 ['mercury','saturn','Planlı düşünme ve dikkat; katı yargı yerine düşünsel disiplin.','Methodical thought and care; intellectual discipline over rigid judgment.'],
 ['mercury','uranus','Yenilikçi düşünceler ve alışılmadık bağlantılar; fikirleri uygulanabilir kılma.','Innovative ideas and unexpected connections; make ideas workable.'],
 ['mercury','neptune','Sezgisel çağrışımlar ve yaratıcı dil; bilgiyi doğrulama gereği.','Intuitive associations and imaginative language; verify information.'],
 ['mercury','pluto','Derin araştırma ve ikna; iletişimde güç kullanımını fark etme.','Deep inquiry and persuasion; notice how power is used in communication.'],
 ['venus','mars','Yakınlık ve arzu; karşılıklı rıza ve bireysel isteklerin dengesi.','Affection and desire; balance mutual consent and personal wishes.'],
 ['venus','jupiter','Paylaşım ve keyif; cömertlikle ölçülülüğü bir arada tutma.','Sharing and enjoyment; combine generosity with moderation.'],
 ['venus','saturn','Bağlılık ve değerler; yükümlülük ile gönüllü yakınlığı ayırma.','Commitment and values; distinguish obligation from freely chosen closeness.'],
 ['venus','uranus','İlişkilerde özgünlük ve özgürlük; bağ kurarken esneklik.','Originality and freedom in relationships; flexibility in connection.'],
 ['venus','neptune','Romantik ideal ve yaratıcı beğeni; beklenti ile gerçekliği ayırma.','Romantic ideals and artistic appreciation; distinguish expectations from reality.'],
 ['venus','pluto','Bağlılık ve güçlü çekim; değerler ile sahiplenme arasındaki sınırı gözetme.','Attachment and strong attraction; respect the boundary between valuing and possessing.'],
 ['mars','jupiter','Girişim ve büyüme; enerjiyi sürdürülebilir hedeflere yöneltme.','Enterprise and growth; direct energy toward sustainable goals.'],
 ['mars','saturn','Eylem ve sabır; engeller karşısında aşamalı ilerleme.','Action and patience; advance in manageable steps through obstacles.'],
 ['mars','uranus','Ani girişim ve özgür hareket; değişim hızını yönetme.','Sudden initiative and freedom of action; manage the pace of change.'],
 ['mars','neptune','İdeal uğruna hareket ve belirsizlik; niyetleri açıklaştırma.','Action inspired by ideals amid ambiguity; clarify intentions.'],
 ['mars','pluto','Yoğun irade ve güç; baskı yerine yapıcı kararlılık.','Intense will and power; choose constructive resolve over pressure.'],
 ['jupiter','saturn','Genişleme ve yapı; fırsatları gerçekçi planla değerlendirme.','Expansion and structure; assess opportunities through practical planning.'],
 ['jupiter','uranus','Keşif ve özgürlük; yeni ihtimalleri deneyimle sınama.','Discovery and freedom; test new possibilities through experience.'],
 ['jupiter','neptune','İdealler ve anlam arayışı; inançla doğrulanabilir bilgiyi ayırma.','Ideals and the search for meaning; distinguish belief from verifiable information.'],
 ['jupiter','pluto','Büyüme ve etki; başarı arayışında güç ve sorumluluk ilişkisi.','Growth and influence; relate ambition to power and responsibility.'],
 ['saturn','uranus','Düzen ve yenilik; kalıcı olanla değişmesi gerekeni ayırt etme.','Order and innovation; distinguish what to preserve from what to change.'],
 ['saturn','neptune','Yapı ve hayal; ideallere gerçekçi sınırlar kazandırma.','Structure and imagination; give ideals realistic boundaries.'],
 ['saturn','pluto','Sınırlar ve köklü dönüşüm; sorumluluğu kontrolle karıştırmama.','Limits and deep transformation; avoid confusing responsibility with control.'],
 ['uranus','neptune','Yenilik ve kolektif idealler; özgün fikirleri somutlaştırma.','Innovation and shared ideals; turn imaginative ideas into concrete forms.'],
 ['uranus','pluto','Özgürleşme ve değişim gücü; yenilenmeyi yıkıcılıktan ayırma.','Liberation and the power of change; distinguish renewal from destruction.'],
 ['neptune','pluto','İdeal ve köklü dönüşüm; belirsizliği kesin hükme çevirmeme.','Ideals and deep transformation; resist turning uncertainty into certainty.']
];
const pairKey=(a,b)=>[a,b].sort().join('|');
const pairs=new Map(pairRows.map(([a,b,tr,en])=>[pairKey('planet:'+a,'planet:'+b),{tr,en}]));
export function listPriorityIndicators(locale='tr'){
 if(!['tr','en'].includes(locale))throw RangeError('Invalid locale');
 return ids.map(id=>{
  const p=planetSymbolism.get(id.slice(7)),a=ast.get(id);
  return {id,name:a?.name??(locale==='tr'?p.nameTr:p.nameEn),category:a?'minor-body':'planet',meanings:getExpandedIndicatorSymbolism(id,locale)};
 });
}
export function describePriorityCombination(focusId,components,locale='tr'){
 if(!['tr','en'].includes(locale))throw RangeError('Invalid locale');
 if(!idSet.has(focusId)||!Array.isArray(components)||![1,2,3].includes(components.length)||components.some(v=>!idSet.has(v))||new Set([focusId,...components]).size!==components.length+1)return null;
 const tr=locale==='tr',lookup=id=>{
  const a=ast.get(id),p=a?null:planetSymbolism.get(id.slice(7));
  return {id,name:a?.name??(tr?p.nameTr:p.nameEn),themes:a?(tr?a.tr:a.en):(tr?p.tr:p.en)};
 };
 const focus=lookup(focusId),others=components.map(lookup);
 const curated=components.length===1?pairs.get(pairKey(focusId,components[0])):null;
 const pair=components.length===2?pairs.get(pairKey(...components)):null;
 const focusPhrase=tr?'Odak olarak ':'As the focus, ';
 const themeText=others.map(v=>v.name+' ('+v.themes+')').join(' + ');
 const detail=components.length===1?describePlanetMinorDetail(focusId,components[0],locale):null;
 const details=components.length>1?components.map(id=>describePlanetMinorDetail(focusId,id,locale)).filter(Boolean):[];
 const baseText=detail?detail.text:curated?curated[locale]:focusPhrase+focus.name+' ('+focus.themes+')'+(tr?' şu temalarla birlikte değerlendirilir: ': ' is considered alongside: ')+themeText+'.'+(pair?' '+pair[locale]:'');
 const text=baseText+(details.length?(tr?' Bileşen düzeyinde (ayrı temas iddiası değildir): ':' Component-level reading (not a separate contact): ')+details.map(d=>lookup(d.planetId).name+' / '+lookup(d.minorId).name+': '+d.text).join(' · '):'');
 return {type:curated?'original-editorial-pair':'automated-symbolic-combination',focusId,components:[...components],text,locale,...(detail?{detail}:{}),...(details.length?{details}:{}),
   notice:tr?'Uygulama editoryal yorumu; kaynaklı birleşik yorum veya gerçekleşmiş harita teması değildir.':'Application editorial symbolism; not a published combined meaning or verified chart contact.'};
}
export function priorityCatalogStats(){return {planets:10,minorBodies:88,indicatorCount:ids.length,originalPlanetPairs:pairs.size,planetMinorPairs:880,allPairs:ids.length*(ids.length-1)/2,focusMidpoints:ids.length*(ids.length-1)*(ids.length-2)/2};}
export function searchPriorityIndicators(query='',locale='tr'){
 const fold=s=>String(s).toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ı/g,'i');
 const tokens=fold(query).trim().split(/\s+/).filter(Boolean);
 return listPriorityIndicators(locale).filter(r=>tokens.every(t=>fold([r.id,r.name,...r.meanings.flatMap(v=>[v.tr,v.en,v.text,v.author,v.reference])].join(' ')).includes(t)));
}
export function priorityReferenceSources(focusId,components,locale='tr'){
 if(!['tr','en'].includes(locale))throw RangeError('Invalid locale');
 if(!Array.isArray(components)||components.length!==2)return [];
 const pictureId=uranianPictureId(3,focusId,components);
 // Catalog reference, not an assertion of a calculated contact.
 return listExpandedPublishedAxisCatalog().filter(r=>r.pictureId===pictureId).map(r=>({...r,text:r[locale],type:'published-reference',matchedChart:false}));
}

// Coverage counts indicators, not overlapping texts or possible combinations.
export function prioritySourceCoverage(locale='tr'){
 const items=listPriorityIndicators(locale),sourced=v=>v.meanings.some(m=>m.type==='sourced');
 const planets=items.filter(v=>v.category==='planet'),minor=items.filter(v=>v.category==='minor-body');
 return {sourcedPlanets:planets.filter(sourced).length,planets:planets.length,
  sourcedMinorBodies:minor.filter(sourced).length,minorBodies:minor.length,
  pendingMinorBodies:minor.filter(v=>!sourced(v)).length,
  sourcedIndividualRecords:items.flatMap(v=>v.meanings).filter(m=>m.type==='sourced').length,
  mythologicalRecords:items.flatMap(v=>v.meanings).filter(m=>m.type==='mythological').length,
  exactPublishedPictures:listExpandedPublishedAxisCatalog().length};
}
