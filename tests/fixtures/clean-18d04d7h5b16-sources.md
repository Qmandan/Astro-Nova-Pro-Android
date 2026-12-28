# CLEAN-18D-04D7H5B16 · Kaynak / doğrulama notu

Başlangıç: Qmandan/Astro-Nova-Pro-Android, 1805882fe7557256f2768eb3c41a8b094862432d (B15).

## Yeni eklenen kaynaklar
- Demetra George, *Obama and the Asteroid Healers*, 28 March 2013:
  https://demetra-george.com/blog/april-2013-astrology-news/
  Koronis, belirli bir natal vaka çalışmasındaki sağlık hizmetleri sembolizmiyle ilişkilendirilmiştir.
  Bu bir genel natal kural, sağlık yorumu veya tahmin değildir. Kaynak kapsamı: natal-case-study.
- Lutz D. Schmadel, *Dictionary of Minor Planet Names*, 5. baskı:
  https://ndl.ethernet.edu.et/bitstream/123456789/32939/1/Lutz%20D.%20Schmadel.pdf
  Amphitrite s.18; Cybele ve Maja s.21; Io s.23; Gerda s.26; Koronis s.29;
  Celuta s.31; Athamantis s.35; Myrrha s.46. Bunlar sadece astronomik ad kökeni
  kayıtlarıdır; astrolojik anlamın doğrulandığını göstermez. Koronis adının birden fazla
  olası açıklaması vardır. Io asteroidinin numarası 85'tir; Jüpiter uydusuyla karıştırılmaz.
- Easy Astro asteroid kütüphanesi incelendi; Amphitrite için verilen metin genel
  bir şablon niteliğinde olduğundan yeni bağımsız astrolojik yorum kaynağı sayılmadı.
- Bruce Scofield, *An Outline of the Uranian System*:
  https://library.keplercollege.org/wp-content/uploads/2022/01/111-Week-9-Scofield_OutlineUranianSystem.pdf
  Matematiksel resim örnekleri mevcut; bu örnekler kesin yayımlanmış yorum kayıtları
  olarak eklenmedi. Mevcut 33 kaynaklı gezegen resmi aynen korundu.

## Kapsam
- 10/10 ana gezegen; 80/88 küçük gök cismi en az bir astrolojik yazılı kaynağa sahip.
- 77/88 genel tekil/natal kapsam; yalnız sınırlı kapsam: Bellona/Europa (mundane),
  Koronis (natal vaka). 11/88 genel natal kaynak beklemektedir.
- Herhangi bir bağımsız astrolojik kaynak bekleyen 8: Amphitrite, Cybele, Maja,
  Io, Gerda, Celuta, Athamantis, Myrrha.
- 9 yeni ad kökeni kaydı; 92 tekil astrolojik kaynak kaydı (vaka dahil),
  3 topluluk kaydı ayrı tutulur. 33 yayımlanmış resim arama kütüphanesinde görülebilir.
- Kaynak varlığı bilimsel geçerlilik anlamına gelmez. Astronomik hesaplama
  veya mevcut testlerin beklentileri değiştirilmedi.
- Kaynak tarihi: 2026-12-27. Türkçe ve İngilizce kısa özgün özetler.

## Uygulama ve test
Temiz B15 çalışma ağacında arşivi aç, npm run build:web, node scripts/run-regression.cjs.
Uranian > Yorum kütüphanesi > Kaynaklı gezegen resimleri bölümü.
Arama TR/EN, yazar, tema ve gösterge ID; 90° / 45° kapsamı ve kaynak orb sınırı görünür.
Bu katalog taraması canlı harita teması değildir. Canlı eşleştirme kuralları değişmedi.
Kişisel yorumların kayıt ve yönetim mekanizması korunmuştur.

Yerel web derlemesi başarılı; B16 özel testi ve eski 216 test dahil
tam regresyon sonucu 217/217 PASS, 0 FAIL (Node v24.24.0).
B16 henüz GitHub Actions veya fiziksel cihazda çalıştırılmamıştır.
