import {medFoodCatalog} from '../data/tables.mjs';

function medFoodRows(query='',category='',quality='') {
 const norm=v=>String(v??'').toLocaleLowerCase('tr');
 return medFoodCatalog.foods.filter(f=>(!category||f.category===category)&&norm([f.name,f.english].join(' ')).includes(norm(query.trim()))).flatMap(f=>(f.source_records||[]).filter(r=>!quality||[r.thermal,r.moisture].some(v=>norm(v).includes(norm(quality)))).map(r=>[f.name,f.category,r.thermal,r.thermal_degree,r.moisture,r.moisture_degree,[r.author,r.work,r.edition,r.locator].filter(Boolean).join(' · '),[r.status,r.note].filter(Boolean).join(' · ')]));
}

export {medFoodRows};
