// Independently researched B10 source records. Brief editorial themes rather
// than the published interpretation text. No natal geometry is calculated here.
import {uranianPictureId} from './uranian-symbolism-identity.mjs';

const cafe=Object.freeze({
 author:'Cafe Astrology (site editorial)',title:'Midpoints in Astrology',
 publication:'Cafe Astrology',url:'https://cafeastrology.com/astrologytopics/midpoints.html',
 edition:'undated web article',retrievedAt:'2026-12-27',scope:'natal-midpoint',
 harmonic:8,maxOrb:1,orbBasis:'conservative-application-policy'
});
const solar=Object.freeze({
 author:'Julian Venables',title:'Solar Fire Midpoint Interpretations',
 publication:'Esoteric Technologies Pty Ltd · 2008',
 url:'https://alabe.com/solarfire_gold_files/Midpoint.pdf',edition:'2008 published sample',
 retrievedAt:'2026-12-27',scope:'natal-midpoint',harmonic:4,maxOrb:1,
 orbBasis:'published-sample-setting'
});
function make(base,prefix,entries){
 return entries.map(([slug,focus,a,b,tr,en,reference])=>{
  const focusId='planet:'+focus,pair=Object.freeze(['planet:'+a,'planet:'+b]);
  return Object.freeze({id:prefix+slug,pictureId:uranianPictureId(3,focusId,pair),
   focusId,pair,tr,en,source:Object.freeze({...base,reference})});
 });
}
const cafeRecords=make(cafe,'cafe-midpoint-',[
 ['mercury-venus-mars','mercury','venus','mars','İlişkiler üzerine düşünme ve konuşma.','Reflecting on and discussing relationships.','How do we go about interpreting the midpoints? · Mercury=Venus/Mars'],
 ['sun-venus-mars','sun','venus','mars','Romantik bağların kimlikteki yeri.','Romance as part of personal identity.','How do we go about interpreting the midpoints? · Sun=Venus/Mars'],
 ['moon-sun-saturn','moon','sun','saturn','Duygusal mesafe ve aile yükümlülükleri.','Reserved feelings and family duties.','How do we go about interpreting the midpoints? · Moon=Sun/Saturn'],
 ['mercury-mars-jupiter','mercury','mars','jupiter','Karar alırken ayrıntıları gözden kaçırma eğilimi.','Overlooking details when deciding.','How do we go about interpreting the midpoints? · Mercury=Mars/Jupiter']
]);
const solarRecords=make(solar,'venables-2008-midpoint-',[
 ['moon-saturn-uranus','moon','saturn','uranus','Duygusal baskı altında özgürleşme isteği.','Seeking freedom amid emotional pressure.','Planets to Midpoints · Moon = Saturn / Uranus'],
 ['mercury-sun-venus','mercury','sun','venus','Sevgi konusunda akılcı ve yaratıcı iletişim.','Reasoned, creative dialogue about affection.','Planets to Midpoints · Mercury = Sun / Venus'],
 ['uranus-node-asc','uranus','north-node','asc','Sosyal ilişkilerde yenilik ve sürpriz.','Novelty and surprise in social connections.','Planets to Midpoints · Uranus = North Node / Ascendant'],
 ['jupiter-mars-saturn','jupiter','mars','saturn','Çalışma azmi ile dinlenmenin dengesi.','Balancing determined effort with leisure.','Planets to Midpoints · Jupiter = Mars / Saturn'],
 ['jupiter-venus-uranus','jupiter','venus','uranus','Sıra dışı estetik ve ani beğeniler.','Unconventional aesthetics and spontaneous attractions.','Planets to Midpoints · Jupiter = Venus / Uranus'],
 ['venus-sun-mars','venus','sun','mars','İlişkilerde enerjik ve kararlı ifade.','Energetic, purposeful expression in relationships.','Planets to Midpoints · Venus = Sun / Mars'],
 ['venus-uranus-mc','venus','uranus','mc','Kişisel tarzda özgünlük ve yakınlıkta açıklık.','Original style and openness in expressing affection.','Planets to Midpoints · Venus = Uranus / Midheaven'],
 ['asc-moon-jupiter','asc','moon','jupiter','İyimser ve cömert bir toplumsal yaklaşım.','An upbeat, generous social manner.','Planets to Midpoints · Ascendant = Moon / Jupiter'],
 ['asc-venus-mars','asc','venus','mars','Sevgi ve tutkuyu ifade etme.','Expressing affection and passion.','Planets to Midpoints · Ascendant = Venus / Mars'],
 ['pluto-mars-mc','pluto','mars','mc','Bir amaca yoğun biçimde yönelme.','Intense commitment to a goal.','Planets to Midpoints · Pluto = Mars / Midheaven']
]);
export const additionalPublishedAxisRecords=Object.freeze([...cafeRecords,...solarRecords]);
