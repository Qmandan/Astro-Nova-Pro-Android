# CLEAN-18D-04D7H5B10–B11 toplu yorum güncellemesi

GitHub temel commit: 2d6adda95a7ae9c5b722d045e45c62d0a4db829e (B9).
B9 Actions #170: 210/210. B10 yerel 211/211 PASS; ayrı GitHub yayını
beklenmeden kullanıcı isteği doğrultusunda B10 içeriği bu pakete dahildir.
Paket B9 veya daha önce uygulanmış B10 çalışma ağacına uygulanabilir.

## Kapsam
- 10 ana gezegen (Güneş–Plüton); mevcut 88 MPC numaralı küçük cisim.
  Grup astronomik olarak asteroitler, kentauroslar ve TNO/cüce gezegenleri
  içerir; uygulamadaki eski 88'li seçim listesi korunmuştur.
- 88 eski uygulama teması `src/web/app/data/tables.mjs` içinden
  numaraları korunarak bağımsız API'ye alınmış ve İngilizceye çevrilmiştir.
  `legacy-editorial` türü kullanılır; yayımlanmış kaynak iddiası yoktur.
- 10 önceki kaynaklı tekil asteroid kaydı, 13 yeni kaynaklı tekil kayıt.
  Martha Lang-Wescott, Basic Resources,
  https://marthalangwescott.com/basic-resources/ (erişim: 2026-12-27).
  Bölümler: ICARUS, ISIS, KASSANDRA, KLOTHO, LACHESIS, MINERVA,
  NEMESIS, NIOBE, HEKATE, HERA, HIDALGO, PANDORA, EURYDIKE.
  Kısa editoryal temalar; birebir alıntı değil.
- 45 ayrı yazılmış özgün ana gezegen ikilisi (TR/EN), kaynaklı
  astrolojik metin olarak sunulmaz.
- 4.753 sırasız ikili (98*97/2) içerisinde 880 gezegen-küçük cisim
  ikilisi; 456.288 farklı odak ve sırasız orta nokta çifti
  (98*97*96/2). Bunlar isteğe bağlı oluşturulan otomatik temalardır,
  ayrı ayrı yazılmış kaynak metinlerinin sayısı değildir.
- B10 dahil 26 kaynaklı birleşik kayıt; belirtilen scope, harmonic,
  orb kısıtları korunmuştur.
- Uranyen > Yorum kütüphanesi paneli: isim, numara, tema araması,
  odak ve bir/iki diğer gösterge seçimi, tekil kaynak/legacy temaları,
  özgün/otomatik yorum, katalog kaynak referansı ve kullanıcı notu.
  Katalogdaki referansın gerçek haritada temas ettiği iddia edilmez.
- Gerçek hesaplanmış eksen ve gezegen resimleri panelinde editoryal
  temalar ayrı kaynağa eklenmez; otomatik sentez olarak gösterilir.
- Astronomik hesaplama motorlarına, kimlik kurallarına, depolama
  biçimlerine ve önceki regresyon testlerine müdahale yok.

## Doğrulama
Özel B11 testi 98 göstergenin tamamı, 45 özgün gezegen ikilisi,
4.753 ikili, 456.288 odak/orta nokta kombinasyonu, 88 canlı gösterge
(4 kadran), kaynak/built API ve gerçek HTML oluşturucularını denetledi.
Fiziksel Android/iOS tarayıcı etkileşimi ayrı doğrulama bekliyor.

Web derlemesi başarılı. Tam regresyon: 212/212 PASS; FAIL: 0.
