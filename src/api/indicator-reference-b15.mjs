// Brief original summaries of astrological writing; community entries remain
// separately classified. No astronomical or predictive claims are made.
import {priorityAsteroidThemes} from './priority-asteroid-themes.mjs';
const names=new Map(priorityAsteroidThemes.map(r=>[r.mpc,r.name]));
const rows=[
 [24,'holmes','Mark Andrew Holmes','https://markandrewholmes.com/themis.html','24 Themis','Düzen ve hukuk kaygısı; eleştirel değerlendirme.','Concern for order and law; critical judgment.'],
 [26,'adams','Jessica Adams (Astrodienst Astrowiki aktarımı)','https://www.astro.com/astrowiki/en/Proserpina','Astrology','Geçişlerde aracılık, uzlaşı ve güç ilişkileri.','Mediation, compromise and power relations during transitions.'],
 [26,'wescott','Martha Lang-Wescott','https://marthalangwescott.com/basic-resources/','PROSERPINA','Alışılmış destekten ayrılma ve geçişlere verilen tepkiler.','Responses to separation from familiar support.'],
 [28,'wescott','Martha Lang-Wescott','https://marthalangwescott.com/asteroids-for-war/','Asteroids for War · 15 June 2025','Çatışma ve savaş teması (mundane sembolizm).','Conflict and warfare (mundane symbolism).','mundane'],
 [39,'lewis','James R. Lewis','https://ndl.ethernet.edu.et/bitstream/123456789/38614/1/16.pdf.pdf#page=425','The Astrology Book · Laetitia, p. 391','Neşe kaynakları ve ölçüsüz iyimserlik arasındaki denge.','Sources of gladness and the limits of optimism.'],
 [40,'path','Paths Astrology (site editorial)','https://www.pathstrology.com/post/more-unique-asteroids-in-the-natal-chart','Harmonia (40)','Müzikle ilgilenme, ses uyumu ve beceriyi geliştirme.','Musical interest, harmonizing and developing skill.'],
 [44,'path','Paths Astrology (site editorial)','https://www.pathstrology.com/post/fun-and-unique-asteroids-in-the-natal-chart-part-3','Nysa (44)','Yaşama sevinci, sahne sanatları ve yaratıcı ifade.','Enjoyment of life, theatrical arts and creative expression.'],
 [52,'wescott','Martha Lang-Wescott','https://marthalangwescott.com/subscribe/','Mundane Factors · Europa','Rıza dışı uzaklaştırılma teması (mundane sembolizm; olay tahmini değil).','Involuntary removal (mundane symbolism, not an event prediction).','mundane'],
 [60,'holmes','Mark Andrew Holmes','https://markandrewholmes.com/echo-a.html','60 Echo','Sesin yankılanması; başkalarını düşünmeden tekrar etme.','Resonance in speech; unreflective repetition of others.'],
 [76,'astopia','Astopia (site editorial)','https://astopia.com/en/blog/love-and-marriage-asteroids-in-astrology-c-100010','Freia','Romantik çekim ve tutkunun ifade edilmesi.','Expressing attraction and romantic passion.'],
 [78,'wescott','Martha Lang-Wescott','https://marthalangwescott.com/basic-resources/','DIANA','Hayvanlarla ve doğayla yakınlık; takip edilme ve kaçınma dinamikleri.','Affinity with animals and nature; pursuit and evasion dynamics.'],
 [118,'semira','Semira ve V. Vetash (Urania ansiklopedisi aktarımı)','https://urania.ru/Nae/P/peitho.htm','Пейто · 118','Duygusal ve imgesel ikna; sezgisel kavrayış.','Emotional and imaginative persuasion; intuitive understanding.'],
 [157,'mapping','Mapping Your Soul Astrology (site editorial)','https://mappingyoursoulastrology.substack.com/p/asteroid-dejanira-in-astrology','Asteroid Dejanira in Astrology','İlişkilerde manipülasyon örüntülerini tanıma, kendi söz hakkını koruma.','Recognizing manipulation patterns and preserving personal agency.'],
 [192,'holmes','Mark Andrew Holmes','https://markandrewholmes.com/nausikaa.html','192 Nausikaa','Yakınlık kurmak zorunda kalmadan konuksever ve açık olma.','Hospitality and openness without requiring intimacy.'],
 [221,'holmes','Mark Andrew Holmes','https://markandrewholmes.com/eos.html','221 Eos','Başlangıçlar, şafak ve dikkatin yön değiştirmesi.','Beginnings, dawn and redirected attention.'],
 [432,'take','TAKE Astrology (site editorial)','https://takeastrology.com/asteroids-in-astrology/','432 PYTHIA','Sembolleri ve sezgisel anlamları yorumlama; belirsizlik.','Interpreting symbols and intuitive meanings; ambiguity.'],
 [763,'wescott','Martha Lang-Wescott','https://marthalangwescott.com/basic-resources/','CUPIDO-A (asteroid, not TNP)','Görünüşe verilen önem, estetik ilgi ve ilişkisel çekim.','Attention to appearance, aesthetic interests and attraction.'],
 [875,'take','TAKE Astrology (site editorial)','https://takeastrology.com/asteroids-in-astrology/','875 NYMPHE','Doğayla bağ, oyunbaz ifade ve özgürlük ihtiyacı.','Connection with nature, playful expression and independence.'],
 [10199,'reinhart','Melanie Reinhart','https://www.melaniereinhart.com/melanie/CharikloNEW.htm','Chariklo','Zıtlıkları sakin biçimde taşıma, destek verirken kendi sınırlarını gözetme.','Holding opposing tensions steadily while respecting personal boundaries.'],
];
const community=[
 [29,'Amphitrite','Yaratıcı ifade ve hayal gücü.','Imaginative expression.'],
 [65,'Cybele','Doğayla ilişki ve koruyucu üretkenlik.','Connection with nature and protective creativity.'],
 [66,'Maja','Büyümeyi ve gelişmeyi besleme.','Nurturing growth.']
];
const make=([mpc,slug,author,source,reference,tr,en,scope='individual-symbolism'],type)=>{
 if(!names.has(mpc))throw Error('Unknown B15 MPC '+mpc);
 return Object.freeze({id:'b15-'+slug+'-'+mpc,mpc,pointId:'asteroid:'+mpc,name:names.get(mpc),author,source,reference,tr,en,type,sourceScope:scope,
 contentKind:'editorial-paraphrase',retrievedAt:'2026-12-27'});
};
export const b15IndicatorReferences=Object.freeze([
 ...rows.map(r=>make(r,'sourced')),
 ...community.map(([mpc,name,tr,en])=>make([mpc,'community','Astrologers’ Community (forum derlemesi)','https://astrologyweekly.com/threads/collection-of-asteroid-keywords.104178/','Collection of asteroid keywords · '+name+' #'+mpc,tr,en],'community-reference'))
]);
if(new Set(b15IndicatorReferences.map(r=>r.id)).size!==b15IndicatorReferences.length)throw Error('Duplicate B15 source ID');
const index=new Map();
for(const r of b15IndicatorReferences){const a=index.get(r.pointId)??[];a.push(r);index.set(r.pointId,a);}
export function getB15IndicatorReferences(id){return (index.get(id)??[]).map(r=>({...r}));}
