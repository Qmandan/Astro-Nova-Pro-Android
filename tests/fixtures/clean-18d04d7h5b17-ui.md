# CLEAN-18D-04D7H5B17 — Uranyen çoklu gösterge seçimi

Kök neden: study() her gösterge seçiminde #out HTML'sini yeniden oluşturuyor.
Kimliksiz <details> elemanları bu işlemde varsayılan olarak kapanıyordu.

Yeni UI modülü yalnızca açık/kapalı durumunu ve seçim kontrolü odağını geçici
olarak yakalar ve yeni DOM'da geri yükler. Seçim/hesaplama motoru,
kimlikler, veri kataloğu, kişisel yorum kayıtları ve mevcut 217 test korunur.
Dokuz panel kapsamdadır: hassas noktalar, ay düğümleri/Lilith, antiscia,
contra-antiscia, ev başlangıçları, orta noktalar, odak ağacı, kadran görünümü,
asteroid seçimi. Birden fazla açık panel korunur, kullanıcı kapatınca
kapalı kalır. Panel durumları kişisel veri olarak kaydedilmez.

B16'nın dokuz dosyası (iki dosyada B17 değişikliği) da bu kümülatif pakettedir.
B15 (1805882fe7557256f2768eb3c41a8b094862432d) veya B16 üzerine uygulanır.
Başka yerel düzenlemeler varsa açmadan önce yedekleyin.

Cihaz kabul kontrolü (Android/iOS/PWA):
1. 22.5° kadranında hassas noktaları aç, Vertex ve Anti-Vertex'i sırayla seç.
2. Güney Düğümü, DSC ve IC için de tekrarla; seçim kaldırmayı dene.
3. Ay düğümleri, antiscia, contra-antiscia, evler, orta noktalar, asteroidler.
4. İki panel açık bırak; birinde seçim yap. İkisi de açık kalmalı.
5. Bir paneli elle kapat; başka bir seçimde yeniden açılmamalı.
6. 360°, 90°, 45°, 22.5° arasında geç; hesaplar ve seçimler güncellenmeli.
7. Asteroid kartı ve kişisel yorum kaydını kontrol et.

88/88 öncelikli küçük gök cisminin legacy anahtar kelime listesi
dolu; 10/10 ana gezegenin sembolizm kaydı mevcut. Yeni kelime kaydı eklenmedi.
Kaynaklı yorumlar ayrı bir kapsamdır.

Node tabanlı UI durum testi gerçek runtime bağlantılarını ve temsilî DOM nesnelerini
denetler. Fiziksel cihaz/gerçek tarayıcı kabul doğrulaması bu paketin tesliminde
henüz yapılmamıştır.

Mimari denetim: ilk taramada yeni UI modülü chart klasörü envanterini
değiştirdiği için R279 ve R281 başarısız oldu. Modül ayrı app/ui katmanına
taşındı; chart, calc, data envanterleri ve mevcut testler değiştirilmedi.
R279 ve R281 özel yeniden çalıştırmaları başarılı; doğrudan motor erişimi 0,
motor referansı envanteri 57 olarak korundu.
