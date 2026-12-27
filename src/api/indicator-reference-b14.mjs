// Published astrological themes, original brief paraphrases, never empirical claims.
import {priorityAsteroidThemes} from './priority-asteroid-themes.mjs';
import {planetSymbolism} from './planet-symbolism.mjs';
const names=new Map(priorityAsteroidThemes.map(r=>[r.mpc,r.name]));
const groups=[
 ['astrowiki','Astrodienst Astrowiki (site editorial)','https://www.astro.com/astrowiki/en/Planet','Planet',[
 ['sun','Bireysel kimlik ve bilinçli irade.','Identity and conscious intention.'],
 ['moon','Duygusal ihtiyaçlar ve bilinçdışı tepkiler.','Emotional needs and unconscious responses.'],
 ['mercury','Zihinsel süreçler ve bilgi alışverişi.','Mental activity and information exchange.'],
 ['venus','Estetik beğeni ve kişisel çekim.','Aesthetic taste and attraction.'],
 ['mars','Kendini ortaya koyma ve mücadele.','Self-assertion and conflict.'],
 ['jupiter','İyimserlik, inanç ve anlam arayışı.','Optimism, belief and meaning.'],
 ['saturn','Sınırlama yoluyla odak ve yapı.','Focus and structure through limits.'],
 ['uranus','Yerleşik düzenin bozulması ve özgürleşme.','Disrupting established order; liberation.'],
 ['neptune','Sınırların çözülmesi ve mistik deneyim.','Dissolving boundaries; mysticism.'],
 ['pluto','Köklü dönüşüm.','Profound transformation.']
 ]],
 ['kientz','Sue Kientz','https://www.uraniatrust.org/astrology/dwarf-planet-basics','Dwarf Planet Basics · 17 February 2026',[
 [136199,'Dışlananlarla özdeşleşme ve kapsayıcılık.','Identifying with outsiders; inclusion.'],
 [136108,'Yapma, onarma ve yeniden kurma.','Making, repairing and rebuilding.'],
 [136472,'Alışılmadık düşünce ve yenilikçilik.','Unconventional intellect and innovation.'],
 [225088,'Şefkatli özveri ve hassasiyet.','Compassionate giving and sensitivity.'],
 [50000,'Deneysel yaratıcılık ve sahne sanatları.','Playful experimentation and performance.'],
 [90377,'Sabır ve yılgınlığa karşı sebat.','Patience and persistence through discouragement.'],
 [90482,'Sınıflandırma, düzen ve kusursuzluk arayışı.','Classification, order and perfectionism.'],
 [28978,'Yerleşik kuralları sorgulama.','Challenging established conventions.'],
 [20000,'Öykü anlatımı; gerçek ile kurgu.','Storytelling; truth versus fabrication.']
 ]],
 ['burgess','Lizzie Burgess','https://backyardbanshee.com/divination/asteroid-astrology/','Asteroid Astrology',[
 [8,'Güzellik ve gelişim.','Beauty and growth.'],
 [9,'Beceri ve akıllıca strateji.','Craft and clever strategy.'],
 [11,'Müzik, reddedilme ve kıskançlık temaları.','Music, rejection and jealousy.'],
 [12,'Başarı ve hızlı ilerleme.','Success and swiftness.'],
 [13,'Bilgelik, rehberlik ve kitaplar.','Wisdom, guidance and books.'],
 [14,'Huzur ve barış.','Calm and peace.'],
 [15,'Yasa, yapı ve düzen.','Law, structure and order.'],
 [17,'Koruma ve güç dengesi.','Protection and power balance.'],
 [18,'Dramatik duygusal ifade.','Dramatic emotional expression.'],
 [19,'Talih ve başarı.','Fortune and success.'],
 [20,'Ticaret, yolculuk ve kültürel çeşitlilik.','Trade, travel and cultural diversity.']
 ]],
 ['whitehorse','Leah Whitehorse','https://www.leahwhitehorse.com/2011/10/05/asteroid-iris-the-rainbow-goddess/','Asteroid Iris: The Rainbow Goddess · Astrology',[
 [7,'Umut, birlik ve hakikati kendini aldatmadan ayırma.','Hope, unity and distinguishing truth from self-deception.']
 ]],
 ['astrofix','ASTROFIX (site editorial)','https://astrofix.net/asteroid-directory/','Asteroid Directory',[
 [43,'Karmaşık yollarda rehberlik.','Guidance through complexity.'],
 [105,'Özerklik ve koruyucu içgüdüler.','Autonomy and protective instincts.'],
 [94,'Uyanış ve yenilenme.','Awakening and renewal.'],
 [22,'İfadede yetkinlik.','Authority in expression.'],
 [34,'Sınırlar yoluyla dönüşüm.','Boundaries and transformation.'],
 [62,'Romantik yaratıcı esin.','Romantic creative inspiration.'],
 [27,'Müzikle ifade edilen neşe.','Joy expressed through music.'],
 [46,'İçsel sığınak ve adanmışlık.','Inner sanctuary and devotion.'],
 [149,'Koruyucu bakış.','Protective gaze.'],
 [57,'Bellek ve atalarla bağlantı.','Memory and ancestry.'],
 [33,'Kutsal sanat ve düşünsel adanma.','Sacred art and contemplation.'],
 [80,'Yakınlık ve duygusal dürüstlük.','Intimacy and emotional truth.'],
 [81,'Hareket ve ritim.','Movement and rhythm.'],
 [23,'Mizah ve hafiflik.','Humor and lightness.'],
 [30,'Astronomiye ilişkin kavrayış.','Astronomical insight.']
 ]]
];
const rows=groups.flatMap(([slug,author,source,section,entries])=>entries.map(([key,tr,en])=>{
 const minor=typeof key==='number',name=minor?names.get(key):planetSymbolism.get(key)?.nameEn;
 if(!name)throw Error('Unknown B14 indicator '+key);
 return Object.freeze({id:'b14-'+slug+'-'+key,pointId:(minor?'asteroid:':'planet:')+key,
 ...(minor?{mpc:key}:{}),name,tr,en,author,source,reference:section+' · '+name+(minor?' (#'+key+')':''),
 type:'sourced',contentKind:'editorial-paraphrase',retrievedAt:'2026-12-27'});
}));
if(new Set(rows.map(r=>r.id)).size!==rows.length)throw Error('Duplicate B14 reference');
export const b14IndicatorReferences=Object.freeze(rows);
const index=new Map();
for(const row of rows){const group=index.get(row.pointId)??[];group.push(row);index.set(row.pointId,group);}
export function getB14IndicatorReferences(id){return (index.get(id)??[]).map(r=>({...r}));}
