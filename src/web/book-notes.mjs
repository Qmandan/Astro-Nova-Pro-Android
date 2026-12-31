// Einstein / Astro Nova Pro, Sade Eğitim, lessons 129–131, physical PDF pages.
// Only exact method + mover + unordered natal pair matches receive these summaries.
const notes={
 TMXK:[1052,'Aynı ortamda bulunmak görüşme kanıtı değildir. Konuşmayı belgeleyen tarihli bir kayıt ara.'],
 TMOW:[1053,'Katılım sayısı kalabalığı gösterebilir. Kişinin hissettiği baskı için kendi anlatımı gerekir.'],
 TSOZ:[1054,'Üretim ve tanıtım tarihlerini ayrı belgelerden kontrol et.'],
 TRML:[1055,'İlk ve son metinde konunun mu, anlatım biçiminin mi değiştiğini karşılaştır.'],
 TRJC:[1056,'Çalışmanın tanıtılmasıyla kişinin konuşmacı olarak katılmasını ayır.'],
 TRSH:[1057,'Geçmişe atıf bir düzeltme olmayabilir. Önceki ve yeni ölçümleri karşılaştır.'],
 PSKF:[1059,'Meslektaşlar arası dolaşım ve kamuya duyuru için ayrı kayıt ara.'],
 PRMU:[1060,'Bir dil değişikliğinin beklenmedik olup olmadığını ilk ve son programdan araştır.'],
 PRXF:[1061,'Metnin bir aracı üzerinden iletildiğini doğrulamak için yazışmalara bak.'],
 PMKO:[1062,'Tek seferlik katılım ile sürekli üyeliği ayrı kayıtlarla değerlendir.'],
 PSSM:[1063,'Uzun vadeli amacın gündelik düzene etkisini takvim veya günlükle sına.'],
 DROZ:[1065,'Hazırlık ve yayın sırasını taslak tarihleriyle araştır. Orb sıralaması olay sırası vermez.'],
 DMMP:[1066,'Anlatılan ile anlaşılanı karşılaştırmak için konuşma metni ve dinleyici notlarını incele.'],
 DMSL:[1067,'Geçici yoğunluğu kalıcı değişimden ayırmak için önceki ve sonraki dönemleri karşılaştır.']
}
export function note(code){
 const entry=notes[code]
 return entry?'İnceleme notu · '+entry[1]:'Bu formül için doğrulanmış yorum yok.'
}

// Group within one profile only. Adjacent samples do not establish continuous contact.
export function overview(rows){
 const dates=new Map(),last=new Map(),runs=[]
 for(const r of rows){
  if(!dates.has(r.t))dates.set(r.t,new Map())
  const groups=dates.get(r.t),key=r.code.slice(0,2)
  groups.set(key,(groups.get(key)||0)+1)
  let run=last.get(r.code)
  if(!run||r.t-run.end!==1){
   run={start:r.t,end:r.t,best:r}
   runs.push(run)
   last.set(r.code,run)
  }
  run.end=r.t
  if(r.diff<run.best.diff)run.best=r
 }
 return {dates,runs}
}
