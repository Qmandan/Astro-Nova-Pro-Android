# Astro Nova Pro — R295 mimari rehberi

## Düzenleme noktaları

| Alan | Kaynak / üretim |
|---|---|
| Efemeris | `src/api/ephemeris-core.mjs` → `scripts/build-ephemeris-api.cjs` → `src/engine/ephemeris-core.js` |
| Uranyen kadran hesaplaması | `src/web/app/calc/uranian-renderer.mjs` |
| Uranyen kadran çizimi | `src/web/app/chart/uranian-renderer.mjs` |
| Uranyen uyumluluk çıktısı | `scripts/sync-uranian-renderer.cjs` → `src/charts/uranian-renderer.js` |
| Harita API | `scripts/build-chart-api.cjs` → `src/api/chart-engine.mjs`; betikte listelenen kaynaklar korunmalı |
| Çizim API | `scripts/build-render-engine.cjs` → `src/api/render-engine.mjs`; kaynaklar `src/charts/` |
| Web arayüzü | `src/web/` → `scripts/restore-build.cjs` → `www/` |

Üretilen dosyaları doğrudan düzenlemeyin. Eski JS kaynaklarının tamamı atıl değildir: chart API üretimi bunların bir bölümünü okur. Silmeden önce üretim betiklerini ve tüketicileri kontrol edin.

## Değişiklik sonrası

1. `node scripts/build-ephemeris-api.cjs`
2. `node scripts/build-chart-api.cjs`
3. `node scripts/restore-build.cjs`
4. İlgili modül testlerini ve mimari regresyonu çalıştırın.

## R295 doğrulama kapsamı

118 dosyanın (src/api/*.mjs, efemeris ve Uranyen JS çıktıları, www altındaki MJS dosyaları) SHA-256 değerleri yukarıdaki üç üretim komutundan önce ve sonra karşılaştırıldı. Fark: 0. Bu, tüm formüllerin tekilliğinin veya dinamik bağımlılıkların kanıtı değildir. Fiziksel cihaz kabulü bekliyor.
