// Source-backed individual readings, not proven effects or combined axis texts.
// Mythological name information is a distinct category, not astrology.
import {priorityAsteroidThemes} from './priority-asteroid-themes.mjs';
const centaur='https://www.melaniereinhart.com/melanie/astrologyarticles/chiron-and-centaurs.php';
const swiss='https://www.astro.com/swisseph-download/doc/swisseph.pdf';
const sourced=[
 [5145,'Melanie Reinhart',centaur,'Chiron and the Centaurs · Pholus','Küçük bir başlangıcın genişleyen sonuçları ve kuşaklardan taşınan temaların açığa çıkması.','A modest trigger with widening consequences and the emergence of inherited patterns.'],
 [7066,'Melanie Reinhart',centaur,'Chiron and the Centaurs · Nessus','Gücün kötüye kullanımına ilişkin örüntülerin fark edilmesi ve sonlandırılması.','Recognition and ending of patterns involving misuse of power.'],
 [90482,'Susanne Riedel (Astrodienst Astrowiki aktarımı)', 'https://www.astro.com/astrowiki/en/Orcus','Orcus · Pluto’s Brother: Orcus in the Underworld (2014)','Plüton sembolizminin gizli ve gölgede kalan yönlerine odaklanma.','Attention to concealed and shadow aspects of Plutonian symbolism.']
];
const myth=[
 [7,'Gökkuşağının habercisi.','Rainbow messenger.'],
 [8,'Çiçekler ve bahçeler.','Flowers and gardens.'],
 [9,'Sağduyu ve tedbir.','Prudence and foresight.'],
 [14,'Barışın kişileştirilmesi.','Personification of peace.'],
 [18,'Trajedi perisi.','Muse of tragedy.'],
 [19,'Talih tanrıçası.','Goddess of fortune.'],
 [22,'Destan perisi.','Muse of epic verse.'],
 [23,'Komedi perisi.','Muse of comedy.'],
 [27,'Müzik ve lirik şiir.','Music and lyric poetry.'],
 [30,'Astronomi perisi.','Muse of astronomy.'],
 [33,'İlahi ve hitabet.','Hymns and rhetoric.'],
 [62,'Şarkı ve dans.','Song and dance.'],
 [81,'Dans perisi.','Muse of dancing.']
];
const names=new Map(priorityAsteroidThemes.map(r=>[r.mpc,r.name]));
export const asteroidReferenceExpansion=Object.freeze([
 ...sourced.map(([mpc,author,source,reference,tr,en])=>({id:'b12-astrology-'+mpc,mpc,author,source,reference,tr,en,type:'sourced',contentKind:'editorial-paraphrase'})),
 ...myth.map(([mpc,tr,en])=>({id:'b12-myth-'+mpc,mpc,author:'Astrodienst · Swiss Ephemeris',source:swiss,reference:'Swiss Ephemeris 2.10.04 · 10 Appendix · pp. 97–99',tr,en,type:'mythological',contentKind:'name-origin-context'}))
].map(r=>Object.freeze({...r,name:names.get(r.mpc),retrievedAt:'2026-12-27'})));
