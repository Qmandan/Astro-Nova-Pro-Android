
function birthTimeStatus(value){return ['Belirtilmemiş','Biliniyor','Yaklaşık','Bilinmiyor'].includes(value)?value:'Belirtilmemiş';}
function birthTimeUncertain(value){return birthTimeStatus(value)!=='Biliniyor';}
function chartDisplayTimeFilter(raw,status){return birthTimeStatus(status)==='Bilinmiyor'?chartTimeFilter(raw,status):raw;}
function chartTimeNotice(status){const t=birthTimeStatus(status);return t==='Bilinmiyor'?' | Doğum saati bilinmiyor: evler ve eksenler gizli.':t==='Biliniyor'?'':' | Evler ve eksenler geçici: doğum saati '+t.toLowerCase()+'.';}
function chartTimeFilter(raw,status){if(!birthTimeUncertain(status))return raw;const out=raw.slice();for(let i=17;i<=30;i++)out[i]=null;return out;}

export {birthTimeStatus, birthTimeUncertain, chartDisplayTimeFilter, chartTimeNotice, chartTimeFilter};
