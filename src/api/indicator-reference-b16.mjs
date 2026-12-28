// Namesake evidence and a separately classified astrological case study.
// The name references do not establish natal meanings.
import {priorityAsteroidThemes} from './priority-asteroid-themes.mjs';
const names=new Map(priorityAsteroidThemes.map(r=>[r.mpc,r.name]));
const book='https://ndl.ethernet.edu.et/bitstream/123456789/32939/1/Lutz%20D.%20Schmadel.pdf';
const rows=[
 [29,18,'Poseidon’un eşi Amphitrite, deniz mitolojisine aittir.','Amphitrite, Poseidon’s consort, belongs to sea mythology.'],
 [65,21,'Frigya tanrıçası Kybele, Rhea ile özdeşleştirilmiştir.','The Phrygian goddess Cybele is associated with Rhea.'],
 [66,21,'Pleiadlardan Maia, Hermes’in annesidir.','Maia, a Pleiad, is Hermes’s mother.'],
 [85,23,'Inakhos’un kızı Io, dönüşüm ve yolculuk anlatısında yer alır; aynı adlı Jüpiter uydusundan farklıdır.','Io, daughter of Inachus, features in a transformation and journey myth; distinct from Jupiter’s eponymous moon.'],
 [122,26,'İskandinav mitolojisindeki Freyr’in eşi Gerðr.','Gerðr, Freyr’s consort in Norse myth.'],
 [158,29,'Adın kaynağı kesin değildir: Asklepios’un annesi Koronis veya Hyades üyelerinden biri olabilir.','The namesake is uncertain: Asclepius’s mother Coronis or a member of the Hyades.'],
 [186,31,'Chateaubriand’ın Les Natchez ile ilişkili edebî karakteri Céluta.','Céluta, a literary character of Chateaubriand associated with Les Natchez.'],
 [230,35,'Helle adıyla da bilinen Athamas ve Nephele’nin kızı; Phrixus’un kız kardeşi.','Helle, daughter of Athamas and Nephele, and sister of Phrixus.'],
 [381,46,'Yunan mitinde mür ağacına dönüşen ve Adonis’in annesi olan Myrrha.','Myrrha, transformed into a myrrh tree in Greek myth and mother of Adonis.']
];
const common=mpc=>({mpc,pointId:'asteroid:'+mpc,name:names.get(mpc),contentKind:'editorial-paraphrase',retrievedAt:'2026-12-27'});
export const b16IndicatorReferences=Object.freeze([
 ...rows.map(([mpc,page,tr,en])=>Object.freeze({...common(mpc),id:'b16-name-'+mpc,type:'name-context',sourceScope:'namesake',author:'Lutz D. Schmadel',source:book,reference:'Dictionary of Minor Planet Names · 5th ed. · p. '+page+' · ('+mpc+') '+names.get(mpc),tr,en})),
 Object.freeze({...common(158),id:'b16-george-158',type:'sourced',sourceScope:'natal-case-study',author:'Demetra George',source:'https://demetra-george.com/blog/april-2013-astrology-news/',reference:'Obama and the Asteroid Healers · 28 March 2013',tr:'Yazar, belirli bir natal haritada Koronis’i sağlık hizmetleri temasıyla ilişkilendirir; genel natal kural veya sağlık tahmini değildir.',en:'The author relates Koronis to health-care symbolism in one natal case, not a general natal rule or a health prediction.'})
]);
export function getB16IndicatorReferences(id){return b16IndicatorReferences.filter(r=>r.pointId===id).map(r=>({...r}));}
