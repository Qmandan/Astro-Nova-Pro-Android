# CLEAN-18D-04D7H5B10 — Kaynaklı birleşik yorum kataloğu

Temel: 2d6adda95a7ae9c5b722d045e45c62d0a4db829e (B9).
GitHub Actions #170: 210/210; web build başarılı.
B10: 26 iki dilli kayıt (önceki 12 + yeni 14). Yalnızca kısa, bağımsız
editoryal sembolik temalar; doğrudan kaynak alıntısı veya bilimsel tahmin değil.

## Yeni kaynaklar ve kapsam

- Cafe Astrology, *Midpoints in Astrology*, tarihsiz web makalesi,
  "How do we go about interpreting the midpoints?" bölümü ve sert açı
  açıklaması. https://cafeastrology.com/astrologytopics/midpoints.html
  Erişim: 2026-12-27. 4 natal ilişki: Mercury=Venus/Mars,
  Sun=Venus/Mars, Moon=Sun/Saturn, Mercury=Mars/Jupiter. 45° katları
  makalede açıklanıyor. ±1° sınırı Astro Nova Pro'nun ihtiyatlı katalog
  politikasıdır; makalenin önerdiği orb olarak gösterilmez.
- Julian Venables, *Solar Fire Midpoint Interpretations*, Esoteric
  Technologies Pty Ltd, 2008, yayımlanmış örnek rapor; "Planets to Midpoints".
  https://alabe.com/solarfire_gold_files/Midpoint.pdf
  Erişim: 2026-12-27. Örnek rapor ayarı 90° modül ve ±1° orb.
  10 açıkça yorumlanmış ilişki için kısa editoryal temalar. Örnek raporun
  ayarları genel astrolojik doğruluk tavsiyesi olarak yorumlanmaz.
  Raporda yorum metni bulunmayan Chiron kombinasyonları eklenmedi.

## API ve sınırlar

- `listPublishedAxisCatalog()` güncel 26 kaydı döndürür.
- B7/B8 geriye uyumlu liste API'leri 4/12 kayıt sözleşmelerini korur;
  canlı eşleştirme güncel kataloğun tamamını kullanır.
- Kayıtlar ayrı sabit kimlik, kaynak, harmonik, maksimum orb ve kaynak
  konumuyla saklanır. Yeni kayıtlarda orbBasis kaynak ile uygulama
  politikasını ayırır.
- Yalnızca natal, gerçek kaynak harmoniği ve izin verilen orb.
  90° kaynağı 45° tek katında; 45° kaynağı 22,5° tek katında
  eşleşmez. Kullanıcının daha dar orb tercihi ayrıca geçerlidir.
- Mevcut gezegen resmi türü 3 ve eşdeğer tür 4 dışında kaynak
  eşlemesi yapılmaz. Transit, diğer denklem türleri ve kaynaksız
  göstergeler için kaynaklı yorum uydurulmaz.
- Astronomik motor, kadran, hesap, kimlik, veri depolama ve arayüz
  dosyaları değiştirilmedi. B9 sentezi yeni kataloğu otomatik kullanır.

## Yerel özel doğrulama

B10: 1120 kaynak kapsamı, 344 entegrasyon senaryosu. PASS.

Tam regresyon: 211/211 PASS; FAIL: 0. Web build başarılı.
B10 GitHub ve fiziksel cihaz doğrulaması henüz yapılmadı.
