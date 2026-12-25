# CLEAN-SOURCE 03 — Temizlik notu

- legacy-web/index.html — Otomatik üretilen eski arayüz test çıktısı; kaynak paketinde tutulmaz. `node scripts/restore-build.cjs` ile oluşturulur. Önceki kopya arşivde korunur; yeni çıktı eski kopyayla birebir aynı değildir.
- src/engine/application-bundle.html — Eski birleşik HTML arşivi; incelenen üretim ve test kodlarında doğrudan başvuru bulunmadı. Önceki pakette korunur.
- Doğrulama: restore-build, r181-ui, uranian-direction, r183-build, r64-independence, r285-api-coverage başarılı.

# Açıklamalı dosya rehberi

Dosya adlarından ve klasör görevlerinden türetilen kısa açıklamalar; her fonksiyonun semantik denetimi değildir.
www ve legacy-web yeniden üretilebilir; eski legacy çıktısı MASTER-FINAL içinde saklanır.

```text
.github/ — Alt kaynak klasörü
  workflows/ — Alt kaynak klasörü
    verify.yml — Kaynak veya veri: verify
KATMANLAR.md — Kaynak veya veri: KATMANLAR
MASTER-FINAL-OKU.txt — Kaynak veya veri: MASTER FINAL OKU
R296-CIHAZ-TESTLERI.md — Kaynak veya veri: R296 CIHAZ TESTLERI
README-R184.txt — Kaynak veya veri: README R184
examples/ — Örnek kullanım
  birth-time.mjs — Kaynak veya veri: doğum zaman
  catalog-studies.mjs — Kaynak veya veri: katalog studies
  chart-studies.mjs — Kaynak veya veri: harita studies
  study-comparison.mjs — Kaynak veya veri: analiz karşılaştırma
scripts/ — Derleme araçları
  audit.ps1 — Derleme aracı: denetim
  build-admin-data.cjs — Derleme aracı: üretim idari veri
  build-chart-api.cjs — Derleme aracı: üretim harita API
  build-ephemeris-api.cjs — Derleme aracı: üretim efemeris API
  build-profile-api.cjs — Derleme aracı: üretim profil API
  build-render-engine.cjs — Derleme aracı: üretim çizim motor
  build-swiss-provider.cjs — Derleme aracı: üretim Swiss sağlayıcı
  build-unified.cjs — Derleme aracı: üretim birleşik
  build.ps1 — Derleme aracı: üretim
  restore-build.cjs — Derleme aracı: yeniden oluşturma üretim
  sync-uranian-renderer.cjs — Derleme aracı: eşitleme Uranyen çizim
src/ — Asıl ve üretime girdi olan kaynaklar
  api/ — Merkezi API kaynakları
    admin-data.mjs — Kaynak veya veri: idari veri
    admin-service.mjs — Kaynak veya veri: idari servis
    angular-format.mjs — Kaynak veya veri: açısal biçim
    archive-core.mjs — Kaynak veya veri: arşiv çekirdek
    atlas-core.mjs — Kaynak veya veri: atlas çekirdek
    calendar-core.mjs — Kaynak veya veri: takvim çekirdek
    chart-api.js — Kaynak veya veri: harita API
    chart-engine.mjs — Kaynak veya veri: harita motor
    civil-engine.mjs — Kaynak veya veri: takvim ve sivil zaman motor
    ephemeris-core.mjs — Kaynak veya veri: efemeris çekirdek
    file-core.mjs — Kaynak veya veri: dosya çekirdek
    parameters-core.mjs — Kaynak veya veri: parametreler çekirdek
    render-engine.mjs — Kaynak veya veri: çizim motor
    report-core.mjs — Kaynak veya veri: rapor çekirdek
    ring-data.mjs — Kaynak veya veri: halka veri
    settings-core.mjs — Kaynak veya veri: ayarlar çekirdek
    shared-helpers.mjs — Kaynak veya veri: ortak yardımcılar
    solar-fire.mjs — Kaynak veya veri: solar Fire
    star-validation.mjs — Kaynak veya veri: star doğrulama
    star-wasm.mjs — Kaynak veya veri: star WASM
    storage-core.mjs — Kaynak veya veri: depolama çekirdek
    study-contract.js — Kaynak veya veri: analiz sözleşme
    study-runtime.mjs — Kaynak veya veri: analiz çalışma zamanı
    swiss-provider.mjs — Kaynak veya veri: Swiss sağlayıcı
    wasm-memory.mjs — Kaynak veya veri: WASM bellek
  astrology/ — Astroloji hesaplama kaynakları
    audit.js — Kaynak veya veri: denetim
    besin-mizac-katalog.json — Kaynak veya veri: besin mizac katalog
    catalog.js — Kaynak veya veri: katalog
    classical-core.js — Kaynak veya veri: klasik çekirdek
    election-core.js — Kaynak veya veri: eleksiyon çekirdek
    formulas.js — Kaynak veya veri: formulas
    horary-core.js — Kaynak veya veri: horary çekirdek
    keywords.js — Kaynak veya veri: keywords
    lilly-temperament.js — Kaynak veya veri: lilly mizaç
    lots-core.js — Kaynak veya veri: Arap noktaları çekirdek
    medical-geometry.js — Kaynak veya veri: medikal geometry
    medical-library.js — Kaynak veya veri: medikal library
    primary-directions-core.js — Kaynak veya veri: primer direksiyonlar çekirdek
    reference-registry.js — Kaynak veya veri: referans kayıt
    star-study.js — Kaynak veya veri: star analiz
    temperament-analysis.js — Kaynak veya veri: mizaç analysis
    temperament-core.js — Kaynak veya veri: mizaç çekirdek
    temperament-interpretation.js — Kaynak veya veri: mizaç interpretation
    temperament-transfer.js — Kaynak veya veri: mizaç transfer
    vedic-core.js — Kaynak veya veri: Vedik çekirdek
  charts/ — Harita çizim kaynakları
    birth-time-policy.js — Kaynak veya veri: doğum zaman kural
    comparison-engine.js — Kaynak veya veri: karşılaştırma motor
    current-main-aspects.js — Kaynak veya veri: current main aspects
    current-main-frame.js — Kaynak veya veri: current main frame
    current-main-ring.js — Kaynak veya veri: current main halka
    current-ui-rings.js — Kaynak veya veri: current ui rings
    export.js — Kaynak veya veri: dışa aktarım
    indicator-catalog.js — Kaynak veya veri: indicator katalog
    indicator-engine.js — Kaynak veya veri: indicator motor
    indicator-selection.js — Kaynak veya veri: indicator selection
    interaction.js — Kaynak veya veri: etkileşim
    layer-model.js — Kaynak veya veri: layer model
    main-wheel.js — Kaynak veya veri: main kadran
    natal-overlay.js — Kaynak veya veri: natal katman
    natal-renderer.js — Kaynak veya veri: natal çizim
    pattern-overlay.js — Kaynak veya veri: kalıp katman
    pattern-renderer.js — Kaynak veya veri: kalıp çizim
    point-layout.js — Kaynak veya veri: nokta yerleşim
    point-renderer.js — Kaynak veya veri: nokta çizim
    point-wheel.js — Kaynak veya veri: nokta kadran
    profection-overlay.js — Kaynak veya veri: profeksiyon katman
    profection-renderer.js — Kaynak veya veri: profeksiyon çizim
    relationship-engine.js — Kaynak veya veri: ilişki motor
    ring-model.js — Kaynak veya veri: halka model
    rings.js — Kaynak veya veri: rings
    shared-helpers.js — Kaynak veya veri: ortak yardımcılar
    symbol-catalog.js — Kaynak veya veri: sembol katalog
    uranian-renderer.js — Kaynak veya veri: Uranyen çizim
    vedic-wheel.js — Kaynak veya veri: Vedik kadran
    view-state.js — Kaynak veya veri: görünüm state
    wheel-router.js — Kaynak veya veri: kadran router
  engine/ — Motorlar ve eski üretim girdileri
    angular-format.js — Kaynak veya veri: açısal biçim
    application-bundle.html — Kaynak veya veri: application bundle
    archive-core.js — Kaynak veya veri: arşiv çekirdek
    astronomy.js — Kesin temas, durağanlık ve sınır geçişi taraması
    atlas-core.js — Kaynak veya veri: atlas çekirdek
    atlas.js — Kaynak veya veri: atlas
    birth-time-study.js — Kaynak veya veri: doğum zaman analiz
    bundle-runtime.js — Kaynak veya veri: bundle çalışma zamanı
    calendar-core.js — Kaynak veya veri: takvim çekirdek
    catalog-study.js — Kaynak veya veri: katalog analiz
    chart-study.js — Kaynak veya veri: harita analiz
    civil-engine.js — Kaynak veya veri: takvim ve sivil zaman motor
    ephemeris-core.js — Kaynak veya veri: efemeris çekirdek
    ephemeris-v2.js — Kaynak veya veri: efemeris v2
    event-study.js — Kaynak veya veri: olay analiz
    file-core.js — Kaynak veya veri: dosya çekirdek
    geography-core.js — Kaynak veya veri: coğrafya çekirdek
    index.js — Kaynak veya veri: giriş
    lib.js — Kaynak veya veri: lib
    minor.js — Kaynak veya veri: küçük gökcisimleri
    parameters-core.js — Kaynak veya veri: parametreler çekirdek
    report-core.js — Kaynak veya veri: rapor çekirdek
    settings-core.js — Kaynak veya veri: ayarlar çekirdek
    spk.js — Kaynak veya veri: spk
    stars.js — Kaynak veya veri: yıldızlar
    station-window.js — Kaynak veya veri: durağanlık window
    storage-core.js — Kaynak veya veri: depolama çekirdek
    transit-study.js — Transit olayları ve ortak natal durağanlık taraması
    wasm-swisseph.js — Kaynak veya veri: WASM swisseph
  index.template.html — Kaynak veya veri: giriş template
  profiles/ — Profil okuyucuları
    sf-reader.js — Kaynak veya veri: sf reader
  registry/ — Menü ve seçenek kayıtları
    chart-view-options.js — Kaynak veya veri: harita görünüm seçenekler
    study-menu.js — Kaynak veya veri: analiz menü
  ui/ — Eski arayüz üretim girdileri
    app-chart-controls-r52-1.js — Kaynak veya veri: app harita controls r52 1
    app-chart-controls.js — Kaynak veya veri: app harita controls
    app-part-3481.js — Kaynak veya veri: app part 3481
    app-part-3873-r52-1.js — Kaynak veya veri: app part 3873 r52 1
    app-part-3873-r52-2.js — Kaynak veya veri: app part 3873 r52 2
    app-part-3873-r52-3.js — Kaynak veya veri: app part 3873 r52 3
    app-part-3873-r52-4.js — Kaynak veya veri: app part 3873 r52 4
    app-part-3873.js — Kaynak veya veri: app part 3873
    app-runtime-cont.js — Kaynak veya veri: app çalışma zamanı cont
    app-runtime.js — Kaynak veya veri: app çalışma zamanı
    app-start.js — Kaynak veya veri: app start
    app-study.js — Kaynak veya veri: app analiz
    app.js — Kaynak veya veri: app
    chart-download.js — Kaynak veya veri: harita download
    file-adapter.js — Kaynak veya veri: dosya adaptör
    point-controls.js — Kaynak veya veri: nokta controls
    results.js — Kaynak veya veri: results
    scan-notice-adapter.js — Kaynak veya veri: scan notice adaptör
    style-01.html — Kaynak veya veri: stil 01
    style-02.html — Kaynak veya veri: stil 02
    style-03.html — Kaynak veya veri: stil 03
    style-04.html — Kaynak veya veri: stil 04
    style-05.html — Kaynak veya veri: stil 05
    theme-r47.html — Kaynak veya veri: theme r47
    vedic-adapter.js — Kaynak veya veri: Vedik adaptör
  uranian/ — Uranyen kaynakları
    dial.js — Kaynak veya veri: kadran
    exact-contacts.js — Kaynak veya veri: exact contacts
    exact-core.js — Kaynak veya veri: exact çekirdek
    layers-relationships.js — Kaynak veya veri: layers relationships
    midpoints.js — Kaynak veya veri: orta noktalar
    pictures.js — Kaynak veya veri: pictures
  vendor/ — Üçüncü taraf kaynaklar
    sheetjs.html — Kaynak veya veri: sheetjs
  web/ — Web dağıtım kaynakları
    .nojekyll — Kaynak veya veri:  nojekyll
    EPHEMERIS_LICENSE.txt — Kaynak veya veri: EPHEMERIS LICENSE
    LICENSE.txt — Kaynak veya veri: LICENSE
    README.txt — Kaynak veya veri: README
    app/ — Alt kaynak klasörü
      calc/ — Web hesaplama modülleri ve adaptörleri
        angular-format.mjs — Kaynak veya veri: açısal biçim
        archive-core.mjs — Kaynak veya veri: arşiv çekirdek
        astronomy.mjs — Kaynak veya veri: astronomy
        atlas.mjs — Kaynak veya veri: atlas
        audit.mjs — Kaynak veya veri: denetim
        birth-time-policy.mjs — Kaynak veya veri: doğum zaman kural
        birth-time-study.mjs — Kaynak veya veri: doğum zaman analiz
        calendar-core.mjs — Kaynak veya veri: takvim çekirdek
        catalog.mjs — Kaynak veya veri: katalog
        chart-study.mjs — Kaynak veya veri: harita analiz
        chart-view-options.mjs — Kaynak veya veri: harita görünüm seçenekler
        civil-engine.mjs — Kaynak veya veri: takvim ve sivil zaman motor
        classical-core.mjs — Kaynak veya veri: klasik çekirdek
        classical-provider.mjs — Kaynak veya veri: klasik sağlayıcı
        comparison-engine.mjs — Kaynak veya veri: karşılaştırma motor
        election-core.mjs — Kaynak veya veri: eleksiyon çekirdek
        ephemeris-core.mjs — Kaynak veya veri: efemeris çekirdek
        ephemeris-v2.mjs — Kaynak veya veri: efemeris v2
        event-search.mjs — Kaynak veya veri: olay arama
        exact-core.mjs — Kaynak veya veri: exact çekirdek
        formulas.mjs — Kaynak veya veri: formulas
        geography-core.mjs — Kaynak veya veri: coğrafya çekirdek
        horary-core.mjs — Kaynak veya veri: horary çekirdek
        index.mjs — Kaynak veya veri: giriş
        indicator-engine.mjs — Kaynak veya veri: indicator motor
        indicator-selection.mjs — Kaynak veya veri: indicator selection
        lib.mjs — Kaynak veya veri: lib
        lots-core.mjs — Kaynak veya veri: Arap noktaları çekirdek
        medical-library.mjs — Kaynak veya veri: medikal library
        midpoints.mjs — Kaynak veya veri: orta noktalar
        minor.mjs — Kaynak veya veri: küçük gökcisimleri
        pictures.mjs — Kaynak veya veri: pictures
        point-layout.mjs — Kaynak veya veri: nokta yerleşim
        primary-directions-core.mjs — Kaynak veya veri: primer direksiyonlar çekirdek
        rect-provider.mjs — Kaynak veya veri: rect sağlayıcı
        reference-registry.mjs — Kaynak veya veri: referans kayıt
        relationship-engine.mjs — Kaynak veya veri: ilişki motor
        ring-model.mjs — Kaynak veya veri: halka model
        rings.mjs — Kaynak veya veri: rings
        sf-reader.mjs — Kaynak veya veri: sf reader
        shared-helpers.mjs — Kaynak veya veri: ortak yardımcılar
        shared.mjs — Kaynak veya veri: ortak
        sidereal-mode.mjs — Kaynak veya veri: sidereal mode
        spk.mjs — Kaynak veya veri: spk
        star-study.mjs — Kaynak veya veri: star analiz
        stars.mjs — Kaynak veya veri: yıldızlar
        station-window.mjs — Kaynak veya veri: durağanlık window
        storage-core.mjs — Kaynak veya veri: depolama çekirdek
        study-helpers.mjs — Kaynak veya veri: analiz yardımcılar
        study-menu.mjs — Kaynak veya veri: analiz menü
        swisseph.mjs — Kaynak veya veri: swisseph
        symbol-catalog.mjs — Kaynak veya veri: sembol katalog
        temperament-analysis.mjs — Kaynak veya veri: mizaç analysis
        temperament-core.mjs — Kaynak veya veri: mizaç çekirdek
        uranian-provider.mjs — Kaynak veya veri: Uranyen sağlayıcı
        uranian-renderer.mjs — Kaynak veya veri: Uranyen çizim
        vedic-core.mjs — Kaynak veya veri: Vedik çekirdek
        vendor.mjs — Kaynak veya veri: vendor
        wasm-swisseph.mjs — Kaynak veya veri: WASM swisseph
      chart/ — Web çizim modülleri
        pattern-overlay.mjs — Kaynak veya veri: kalıp katman
        rings.mjs — Kaynak veya veri: rings
        study-helpers.mjs — Kaynak veya veri: analiz yardımcılar
        uranian-renderer.mjs — Kaynak veya veri: Uranyen çizim
      data/ — Web veri modülleri
        atlas.mjs — Kaynak veya veri: atlas
        ephemeris-v2.mjs — Kaynak veya veri: efemeris v2
        medical-preferences.mjs — Kaynak veya veri: medikal preferences
        minor.mjs — Kaynak veya veri: küçük gökcisimleri
        module-helpers.mjs — Kaynak veya veri: module yardımcılar
        stars.mjs — Kaynak veya veri: yıldızlar
        tables.mjs — Kaynak veya veri: tables
    atlas-license.txt — Kaynak veya veri: atlas lisans
    catalog.js — Kaynak veya veri: katalog
    design.css — Kaynak veya veri: tasarım
    design.js — Kaynak veya veri: tasarım
    icons/ — Alt kaynak klasörü
      apple-touch-icon.png — Kaynak veya veri: apple touch icon
      icon-192.png — Kaynak veya veri: icon 192
      icon-512.png — Kaynak veya veri: icon 512
    index.html — Kaynak veya veri: giriş
    jyotish-license.txt — Kaynak veya veri: jyotish lisans
    manifest.webmanifest — Kaynak veya veri: manifest
    pwa.js — Kaynak veya veri: pwa
    runtime.html — Kaynak veya veri: çalışma zamanı
    sw.js — Kaynak veya veri: sw
    topo-license.txt — Kaynak veya veri: topo lisans
    world-license.txt — Kaynak veya veri: world lisans
    xlsx-license.txt — Kaynak veya veri: xlsx lisans
tests/ — Test ve kontrol betikleri
  bilingual-search.cjs — Test/kontrol: bilingual arama
  chart-shape-boundaries.js — Test/kontrol: harita shape boundaries
  chart-shape-extra-boundaries.js — Test/kontrol: harita shape extra boundaries
  chart-shape-final-boundaries.js — Test/kontrol: harita shape final boundaries
  chart-shape-remaining.js — Test/kontrol: harita shape remaining
  contact-regression.cjs — Test/kontrol: contact regression
  fixtures/ — Alt kaynak klasörü
    lilly-1616-asalet.json — Test/kontrol: lilly 1616 asalet
    r164-contacts.json — Test/kontrol: r164 contacts
    r165-scores.json — Test/kontrol: r165 scores
    r166-charts.json — Test/kontrol: r166 charts
    r167-catalog.json — Test/kontrol: r167 katalog
    r79-comparison-reference.txt — Test/kontrol: r79 karşılaştırma referans
  med51-food.cjs — Test/kontrol: med51 food
  med51ab.cjs — Test/kontrol: med51ab
  med51ac.cjs — Test/kontrol: med51ac
  med51ag.cjs — Test/kontrol: med51ag
  med51ai.cjs — Test/kontrol: med51ai
  med51aj.cjs — Test/kontrol: med51aj
  med51al.cjs — Test/kontrol: med51al
  med51am.cjs — Test/kontrol: med51am
  med51an2.cjs — Test/kontrol: med51an2
  med51ao10.cjs — Test/kontrol: med51ao10
  med51ao11.cjs — Test/kontrol: med51ao11
  med51ao12.cjs — Test/kontrol: med51ao12
  med51ao13.cjs — Test/kontrol: med51ao13
  med51ao14.cjs — Test/kontrol: med51ao14
  med51ao15.cjs — Test/kontrol: med51ao15
  med51ao16.cjs — Test/kontrol: med51ao16
  med51ao17.cjs — Test/kontrol: med51ao17
  med51ao18.cjs — Test/kontrol: med51ao18
  med51ao19.cjs — Test/kontrol: med51ao19
  med51ao20.cjs — Test/kontrol: med51ao20
  med51ao3.cjs — Test/kontrol: med51ao3
  med51ao4.cjs — Test/kontrol: med51ao4
  med51ao5.cjs — Test/kontrol: med51ao5
  med51ao6.cjs — Test/kontrol: med51ao6
  med51ao7.cjs — Test/kontrol: med51ao7
  med51ao8.cjs — Test/kontrol: med51ao8
  med51ao9.cjs — Test/kontrol: med51ao9
  med51e.cjs — Test/kontrol: med51e
  med51f.cjs — Test/kontrol: med51f
  med51q.cjs — Test/kontrol: med51q
  med51r.cjs — Test/kontrol: med51r
  med51v.cjs — Test/kontrol: med51v
  med51w.cjs — Test/kontrol: med51w
  med51y.cjs — Test/kontrol: med51y
  med51z.cjs — Test/kontrol: med51z
  med52a.cjs — Test/kontrol: med52a
  med52b.cjs — Test/kontrol: med52b
  med52c.cjs — Test/kontrol: med52c
  med52d.cjs — Test/kontrol: med52d
  med52e.cjs — Test/kontrol: med52e
  med52f.cjs — Test/kontrol: med52f
  med52g.cjs — Test/kontrol: med52g
  med52h.cjs — Test/kontrol: med52h
  med53a.cjs — Test/kontrol: med53a
  med53b.cjs — Test/kontrol: med53b
  med54a.cjs — Test/kontrol: med54a
  med54b.cjs — Test/kontrol: med54b
  med54c.cjs — Test/kontrol: med54c
  med55a.cjs — Test/kontrol: med55a
  med55audit01.cjs — Test/kontrol: med55audit01
  med55audit02.cjs — Test/kontrol: med55audit02
  med55audit02b.cjs — Test/kontrol: med55audit02b
  med55audit02c.cjs — Test/kontrol: med55audit02c
  med55audit02d.cjs — Test/kontrol: med55audit02d
  med55audit02e.cjs — Test/kontrol: med55audit02e
  med55audit03.cjs — Test/kontrol: med55audit03
  med55b.cjs — Test/kontrol: med55b
  med55c.cjs — Test/kontrol: med55c
  med55d.cjs — Test/kontrol: med55d
  med55e.cjs — Test/kontrol: med55e
  med55final.cjs — Test/kontrol: med55final
  r100-horary-core.cjs — Test/kontrol: r100 horary çekirdek
  r101-election.cjs — Test/kontrol: r101 eleksiyon
  r102-election-scan.cjs — Test/kontrol: r102 eleksiyon scan
  r103-classical.cjs — Test/kontrol: r103 klasik
  r104-lots.cjs — Test/kontrol: r104 Arap noktaları
  r105-formulas.cjs — Test/kontrol: r105 formulas
  r106-temperament.cjs — Test/kontrol: r106 mizaç
  r107-med-library.cjs — Test/kontrol: r107 med library
  r108-medical-geometry.cjs — Test/kontrol: r108 medikal geometry
  r109-medical-graphics.cjs — Test/kontrol: r109 medikal graphics
  r110-element-pie.cjs — Test/kontrol: r110 element pie
  r111-medical-data.cjs — Test/kontrol: r111 medikal veri
  r112-study-menu.cjs — Test/kontrol: r112 analiz menü
  r113-route.cjs — Test/kontrol: r113 route
  r114-study-calculate.cjs — Test/kontrol: r114 analiz calculate
  r115-study-batch.cjs — Test/kontrol: r115 analiz batch
  r116-study-batch.cjs — Test/kontrol: r116 analiz batch
  r117-study-vedic.cjs — Test/kontrol: r117 analiz Vedik
  r118-study-time.cjs — Test/kontrol: r118 analiz zaman
  r119-stars.cjs — Test/kontrol: r119 yıldızlar
  r120-headless.cjs — Test/kontrol: r120 headless
  r121-architecture.cjs — Test/kontrol: r121 architecture
  r122-contract.cjs — Test/kontrol: r122 sözleşme
  r123-contract.cjs — Test/kontrol: r123 sözleşme
  r124-ephemeris-service.cjs — Test/kontrol: r124 efemeris servis
  r125-storage.cjs — Test/kontrol: r125 depolama
  r126-personal-storage.cjs — Test/kontrol: r126 personal depolama
  r127-async-storage.cjs — Test/kontrol: r127 async depolama
  r128-file-port.cjs — Test/kontrol: r128 dosya port
  r130-file-binary.cjs — Test/kontrol: r130 dosya binary
  r131-report.cjs — Test/kontrol: r131 rapor
  r132-xlsx.cjs — Test/kontrol: r132 xlsx
  r133-figuris-report.cjs — Test/kontrol: r133 figuris rapor
  r134-position-report.cjs — Test/kontrol: r134 position rapor
  r135-aspect-report.cjs — Test/kontrol: r135 aspect rapor
  r136-lot-dial.cjs — Test/kontrol: r136 lot kadran
  r137-uranian-data.cjs — Test/kontrol: r137 Uranyen veri
  r138-exact-core.cjs — Test/kontrol: r138 exact çekirdek
  r139-scan-reader.cjs — Test/kontrol: r139 scan reader
  r140-scan-request.cjs — Test/kontrol: r140 scan request
  r141-phase.cjs — Test/kontrol: r141 phase
  r143-natal-targets.cjs — Test/kontrol: r143 natal targets
  r144-indicators.cjs — Test/kontrol: r144 indicators
  r145-indicator-service.cjs — Test/kontrol: r145 indicator servis
  r146-relationship-providers.cjs — Test/kontrol: r146 ilişki providers
  r147-axis.cjs — Test/kontrol: r147 axis
  r148-uranian-module.cjs — Test/kontrol: r148 Uranyen module
  r149-uranian-civil.cjs — Test/kontrol: r149 Uranyen takvim ve sivil zaman
  r150-uranian-lots.cjs — Test/kontrol: r150 Uranyen Arap noktaları
  r151-sect.cjs — Test/kontrol: r151 sect
  r152-prepared.cjs — Test/kontrol: r152 prepared
  r153-picture-focus.cjs — Test/kontrol: r153 picture focus
  r154-prepared-dial.cjs — Test/kontrol: r154 prepared kadran
  r155-timed-layers.cjs — Test/kontrol: r155 timed layers
  r156-scan-batch.cjs — Test/kontrol: r156 scan batch
  r157-module-cache.cjs — Test/kontrol: r157 module cache
  r159-dial-scans.cjs — Test/kontrol: r159 kadran scans
  r160-contract.cjs — Test/kontrol: r160 sözleşme
  r160-web-bindings.cjs — Test/kontrol: r160 web bindings
  r161-contract.cjs — Test/kontrol: r161 sözleşme
  r162-studies.cjs — Test/kontrol: r162 studies
  r163-transit.cjs — Test/kontrol: r163 transit
  r164-events.cjs — Test/kontrol: r164 events
  r165-birth-time.cjs — Test/kontrol: r165 doğum zaman
  r166-charts.cjs — Test/kontrol: r166 charts
  r167-catalog.cjs — Test/kontrol: r167 katalog
  r168-admin.cjs — Test/kontrol: r168 idari
  r169-contract.cjs — Test/kontrol: r169 sözleşme
  r170-contract.cjs — Test/kontrol: r170 sözleşme
  r171-contract.cjs — Test/kontrol: r171 sözleşme
  r172-contract.cjs — Test/kontrol: r172 sözleşme
  r173-contract.cjs — Test/kontrol: r173 sözleşme
  r174-contract.cjs — Test/kontrol: r174 sözleşme
  r175-contract.cjs — Test/kontrol: r175 sözleşme
  r176-contract.cjs — Test/kontrol: r176 sözleşme
  r177-contract.cjs — Test/kontrol: r177 sözleşme
  r178-contract.cjs — Test/kontrol: r178 sözleşme
  r179-contract.cjs — Test/kontrol: r179 sözleşme
  r180-ui-contract.cjs — Test/kontrol: r180 ui sözleşme
  r181-ui.cjs — Test/kontrol: r181 ui
  r182-merge.cjs — Test/kontrol: r182 merge
  r183-build.cjs — Test/kontrol: r183 üretim
  r185-render.cjs — Test/kontrol: r185 çizim
  r186-ring-data.cjs — Test/kontrol: r186 halka veri
  r187-prepared-render.cjs — Test/kontrol: r187 prepared çizim
  r188-prepared-overlays.cjs — Test/kontrol: r188 prepared overlays
  r189-pattern-symbol.cjs — Test/kontrol: r189 kalıp sembol
  r190-assigned-houses.cjs — Test/kontrol: r190 assigned houses
  r191-ui-render.cjs — Test/kontrol: r191 ui çizim
  r192-ring-fixture.txt — Test/kontrol: r192 halka fixture
  r192-ui-rings.cjs — Test/kontrol: r192 ui rings
  r193-main-ring-fixture.txt — Test/kontrol: r193 main halka fixture
  r193-main-ring.cjs — Test/kontrol: r193 main halka
  r194-frame-fixture.txt — Test/kontrol: r194 frame fixture
  r194-frame.cjs — Test/kontrol: r194 frame
  r195-aspect-fixture.txt — Test/kontrol: r195 aspect fixture
  r195-main-aspects.cjs — Test/kontrol: r195 main aspects
  r196-main-links.cjs — Test/kontrol: r196 main links
  r196-profection-fixture.txt — Test/kontrol: r196 profeksiyon fixture
  r197-point-fixture.txt — Test/kontrol: r197 nokta fixture
  r197-point-ui.cjs — Test/kontrol: r197 nokta ui
  r198-layers.cjs — Test/kontrol: r198 layers
  r199-focus-fixture.txt — Test/kontrol: r199 focus fixture
  r199-focus.cjs — Test/kontrol: r199 focus
  r200-canonical.cjs — Test/kontrol: r200 canonical
  r201-ephemeris.cjs — Test/kontrol: r201 efemeris
  r202-ephemeris-identity.cjs — Test/kontrol: r202 efemeris identity
  r203-solar-fire-parser.cjs — Test/kontrol: r203 solar Fire parser
  r204-angular.cjs — Test/kontrol: r204 açısal
  r205-shared-helpers.cjs — Test/kontrol: r205 ortak yardımcılar
  r206-element-pie.cjs — Test/kontrol: r206 element pie
  r207-contact-dial.cjs — Test/kontrol: r207 contact kadran
  r208-contact-graph.cjs — Test/kontrol: r208 contact graph
  r209-contact-sampling.cjs — Test/kontrol: r209 contact sampling
  r210-ring-extras.cjs — Test/kontrol: r210 halka extras
  r211-sky-point.cjs — Test/kontrol: r211 sky nokta
  r212-planet-point.cjs — Test/kontrol: r212 planet nokta
  r213-chart-points.cjs — Test/kontrol: r213 harita points
  r214-sidereal-mode.cjs — Test/kontrol: r214 sidereal mode
  r215-sidereal-scope.cjs — Test/kontrol: r215 sidereal scope
  r216-vedic-provider.cjs — Test/kontrol: r216 Vedik sağlayıcı
  r217-vedic-chart-data.cjs — Test/kontrol: r217 Vedik harita veri
  r218-dasha.cjs — Test/kontrol: r218 dasha
  r219-vedic-tables.cjs — Test/kontrol: r219 Vedik tables
  r220-vedic-strength.cjs — Test/kontrol: r220 Vedik strength
  r221-vedic-preparation.cjs — Test/kontrol: r221 Vedik preparation
  r222-nabhasa.cjs — Test/kontrol: r222 nabhasa
  r223-midpoint-data.cjs — Test/kontrol: r223 midpoint veri
  r224-uranian-extras.cjs — Test/kontrol: r224 Uranyen extras
  r225-uranian-exact.cjs — Test/kontrol: r225 Uranyen exact
  r226-event-search.cjs — Test/kontrol: r226 olay arama
  r227-formula-sources.cjs — Test/kontrol: r227 formula sources
  r228-dial-render.cjs — Test/kontrol: r228 kadran çizim
  r229-dial-integration.cjs — Test/kontrol: r229 kadran integration
  r230-dial-canonical.cjs — Test/kontrol: r230 kadran canonical
  r231-uranian-phases.cjs — Test/kontrol: r231 Uranyen phases
  r232-transit-boundaries.cjs — Test/kontrol: r232 transit boundaries
  r233-transit-aspects.cjs — Test/kontrol: r233 transit aspects
  r234-directions.cjs — Test/kontrol: r234 direksiyonlar
  r235-returns.cjs — Test/kontrol: r235 returns
  r236-progression.cjs — Test/kontrol: r236 progression
  r237-forecast-views.cjs — Test/kontrol: r237 forecast views
  r238-rect-point.cjs — Test/kontrol: r238 rect nokta
  r239-rect-scan.cjs — Test/kontrol: r239 rect scan
  r240-rect-results.cjs — Test/kontrol: r240 rect results
  r241-rect-report.cjs — Test/kontrol: r241 rect rapor
  r242-classical-data.cjs — Test/kontrol: r242 klasik veri
  r243-almuten-rows.cjs — Test/kontrol: r243 almuten rows
  r244-point-almuten.cjs — Test/kontrol: r244 nokta almuten
  r245-birth-hour.cjs — Test/kontrol: r245 doğum hour
  r246-temperament-comparison.cjs — Test/kontrol: r246 mizaç karşılaştırma
  r247-temperament-rows.cjs — Test/kontrol: r247 mizaç rows
  r248-temperament-score.cjs — Test/kontrol: r248 mizaç score
  r249-temperament-result.cjs — Test/kontrol: r249 mizaç result
  r250-medical-preferences.cjs — Test/kontrol: r250 medikal preferences
  r251-checked-ephemeris.cjs — Test/kontrol: r251 checked efemeris
  r252-civil-canonical.cjs — Test/kontrol: r252 takvim ve sivil zaman canonical
  r253-engine-init.cjs — Test/kontrol: r253 motor init
  r254-altitude.cjs — Test/kontrol: r254 altitude
  r255-house-provider.cjs — Test/kontrol: r255 house sağlayıcı
  r256-obliquity.cjs — Test/kontrol: r256 obliquity
  r257-hypothetical.cjs — Test/kontrol: r257 hypothetical
  r258-minor-provider.cjs — Test/kontrol: r258 küçük gökcisimleri sağlayıcı
  r259-direction-vector.cjs — Test/kontrol: r259 direksiyon vector
  r260-uranian-provider.cjs — Test/kontrol: r260 Uranyen sağlayıcı
  r261-event-provider.cjs — Test/kontrol: r261 olay sağlayıcı
  r262-local-eclipse.cjs — Test/kontrol: r262 local eclipse
  r263-star-provider.cjs — Test/kontrol: r263 star sağlayıcı
  r264-star-validation.cjs — Test/kontrol: r264 star doğrulama
  r265-star-wasm.cjs — Test/kontrol: r265 star WASM
  r266-provider-build.cjs — Test/kontrol: r266 sağlayıcı üretim
  r267-wasm-memory.cjs — Test/kontrol: r267 WASM bellek
  r268-backend-access.cjs — Test/kontrol: r268 backend access
  r269-star-vector.cjs — Test/kontrol: r269 star vector
  r270-engine-lifecycle.cjs — Test/kontrol: r270 motor lifecycle
  r271-engine-close.cjs — Test/kontrol: r271 motor close
  r272-engine-guard.cjs — Test/kontrol: r272 motor guard
  r273-engine-isolation.cjs — Test/kontrol: r273 motor isolation
  r274-study-close.cjs — Test/kontrol: r274 analiz close
  r275-vedic-binding.cjs — Test/kontrol: r275 Vedik bağlantı
  r276-uranian-binding.cjs — Test/kontrol: r276 Uranyen bağlantı
  r277-rect-binding.cjs — Test/kontrol: r277 rect bağlantı
  r278-classical-binding.cjs — Test/kontrol: r278 klasik bağlantı
  r279-boundary-audit.cjs — Test/kontrol: r279 sınır denetim
  r281-boundary-classification.cjs — Test/kontrol: r281 sınır classification
  r282-geo-primary.cjs — Test/kontrol: r282 geo primer
  r283-final-bindings.cjs — Test/kontrol: r283 final bindings
  r285-api-coverage.cjs — Test/kontrol: r285 API kapsam
  r290-medical-preferences.cjs — Test/kontrol: r290 medikal preferences
  r52-chart-extraction.cjs — Test/kontrol: r52 harita extraction
  r53-chart-api.cjs — Test/kontrol: r53 harita API
  r54-chart-api.cjs — Test/kontrol: r54 harita API
  r55-chart-api.cjs — Test/kontrol: r55 harita API
  r56-chart-api.cjs — Test/kontrol: r56 harita API
  r57-uranian-api.cjs — Test/kontrol: r57 Uranyen API
  r58-view-state.cjs — Test/kontrol: r58 görünüm state
  r59-interaction.cjs — Test/kontrol: r59 etkileşim
  r60-viewport.cjs — Test/kontrol: r60 viewport
  r61-indicators.cjs — Test/kontrol: r61 indicators
  r62-interaction.cjs — Test/kontrol: r62 etkileşim
  r63-export.cjs — Test/kontrol: r63 dışa aktarım
  r64-independence.cjs — Test/kontrol: r64 bağımsızlık
  r65-relationships.cjs — Test/kontrol: r65 relationships
  r66-rings.cjs — Test/kontrol: r66 rings
  r67-comparison.cjs — Test/kontrol: r67 karşılaştırma
  r68-layer-inputs.cjs — Test/kontrol: r68 layer inputs
  r69-profiles.cjs — Test/kontrol: r69 profiles
  r70-ephemeris-core.cjs — Test/kontrol: r70 efemeris çekirdek
  r71-session.cjs — Test/kontrol: r71 session
  r72-calendar.cjs — Test/kontrol: r72 takvim
  r73-atlas.cjs — Test/kontrol: r73 atlas
  r74-settings.cjs — Test/kontrol: r74 ayarlar
  r75-parameters.cjs — Test/kontrol: r75 parametreler
  r76-archive.cjs — Test/kontrol: r76 arşiv
  r77-archive-storage.cjs — Test/kontrol: r77 arşiv depolama
  r78-import.cjs — Test/kontrol: r78 import
  r79-solar-fire.cjs — Test/kontrol: r79 solar Fire
  r80-comparison-session.cjs — Test/kontrol: r80 karşılaştırma session
  r81-relationship-forecast.cjs — Test/kontrol: r81 ilişki forecast
  r82-relationship-data.cjs — Test/kontrol: r82 ilişki veri
  r83-relationship-houses.cjs — Test/kontrol: r83 ilişki houses
  r84-contact.cjs — Test/kontrol: r84 contact
  r85-contact-render.cjs — Test/kontrol: r85 contact çizim
  r86-extra-exact.cjs — Test/kontrol: r86 extra exact
  r87-relationship-integration.cjs — Test/kontrol: r87 ilişki integration
  r88-relationship-models.cjs — Test/kontrol: r88 ilişki models
  r89-uranian-relationship.cjs — Test/kontrol: r89 Uranyen ilişki
  r90-uranian-ephemeris.cjs — Test/kontrol: r90 Uranyen efemeris
  r91-contact-metadata.cjs — Test/kontrol: r91 contact metadata
  r92-contact-solar.cjs — Test/kontrol: r92 contact solar
  r93-contact-data.cjs — Test/kontrol: r93 contact veri
  r94-chart-pair.cjs — Test/kontrol: r94 harita pair
  r95-harmonic-phase.cjs — Test/kontrol: r95 harmonic phase
  r96-return-data.cjs — Test/kontrol: r96 return veri
  r97-return-plan.cjs — Test/kontrol: r97 return plan
  r98-progression.cjs — Test/kontrol: r98 progression
  r99-primary-relocation.cjs — Test/kontrol: r99 primer relocation
  read-app-source.cjs — Test/kontrol: read app source
  read-chart-ui-source.cjs — Test/kontrol: read harita ui source
  read-current-medical.cjs — Test/kontrol: read current medikal
  scan-notice.cjs — Test/kontrol: scan notice
  station-regression.cjs — Test/kontrol: durağanlık regression
  uranian-direction.cjs — Test/kontrol: Uranyen direksiyon
```

## Yeniden üretim
`node scripts/restore-build.cjs`
`node tests/r64-independence.cjs`
`node tests/r285-api-coverage.cjs`

www çıktısı MASTER-FINAL ile birebir eşleşti. legacy-web/index.html eşleşmedi; eski test fikstürü bu nedenle kaynak paketinde korunur.
## Tekil veri kaynakları (CLEAN-SOURCE 02)

| Dosya | Görevi |
|---|---|
| `src/engine/minor.js` | Asıl asteroit verileri |
| `src/engine/ephemeris-v2.js` | Asıl efemeris verileri |
| `src/engine/atlas.js` | Asıl şehir ve saat dilimi verileri |
| `src/engine/stars.js` | Asıl sabit yıldız kataloğu |
| `scripts/restore-data.cjs` | Dört web veri adaptörünü ve Swiss sağlayıcısını yeniden üretir |
| `src/web/app/data/minor.mjs` | Üretilen asteroit adaptörü |
| `src/web/app/data/ephemeris-v2.mjs` | Üretilen efemeris adaptörü |
| `src/web/app/data/atlas.mjs` | Üretilen şehir adaptörü |
| `src/web/app/data/stars.mjs` | Üretilen yıldız adaptörü |
| `src/api/swiss-provider.mjs` | Üretilen Swiss sağlayıcısı |

Son beş dosya ZIP içinde tutulmaz. Geliştirmeden/testlerden önce `node scripts/restore-build.cjs` çalıştırın. Sadece web dağıtımı için `node scripts/build-unified.cjs` yeterlidir. Temiz kaynakta üretilen dosyaları değil, asıl kaynakları düzenleyin. Web çıktısı önceki sürümle bayt düzeyinde eşleşti. R266, R64 ve R285 kontrolleri çalıştırıldı. legacy-web ve application-bundle.html korunmuştur.

## CLEAN-05 — Çoklu platform ekleri

```text
package.json                         # Node komutları ve Capacitor bağımlılıkları
capacitor.config.json                # Uygulama kimliği ve yerel web dizini
.gitignore                           # Üretilen dosyalar ve gizli imza anahtarları
.github/workflows/android.yml        # GitHub APK ve AAB üretim iş akışı
.github/workflows/ios.yml            # iOS simülatör derleme iş akışı
scripts/prepare-native.cjs           # Web çıktısından yerel uygulama varlıklarını hazırlar
scripts/prepare-platform.cjs         # Android/iOS adaptörlerini üretir ve eşitler
APK-DERLEME-REHBERI.md                # Türkçe derleme ve imzalama rehberi
```

- `scripts/audit-private-data.cjs` — Bilinen kişi arşivi biçimlerini ve riskli dosya uzantılarını derleme öncesinde denetler.
- `KISISEL-VERI-DENETIMI.md` — Denetim kapsamı ve sınırlamaları.


- `src/web/app/data/indexed-profile-store.mjs` — Bağımsız IndexedDB kişi arşivi adaptörü; henüz arayüze bağlanmadı.

- `src/web/app/data/profile-storage-bridge.mjs` — Kişi arşivinin IndexedDB bağlantısı ve eski kayıt aktarımı.
- `tests/clean08-profile-bridge.mjs` — Depolama bağlantısının taklit veritabanı testi.

- `src/web/transit-worker.mjs` — Transit taramalarını arayüzden bağımsız çalıştıran işçi.
- `CLEAN-09-DURUM.md` — Performans değişiklikleri ve test sınırları.

- `tests/clean10-transit-worker.mjs` — Gerçek Swiss motoruyla parçalı transit taraması testi.
- `CLEAN-10-DURUM.md` — Performans değişiklikleri ve test durumu.

- `CLEAN-11-DURUM.md` — Natal gösterge çizimi düzeltmeleri.
- `tests/clean11-indicator-theme.cjs` — Boş seçim, gösterge çizimi ve tema kuralı testi.

- `CLEAN-13-DURUM.md` — Transit optimizasyonu ve test sınırları.
