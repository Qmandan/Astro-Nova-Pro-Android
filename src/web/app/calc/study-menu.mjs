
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

export {studyGroups, titles, partial, normalizeSearch, analysisEnglish};
