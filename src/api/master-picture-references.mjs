import {uranianPictureId} from './uranian-symbolism-identity.mjs';
// Selected equation-specific themes. Harmonic and orb are conservative app filters.
const ids={SO:'sun',MO:'moon',ME:'mercury',VE:'venus',MA:'mars',JU:'jupiter',SA:'saturn',UR:'uranus',NE:'neptune',PL:'pluto'};
const rows=`
VE MO|Sevgiyi gösterme|Affection
MA MO|Gündelik etkinlik|Activity
JU MO|Hoşnutluk|Contentment
UR MO|Heyecanlı gün|Excitement
NE MO|Ruh haline bağlılık|Mood dependence
ME MA|Çalışma temposu|Work pace
ME JU|İyi niyet|Goodwill
JU ME|Sevindirici haber|Encouragement
SA ME|Kısıtları düşünme|Limitations
ME UR|Hızlı çağrışımlar|Quick associations
UR ME|Anlık fikirler|Spontaneity
ME NE|Yaratıcı esin|Inspiration
NE ME|Düşlere dalma|Daydreaming
ME PL|Fikir esnekliği|Adaptability
VE MA|Sevgi girişimi|Courtship
VE JU|Sevme sevinci|Delight
JU VE|Hobilerde başarı|Accomplishment
VE SA|İlişkide uyumsuzluk|Discord
SA VE|Duygusal çekince|Inhibition
VE UR|Duyguları dışavurma|Expressiveness
UR VE|Beklenmedik yakınlık|Surprise attraction
VE NE|Aşkta hassasiyet|Sensitivity
NE VE|Çekingenlik|Shyness
MA JU|Başarma sevinci|Triumph
JU MA|İş doyumu|Fulfilment
MA SA|Engellenmiş girişim|Obstruction
UR MA|Acelecilik|Haste
MA PL|Eşzamanlı projeler|Multitasking
JU SA|Başarı engeli|Setback
SA JU|Büyüklerden destek|Elder support
JU UR|Sevindirici sürpriz|Serendipity
UR JU|Olumlu birliktelik|Fellowship
JU NE|Geçici mutluluk|Fleeting joy
SA UR|Ani ayrılık|Separation
PL UR|Yaşam tarzında değişim|Lifestyle shift
`.trim().split('\n');
export const masterPictures=Object.freeze(rows.map(line=>{
 const [code,tr,en]=line.split('|'),[a,b]=code.split(' '),focusId='planet:'+ids[b],pair=Object.freeze(['planet:sun','planet:'+ids[a]]);
 return Object.freeze({id:'master-cafe-'+a+'-'+b,focusId,pair,pictureId:uranianPictureId(3,focusId,pair),tr,en,
 source:Object.freeze({author:'Cafe Astrology',publication:'Cafe Astrology',title:'Midpoint Pictures in Astrology',reference:'SO/'+a+'='+b,url:'https://cafeastrology.com/astrologytopics/midpointpictures.html',retrievedAt:'2026-12-28',scope:'natal-midpoint',harmonic:8,maxOrb:1,orbBasis:'conservative-application-policy'})});
}));

// Moon pairs checked against the exact equations, not against the reverse focal role.
const lunarRows=`
ME VE|İlk duygusal yakınlık|Early affection
VE ME|Annelik üzerine düşünme|Contemplating motherhood
ME MA|Hızlı karar verme|Prompt decisions
MA ME|İş hakkında tartışma|Workplace debate
ME JU|Gençlikte şans|Youthful fortune
JU ME|Neşeli sohbet|Cheerful dialogue
ME SA|Yavaş ve kalıcı öğrenme|Gradual retention
SA ME|Ciddi değerlendirme|Serious reflection
ME UR|Beklenmeyen gelişme|Unexpected developments
UR ME|Heyecan uyandıran haber|Stirring news
ME NE|Düşlere dalma|Daydreaming
NE ME|Canlı hayal gücü|Vivid imagination
ME PL|Bakış açısının dönüşmesi|Shifting outlook
PL ME|Çabuk kavrama|Rapid comprehension
VE MA|Sevdiği işe girişme|Acting from affection
MA VE|Rahat çalışma koşulları|Comfortable work setting
VE JU|Sevgide mutluluk|Joy in affection
JU VE|Uyumlu beraberlik|Shared harmony
VE SA|Anneden uzaklaşma|Maternal separation
SA VE|İlişkide yalnızlık|Marital loneliness
VE UR|Beklenmedik çekim|Sudden attraction
UR VE|Sevgiyi savunma|Defending affection
VE NE|Özverili sevgi|Generosity in love
NE VE|Gizli yakınlık|Hidden affection
VE PL|Sevginin filizlenmesi|Emerging affection
PL VE|Kısa süreli uyum|Brief harmony
MA JU|Düzenli iş ortamı|Orderly workflow
JU MA|Sevinçle harekete geçme|Joy inspiring action
MA SA|Çalışmanın kesintiye uğraması|Interrupted work
MA UR|Mesai düzeninde ani değişim|Abrupt schedule changes
UR MA|Yoğun hareketlilik|Burst of activity
NE MA|Gizli faaliyet|Concealed activity
`.trim().split('\n');
export const lunarPictures=Object.freeze(lunarRows.map(line=>{
 const [code,tr,en]=line.split('|'),[a,b]=code.split(' ');
 const focusId='planet:'+ids[b],pair=Object.freeze(['planet:moon','planet:'+ids[a]]);
 return Object.freeze({id:'master-lunar-'+a+'-'+b,focusId,pair,pictureId:uranianPictureId(3,focusId,pair),tr,en,
 source:Object.freeze({...masterPictures[0].source,reference:'MO/'+a+'='+b})});
}));
