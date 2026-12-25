function uranianTimedTable(rows,layers,d,orb) {
  const matches=points=>points.map(o=>esc(o.n)+' · '+(o.gap>=0?'+':'')+o.gap.toFixed(6)+'°').join('<br>');
  const result=uranianCombinedAxisData(rows,layers,d,orb).map(r=>{const f=uranianFormatMidpointRows([r])[0];return [f.n,pos(r.mid),f.natalDetail,f.transitDetail,matches(r.directed),matches(r.progressed)];});
  return '<details><summary>Birleşik eksen karşılaştırması ('+result.length+')</summary><small>Seçili natal odak, tarih, kadran ve kullanıcı tanımlı ortak açısal orb. Bu değer tarihsel kaynakta belirtilen toplam farkı değildir. Niggemann/Wagner, s. X: natal toplam farkı 2° (aynı eksende yarı toplam farkı 1°); progresyon toplam farkı 2–3′ (yarı toplam farkı 1–1,5′). Solar Arc: '+(layers.arc===null?'—':layers.arc.toFixed(6)+'°')+'. Progresyon: 1 gün / 365,2422 gün. İşaretli fark hareket yönü değildir. Eksik konumlar atlanır.</small>'+table(['Natal orta nokta','Boylam','Natal','Transit','Solar Arc','Sekonder progresyon'],result.map(r=>r.map(v=>v||'—')))+'</details>';
}
function uranianExtraPoints(j,engine){return uranianRelationshipIndicators(j,{cfg,names,builtNames,userBodies},uranianIndicatorProviders(createEphemerisService(sw,p),p,engine,minorIds,userBodies));}
function uranianCrossTable(A,B,labels,d,orb,options={}) {
  const r=uranianCrossPictures(A,B,labels,d,orb,{...options,limit:250});
  return '<details><summary>Kişiler arası Uranyen resimler ('+(r.total??r.length)+')</summary><small>Kadran '+d+'° · açısal orb '+orb+'° · ilk 250 sonuç. Orb, katlanmış boylamlar arasındaki farktır; iki orta noktanın toplam farkı ile aynı birim değildir. A ve B ayrı natal haritalardır. Gezegenler, düğüm, ASC ve MC; Uranyen ekranında seçili asteroidler ve açık ise varsayımsal göstergeler. Eksik konumlar atlanır; ortak bileşenli eşitlikler hariç.</small>'+table(['Tür','Sol taraf','Sağ taraf','Sol boylam','Sağ boylam','Eksen','Orb'],r.slice(0,250).map(x=>[x.type,esc(x.left),esc(x.right),x.a.toFixed(6),x.b.toFixed(6),x.axis,x.orb.toFixed(6)]))+'</details>';
}
function relationshipUranianTable(A,B,J,K,engine){
 const d=[360,90,45,22.5][cfg.relUDial??1]??90;
 const raw=String(cfg.relUOrb??1).trim().replace(',','.');const o=Number(raw);
 const controls=box(choose('relUDial','İlişki kadranı',['360°','90°','45°','22,5°'],1)+inp('relUOrb','Uranyen orb (0–5°)',1)+choose('relUMixed','Karma orta noktalar',['Hariç','Dahil'],0));
 if(!raw||!Number.isFinite(o)||o<0||o>5)return controls+note('Uranyen orb 0–5° olmalıdır.');
 return head('Uranyen ilişki analizi')+controls+uranianCrossTable(A,B,names,d,o,{mixed:cfg.relUMixed===1,extraA:uranianExtraPoints(J,engine),extraB:uranianExtraPoints(K,engine)});
}
function uranianAries(j,engine){return createEphemerisService(sw,p).aries(j,engine,p);}
function uranianPersonalTable(natal, transit, ariesNatal, ariesTransit) {
  const fmt=x=>x===null?"—":pos(x);
  return '<details><summary>Altı kişisel nokta</summary><table><thead><tr><th>Gösterge</th><th>Natal</th><th>Transit</th></tr></thead><tbody>'+uranianPersonalPoints(natal,transit,ariesNatal,ariesTransit).map(r=>'<tr><td>'+r.name+'</td><td>'+fmt(r.natal)+'</td><td>'+fmt(r.transit)+'</td></tr>').join('')+'</tbody></table><small>Koç noktası tropikal 0° referansının seçili zodyaktaki karşılığıdır. —: veri yok veya uygulanamaz. Seçili zodyak ve Ay düğümü ayarı kullanılır.</small></details>';
}
