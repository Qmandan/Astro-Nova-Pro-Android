function personSearchKey(value){return String(value??'').toLocaleLowerCase('tr-TR').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ı/g,'i').trim();}
function personSearchMatch(value,query){const key=personSearchKey(value);return personSearchKey(query).split(/\s+/).every(word=>key.includes(word));}
// Archive scan: each record supplies its own calculation settings.
function scanArchive(cases, cfg, {calculate, julianDay, sign, home}) {
 const matches=[];
 for (const [index,c] of cases.entries()) {
  if (!c.name.toLocaleLowerCase("tr").includes((cfg.findName || "").toLocaleLowerCase("tr"))) continue;
  const q=c.p;
  const v=calculate(julianDay(q.date,q.time,q.zone),q).map(x=>x?.[0]);
  const x=v[cfg.findPlanet||0], house=home(x,v);
  if (cfg.findSign && (x==null || sign(x)!==cfg.findSign-1) || cfg.findHouse && house!==cfg.findHouse) continue;
  matches.push({index,name:c.name,date:q.date,time:q.time,place:q.place,longitude:x,house});
 }
 return matches;
}

function archiveBackup(cases){return JSON.stringify({format:"AstroNova1",profiles:cases.map(c=>({name:c.name,p:c.p,refs:c.refs,threshold:c.threshold,eventStep:c.eventStep}))});}
function archiveRestore(text,{keys,allowed,birthTimeStatus,jd,snap}){
 const range=n=>Array.from({length:n},(_,i)=>i);
      let a2 = JSON.parse(text);
      if (a2.format !== "AstroNova1" || !Array.isArray(a2.profiles) || a2.profiles.length > 1e3)
        throw Error();
      let rows = a2.profiles.map((v) => {
        if (typeof v.name !== "string" || v.name.length > 160) throw Error();
        let q = {};
        for (let k of keys) {
          let x = k === "birthTimeStatus" ? birthTimeStatus(v.p[k]) : v.p[k];
          if (typeof x !== "string" || x.length > 160 || ["engine", "h", "node", "z"].includes(k) && !allowed(k,x))
            throw Error();
          q[k] = x;
        }
        if (!(Math.abs(+q.lat) < 90 && Math.abs(+q.lon) <= 180)) throw Error();
        jd(q.date, q.time, q.zone);
        jd(q.transit, q.tt, q.tz);
        return {
          ...snap(),
          p: q,
          name: v.name,
          threshold: [0.01, 0.1, 1, 10, 30, 60].includes(v.threshold) ? v.threshold : 60,
          eventStep: [8, 24, 48, 96].includes(v.eventStep) ? v.eventStep : 8,
          filterMode: 0,
          refs: range(4).map((k) => Object.fromEntries(Object.entries(v.refs?.[k] || {}).map(([key2, value]) => {
            if (!range(31).map(String).includes(key2) || !Number.isFinite(value) || value < 0 || value >= 360) throw Error();
            return [key2, value];
          }))),
          mode: 0,
          group: 0,
          tab: 0
        };
      });
 return rows;
}
function archiveInsert(cases,record){cases.unshift(record);return record;}
function archiveRemove(cases,index){return cases.splice(index,1)[0];}
function archiveClear(cases){cases.length=0;}

function sfImportRows(input,base,existing,validateDate){
 const key=(name,q)=>JSON.stringify([String(name).trim().toLocaleLowerCase('tr-TR'),q.date,q.time,q.zone,+q.lat,+q.lon]);
 const seen=new Set(existing.filter(r=>r.p).map(r=>key(r.name,r.p))),rows=[];let skipped=0;
 for(const v of input)try{
  if(v.issue)throw Error();
  const q={...base};for(const k of ['date','time','zone','place','lat','lon'])q[k]=String(v[k]??'');
  if(!q.lat.trim()||!q.lon.trim()||!q.zone.trim()||!(Math.abs(+q.lat)<90&&Math.abs(+q.lon)<=180))throw Error();
  validateDate(q.date,q.time,q.zone);validateDate(q.transit,q.tt,q.tz);
  const name=String(v.name||v.place||'Adsız').trim(),id=key(name,q);if(seen.has(id))throw Error();seen.add(id);
  rows.push({p:q,name,refs:[{},{},{},{}],mode:0,group:0,tab:0,focus:0,moving:2,angle:0,target:0,days:30,threshold:60,eventStep:8,filterMode:0,at:new Date().toLocaleString('tr-TR')});
 }catch{skipped++}
 return {rows,skipped};
}
function archiveLoad(storage){return JSON.parse(storage.anCases || "[]");}
function archiveSave(storage,records){storage.anCases=JSON.stringify(records);}

export {personSearchKey,personSearchMatch,scanArchive,archiveBackup,archiveRestore,archiveInsert,archiveRemove,archiveClear,sfImportRows,archiveLoad,archiveSave};
