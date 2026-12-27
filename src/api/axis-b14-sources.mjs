// Brief original paraphrases of published natal midpoint sample.
import {uranianPictureId} from './uranian-symbolism-identity.mjs';
const rows=[
 ['mercury-saturn-mc','mercury','saturn','mc',2,'Düşünceli bir içe yöneliş.','Thoughtful inward reflection.','Mercury = Saturn / Midheaven'],
 ['mc-venus-pluto','mc','venus','pluto',2,'Yoğun sevgi ve sanatsal hedefler.','Strong affection and artistic aspirations.','Midheaven = Venus / Pluto'],
 ['mc-venus-neptune','mc','venus','neptune',2,'Romantik idealler ve hayal kırıklığı olasılığı.','Romantic ideals and potential disillusionment.','Midheaven = Venus / Neptune'],
 ['neptune-node-mc','neptune','north-node','mc',3,'Hedefler ve sosyal bağlarda belirsizlik.','Ambiguity in aims and social ties.','Neptune = North Node / Midheaven'],
 ['saturn-mercury-jupiter','saturn','mercury','jupiter',3,'Kararlarda tereddüt ve düşünmeye zaman ayırma.','Uncertain decisions; time for reflection.','Saturn = Mercury / Jupiter'],
 ['saturn-mars-mc','saturn','mars','mc',3,'Kaygılara rağmen amaca odaklanma.','Focusing on goals despite worries.','Saturn = Mars / Midheaven'],
 ['sun-mars-node','sun','mars','north-node',3,'Ortak amaç için etkin işbirliği.','Active cooperation toward common aims.','Sun = Mars / North Node']
];
export const b14PublishedAxisRecords=Object.freeze(rows.map(([slug,focus,a,b,page,tr,en,equation])=>{
 const focusId='planet:'+focus,pair=Object.freeze(['planet:'+a,'planet:'+b]);
 return Object.freeze({id:'venables-2008-midpoint-'+slug,pictureId:uranianPictureId(3,focusId,pair),focusId,pair,tr,en,
 source:Object.freeze({author:'Julian Venables',title:'Solar Fire Midpoint Interpretations',publication:'Esoteric Technologies Pty Ltd · 2008',url:'https://alabe.com/solarfire_gold_files/Midpoint.pdf#page='+page,
 edition:'2008 published sample',reference:'p. '+page+' · Planets to Midpoints · '+equation,retrievedAt:'2026-12-27',scope:'natal-midpoint',harmonic:4,maxOrb:1,orbBasis:'published-sample-setting'})});
}));
