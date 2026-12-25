var studyGroups = [
  [
    "Doğum haritası",
    [
      3,
      4,
      5,
      6,
      8,
      9,
      11,
      12,
      16
    ]
  ],
  [
    "Öngörü teknikleri",
    [
      19,
      20,
      61,
      24,
      25,
      64,
      22,
      71,
      65,
      21,
      23,
      54,
      55,
      18,
      56,
      43,
      47
    ]
  ],
  [
    "Uranyen astroloji",
    [
      17
    ]
  ],
  [
    "Klasik astroloji",
    [
      13,
      14,
      15,
      42,
      49,
      58
    ]
  ],
  [
    "Vedik astroloji",
    [
      28,
      29,
      30,
      31,
      32,
      33,
      34,
      35,
      36
    ]
  ],
  [
    "İlişki astrolojisi",
    [
      26,
      50,
      51
    ]
  ],
  [
    "Asteroidler ve sabit yıldızlar",
    [
      40,
      1,
      2,
      41
    ]
  ],
  [
    "Açılar ve özel haritalar",
    [
      10,
      37,
      38,
      59,
      60,
      66,
      27,
      52
    ]
  ],
  [
    "Rektifikasyon",
    [
      63,
      69
    ]
  ],
  [
    "Coğrafi astroloji",
    [
      44,
      53,
      72
    ]
  ],
  [
    "Efemeris ve takvim",
    [
      39,
      48,
      57,
      62,
      67
    ]
  ],
  [
    "Araçlar ve raporlar",
    [
      7,
      45,
      68,
      46,
      70,
      73,
      74
    ]
  ],
  [
    "Medikal astroloji",
    [
      75
    ]
  ]
];
var titles = "Kraliyet yıldızları|Behennyan yıldızları|Antisya|Deklinasyon dışı|Ay fazı|Arap noktaları|Formül atölyesi|Ev karşılaştırması|Zodyak karşılaştırması|Paralel açılar|Element ve nitelik|Mizaç|Almuten Figuris|Nokta Almuten’i|Karşılıklı ağırlama|Sentez ve gölge|Uranyen kadranlar|Tutulmalar|Transit gökyüzü|Transit ve natal|Güneş dönüşü|Solar Arc|Ay dönüşü|Progres (İkincil İlerletim)|Minör ilerletim|Sinastri|Drakonik harita|D1–D12 Varga|Nakşatra ve Pada|Vimshottari Dasha|Vedik yogalar|Graha ve Rashi Drishti|Ashtakavarga|Shadbala|Atmakaraka|Rahu ve Ketu|Çoklu karşılaştırma|Açı tarayıcı|Günlük efemeris|Küçük gök cisimleri|Yıldız kataloğu|Soru astrolojisi|Zaman lordları|Astrokartografi|Rapor ve arşiv|Araç merkezi ve kapsam|Dinamik olay raporu|Grafik efemeris|Seçim astrolojisi|Kompozit|Davison|Harmonik ve yaş harmoniği|Relokasyon|Gezegen ve asteroit dönüşü|Ay fazı dönüşü|Doğum öncesi faz|Doğuş ve batış|Gezegen saatleri|Açı matrisi|Açı kalıpları ve harita şekilleri|Transit animasyonu|Ay takvimi ve boşlukta saatler|Doğum saati taraması|Tersiyer ilerletim|Sembolik direksiyon|Dört harita|Gökyüzü açı takvimi|Arşiv araması|Olaylarla rektifikasyon|JPL ve Swiss kontrolü|Primer direksiyonlar|Paran kesişimleri|Motor testleri ve kapsam|Nihai kaynaklar|Medikal astroloji · kaynak ve kapsam".split(
  "|"
);
var partial = [
  2,
  12,
  13,
  16,
  17,
  19,
  20,
  25,
  31,
  34,
  38,
  40,
  42,
  43,
  44,
  46,
  47,
  48,
  49,
  50,
  51,
  52,
  54,
  56,
  57,
  59,
  60,
  63,
  67,
  69,
  70,
  71,
  72,
  73
];

function normalizeSearch(s2) {
  return s2.toLocaleLowerCase("tr").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replaceAll("ı", "i").trim();
}
const analysisEnglish = ["Royal Stars", "Behenian Fixed Stars", "Antiscia Contra Antiscia", "Out of Bounds OOB", "Moon Phase Lunar Phase", "Arabic Parts Lots", "Formula Workshop", "House System Comparison", "Zodiac Comparison", "Parallel Contra Parallel Declination", "Elements Modalities", "Temperament", "Almuten Figuris", "Point Almuten", "Mutual Reception", "Synthesis Shadow", "Uranian Dial Midpoints 90 45 22.5", "Eclipses", "Transit Sky", "Transit Natal Chart", "Solar Return SR", "Solar Arc Güneş Yayı", "Lunar Return LR", "Secondary Progressions", "Minor Progressions", "Synastry", "Draconic Chart", "Divisional Charts Varga", "Nakshatra Pada", "Vimshottari Dasha", "Vedic Yogas", "Graha Rashi Drishti", "Ashtakavarga", "Shadbala", "Atmakaraka", "Rahu Ketu", "Multiple Chart Comparison", "Aspect Scanner Exact Contact", "Daily Ephemeris", "Minor Bodies Asteroids Chiron", "Fixed Star Catalog", "Horary Astrology", "Time Lords Profections", "Astrocartography", "Reports Archive", "Tools Center", "Dynamic Event Report", "Graphic Ephemeris", "Electional Astrology", "Composite Chart", "Davison Chart", "Harmonics Age Harmonic", "Relocation", "Planet Asteroid Returns", "Lunar Phase Return", "Prenatal Lunation", "Rising Setting", "Planetary Hours", "Aspect Matrix", "Aspect Patterns Chart Shapes Grand Trine Grand Cross Yod", "Transit Animation", "Lunar Calendar Void of Course Moon VOC", "Birth Time Scan Rectification", "Tertiary Progressions", "Symbolic Directions", "Four Charts", "Sky Aspect Calendar", "Archive Search", "Event Rectification", "JPL Swiss Ephemeris DE440 BSP", "Primary Directions", "Paran Crossings", "Engine Tests", "Sources References Bibliography", "Medical Astrology"];

function studyMenuData(){return studyGroups.map(([category,ids],group)=>({category,group,items:ids.map(id=>({id,title:titles[id-1],english:analysisEnglish[id-1],partial:partial.includes(id)}))}));}
function studySearchRows(rows,q){
  const keys = { 1: "natal", 42: "horary soru", 63: "rektifikasyon doğum saati", 69: "rektifikasyon", 17: "uranian dial 22,5 22.5 90 orta nokta", 21: "solar return", 23: "lunar return", 40: "asteroit asteroid chiron", 70: "de440 bsp", 73: "motor testler cl",74:"nihai kaynak referans bibliyografya kitap pdf" };
  const terms=normalizeSearch(q).split(/\s+/);
  const direct=terms.some(Boolean)&&rows.some(b=>terms.every(t=>normalizeSearch(b.text+" "+(analysisEnglish[b.id-1]||"")).includes(t)));
  return rows.map(b=>terms.every(t=>normalizeSearch([direct?"":b.category,b.text,analysisEnglish[b.id-1],keys[b.id]].join(" ")).includes(t)));
}

// UI-independent navigation metadata; rendering remains an adapter responsibility.
function studyRoute(id){
  if(!Number.isInteger(id)||id<1||id>titles.length)return null;
  const group=studyGroups.findIndex(([,ids])=>ids.includes(id));
  return {id,group,title:titles[id-1],english:analysisEnglish[id-1],screen:id===7?'formula':id===17?'dial':'tools',hash:id===17?null:'#analiz-'+id,uranian:id===17,showOrb:id!==74&&id!==75};
}
function studyRouteFromHash(hash){const m=typeof hash==='string'&&hash.match(/^#analiz-(\d+)$/);return m?studyRoute(Number(m[1])):null;}
function studyLaunchPlan(id,ready){const route=studyRoute(id);return !route?{status:'invalid',route:null}:!ready?{status:'loading',route}:{status:'ready',route};}

// R114: explicit data-only execution for migrated analysis IDs.
function synthesisData({positions,asc,model=0}){
  const indices=model===1?[0,1,29,2,3,4,5,6]:[0,1,29];
  const groups=n=>Array.from({length:n},(_,k)=>indices.filter(i=>{
    const x=i===29?asc:positions[i];
    return Math.floor(x/30)%n===k;
  }));
  const elements=groups(4),modalities=groups(3);
  const scores=Array.from({length:12},(_,i)=>elements[i%4].length+modalities[i%3].length);
  const max=Math.max(...scores);
  const winners=scores.flatMap((score,sign)=>score===max?[{sign,shadow:(sign+6)%12,score}]:[]);
  return {indices,elements,modalities,scores,winners};
}
function vedicNodes({rahu,asc=null}){
  const base=r34Sign(asc);
  return [rahu,rahu===null?null:r34Mod(rahu+180)].map((longitude,k)=>{
    const sign=r34Sign(longitude);
    return {index:k+10,longitude,sign,house:sign===null||base===null?null:r34Mod(sign-base,12)+1};
  });
}
function compareStudyCharts(id,input,service){
  const {J,engine,h,z,node,lat,lon,birthTimeStatus:status}=input;
  const columns=[...(id===8?calculationSettings.houses:calculationSettings.zodiacs)];
  const charts=columns.map(value=>{
    const settings={h,z,node,lat,lon,[id===8?'h':'z']:value};
    const chart=service.chart(J,engine,settings);
    if(!Array.isArray(chart)||chart.length!==31)throw Error('Invalid ephemeris chart');
    return chartDisplayTimeFilter(chart,status);
  });
  const start=id===8?17:0;
  const rows=Array.from({length:31-start},(_,k)=>{
    const index=start+k;
    return {index,values:charts.map(chart=>uValid(chart[index]?.[0])?chart[index][0]:null)};
  });
  return {columns,rows};
}
function scanStudyAspects({positions,left,right,angles,orb}){
  const matches=[];
  for(const i of left)for(const j of right??left){
    if(i===j||(!right&&i>j)||positions[i]==null||positions[j]==null)continue;
    const separation=Math.abs(diff(positions[i],positions[j]));
    const angle=angles.reduce((a,b)=>Math.abs(b-separation)<Math.abs(a-separation)?b:a);
    const difference=angle-separation;
    if(Math.abs(difference)<=orb)matches.push({i,j,angle,separation,difference});
  }
  return matches;
}
function studyCalculate(id,input,service){
  if(!studyRoute(id))throw Error("Geçersiz analiz");
  switch(id){
    case 1:case 2:case 41:return starStudyData({...input,id});
    case 8:case 9:return compareStudyCharts(id,input,service);
    case 19:case 20:return transitStudyEvents(id,input,service);
    case 47:case 48:case 67:return eventStudy(id,input,service);
    case 37:case 61:case 66:return chartStudy(id,input,service);
    case 63:return sensitivityStudy(input,service);
    case 69:return finishStudySteps(rectStudySteps(input,service));
    case 40:return minorCatalogStudy(input,service);
    case 68:return archiveStudy(input,service);
    case 70:return kernelStudy(input,service);
    case 71:return primaryDirectionStudy(input,service);
    case 38:return scanStudyAspects(input);
    case 5:{
      const elongation=mod2(input.moon-input.sun);
      return {elongation,phaseIndex:Math.floor(elongation/45),illuminationPercent:input.illumination==null?null:100*input.illumination};
    }
    case 16:return synthesisData(input);
    case 36:return vedicNodes(input);
    case 4:return reportDeclinationData(input);
    case 59:return reportAspectMatrix({...input,right:input.right??input.left,same:input.right===undefined},(a,b)=>Math.min(Math.abs(a-b),360-Math.abs(a-b)));
    case 3:return Array.from({length:10},(_,i)=>[i,input.positions[i],mod2(180-input.positions[i]),mod2(-input.positions[i])]);
    case 27:return solarArcShift(input.positions,-input.positions[10]);
    case 52:return harmonicChartData(input.positions,input.J,input.T,input.ageH,input.harmOrigin,input.status,input.factor);
    case 21:case 23:return service?chartStudy(id,input,service):solarLunarReturn(id===21?0:1,input.T,input.year,input.birthDate,input.positions,input.jan,input.long,input.scan);
    case 22:return solarArcShift(input.positions,solarArcSigned(input.positions[0],input.progressedSun));
    case 24:case 25:return service?chartStudy(id,input,service):progressionDatePlan(id,input.J,input.progress,input.cfg);
    case 26:return relationshipSynastryData(input.A,input.B,input.limit,input.home);
    case 50:return compositeChart(input.A,input.B,input.model);
    case 51:return relationshipDavisonData(input.ja,input.jb,input.a,input.b,input.c,input.d,input.model,input.uncertain,input.coords);
    case 53:return relocationCoordinates(input.lat,input.lon);
    case 54:case 55:case 56:return returnSearchPlan(id,input.J,input.T,input.positions,input.cfg,input.jan,input.long);
    case 64:return tertiaryProgressDate(input.J,input.T);
    case 65:return symbolicDirectionArc(input.J,input.T,input.sense,input.key,input.custom);
    case 7:return formulaPreviewData(...input.args);
    case 10:return medDeclinationData(input.dc);
    case 11:{const state=elementStateCore(input.positions,input.session,input.rawWeights);const result=elementResultH(state);return {state,result,quality:elementQualityData(result)};}
    case 12:return medTransfer20.transfer(input);
    case 13:{const result=classicalMatrixTotals(input.rows,input.edits,input.manual);return {...result,winners:result.complete?classicalWinners(result.totals):[]};}
    case 14:return classicalDignityScore(input.position,input.sect,input.mode,input.weights);
    case 15:return r30Reception(input.receiver,input.visitor,input.sect);
    case 17:return uranianDialLayout(input.list,input.focus,input.d,input.clockwise);
    case 42:return r30Horary(input.read,input.T,input.A,input.B,input.sect,input.days,input.policy,input.fixed);
    case 49:return r31ElectionScan(input);
    case 58:return r31HourEngine(input.sw,input.engine,input.lon,input.lat,input.offset);
    case 62:return r29VocCalendar(input.read,input.from,input.to,input.ids);
    case 75:return medGeometryData(input.positions,input.known,input.med);
    case 28:return input.positions.map(x=>r34Varga(x,input.division,input.d60));
    case 29:return input.positions.map(r34Nak);
    case 30:return r34Vimshottari(input.J,input.moon,input.T,input.unit,input.picks,input.fraction);
    case 31:return r38Yoga(input.positions,input.asc,input.speeds,input.mercury,input.gajaMode,input.kemaMode,input.labels);
    case 32:return {graha:r35GrahaDrishti(input.body,input.sign),rashi:r35RashiDrishti(input.sign)};
    case 33:return r35Ashtakavarga(input.positions,input.occupancy);
    case 34:return r35StrengthParts(input.positions,input.asc,input.mc);
    case 35:return r38Karaka(input.positions,input.rahu,input.mode);
    case 60:return {patterns:r40Patterns(input.points,input.orbs,input.modern,input.mixed),shapes:r29ChartTypes(input.positions)};
    case 6:{const names=input.names.slice(),positions=input.positions.slice();appendStandardLots(names,positions,input.sect);return {names,positions,indices:lotDisplayIndices(positions.length-31)};}
    case 18:return localEclipses(input.sw,input.from,input.to,input.engine,input.lon,input.lat);
    case 39:{
      const {start,count,ids,engine,z,node}=input;
      return dailyEphemerisRows(start,count,ids,input.read??((j,i)=>service.point(j,i,engine,{z,node})??[null,null]));
    }
    case 43:return {profections:tlProfections(input.J,input.T,input.birthDate,input.asc),firdaria:tlFirdaria(input.J,input.T,input.sect,input.nodeOrder),releasing:tlZRLevels(input.J,input.T,tlZRRoot(input.lots,input.kind),input.picks)};
    case 44:return astroMapData(input);
    case 57:return r31Rise(input.sw,input.T,input.i,input.engine,input.lon,input.lat,input.kind,input.center);
    case 72:return r33Parans(input.a,input.b,input.gst);
    default:throw Error("Bağımsız analiz bağlantısı henüz mevcut değil");
  }
}
function studyCalculationIds(){return [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,71,72,75];}
