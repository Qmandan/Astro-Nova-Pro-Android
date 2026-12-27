# CLEAN-18D-04D7H5B9 — Bağımsız otomatik sembolik sentez

Temel commit: 5089fdb72c3207c32e089cd58d8f0660bb7e232a.
GitHub Actions #169: 209/209, sıfır hata, web derlemesi başarılı.

## API
- axis-symbolic-synthesis.mjs: mevcut matematiksel ilişki kimlikleri, odak,
  bileşenler, sözlük kayıtları, kaynağı doğrulanmış birleşik kayıtlar ve kullanıcı
  notlarından ayrı yapılandırılmış çıktı üretir. Deterministiktir; DOM, depolama,
  internet, astronomik hesaplama veya yeni denklem taraması kullanmaz.
- picture-symbolic-synthesis.mjs: gösterilen orb içi altı denklem türünün
  kalıcı kimliklerini kullanır. Kaynak uyumluluğunu mevcut katalog API'siyle
  denetler; transit odağa natal kaynak atamaz.
- Kaynaklı birleşik özet, otomatik bileşen sentezi, kişisel not ayrı alanlardır.
  Eksik sözlük kaydı açıkça belirtilir. `combinedInterpretation: null`
  önceki sözleşme olarak korunur; otomatik metin kaynak değildir.
- Arayüz mevcut Sembolik bileşenler seçeneğine bağlıdır; ilk 30 sentez gösterilir.

Sentez mevcut sözlük temalarının ilişkideki rollerini birlikte sunar. Yeni
yayınlanmış yorum veya bilimsel öngörü iddiası taşımaz. Kaynak kataloğu
genişletilmemiştir. Matematiksel motor ve kayıt biçimleri değişmemiştir.

## Yerel doğrulama
- Web build: başarılı.
- B9: 112 senaryo, 1880 ilişki.
- Tam regresyon: 210/210 PASS; FAIL: 0.
- B9 GitHub Actions ve fiziksel cihaz testi henüz yapılmadı.
