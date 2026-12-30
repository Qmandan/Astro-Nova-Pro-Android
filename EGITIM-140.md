# 140 ders · Altı kadranda toplu tarama

Temel: GitHub `c603130ed28d7fac3c2b57a01b8431b0c4930822`.
Kullanıcının `Astro-Nova-Pro-Guncel.tar.gz` arşivinin SHA-256 değeri:
`0d1131981a8b36152c2d95ace8e375b90a9d945bec8acf23e3a4082c47b0ee2d`.
140 ders ZIP içindeki uygun `view-to-pro.patch` uygulandı; yeni geliştirmeler öncesindeki 14 dosya, arşivdeki `installed.sha256` ile eşleşti.

## Kullanım

Ana menü veya mobil alt menü → **Toplu Tarama**. Uranyen kadranını açmak gerekmez. 140 ders bölümünü açarak eğitime ulaşabilirsiniz.
Ders listesinde 1–140 arasında ilerle, mini sorunun yanıtını aç.
Her dersin ayrıntıları ve örnek haritaları, kullanıcının 1106 sayfalık Sade Eğitim
PDF'sinin fiziksel sayfasından açılır. Tam kitap indirilebilir ve çevrimdışı
dağıtıma dahildir (11.693.197 bayt); PDF görüntüleme/dosya indirme davranışı
işletim sistemi ve WebView yeteneklerine bağlıdır.

Tarama başlangıcı UTC'dir, saniye düzeyinde değiştirilebilir; süre 1–366 gündür.
107 hareketli gösterge: 11 temel, 8 hipotetik ve 88 asteroit.
Natal hedef kapsamı: 2 (Güneş/Ay), 11, 19 veya 107.
Altı kadran: 360°, 180°, 90°, 45°, 22,5°, 11,25°; bir temasa ait kadranlar
tek satırda gösterilir. Bir eksiksiz gösterge bitince kontrol noktası
IndexedDB'de kaydedilir; eski localStorage kontrol noktası taşınır.
Duraklat, yeniden aç ve devam et; yarım kalan gösterge yeniden hesaplanır.
Yeni bir tarama, mevcut tek kontrol noktasını değiştirir; Sonucu sil ile kaldırılır.
Çok geniş tarih ve hedef gruplarında tarama uzun sürebilir.

**PDF indir** düğmesi, çevrimdışı gerçek PDF dosyası üretir. UTC başlangıç/bitiş,
natal hedef kapsamı, kadran, temas zamanı, hareket yönü, gösterge sayısı ve varsa
kısmi rapor etiketi her sayfada görünür. Yazdır düğmesi ayrıca sistem yazdırmasını
kullanır. Astrolojik semboller bilimsel olarak doğrulanmış olay öngörüleri değildir.

## Katmanlar

- `src/api/pro-scan.mjs`: Swiss ve chartEngine üzerinden hesaplama; DOM/HTML bağımlılığı yok.
- `src/web/pro-worker.mjs`: ardışık görev çalıştırma ve ilerleme mesajları.
- `src/web/pro-view.mjs`: arayüz, tarih ve kapsam seçimi, sonuç filtresi.
- `src/web/pro-storage.mjs`: ayrı IndexedDB kontrol noktası.
- `src/web/pro-report.mjs`: bağımsız PDF üretimi.
- `src/web/pro-lessons.mjs`, `pro-book.mjs`, `education/`: 140 ders ve tam kaynak kitap.

Temel efemeris ve harita motorlarının, kimlik kataloğunun ve Solar Return
hesaplarının kaynakları değiştirilmedi. Uranian simetri taraması hesap
tutarlılığı kontrolüdür; harici efemeris doğrulaması veya öngörü garantisi değildir.
Hipotetik istasyon yakınlarında mevcut tarama adaptöründeki hız ara değerlemesi
korunmuştur. Boylamlar Swiss verisidir.

## Kurulum ve test

Node.js 22+:
```sh
npm install --no-audit --no-fund
npm run verify
npm run verify:annual
```

Standart regresyon tek süreçte testleri sırayla çalıştırır; PASS/FAIL, toplam,
yüzde ve süre her testte güncellenir. Yıllık referans denetimi ayrıca çalıştırılır:
107 göstergenin tüm kadran temas sayılarını önceki paketin referans tablosuyla
gerçek Swiss hesapları üzerinden karşılaştırır. Daha uzun bağımsız altı kadran
yıllık denetimi için `npm run verify:annual:independent` kullanılır. Standart
regresyon zaten hem 2 hem 107 natal hedef kapsamlarında gün bazında bağımsız
altı kadran karşılaştırması yapar. Cihaz veya CI başarısı yalnızca gerçekten
çalıştırılıp görüldüğünde raporlanır.

## Bu teslimin doğrulaması (30.12.2026)

- Tam standart regresyon: 225/225 PASS, 0 FAIL.
- Genişletilmiş günlük tarama: 107 hareketli × 107 natal; 642 bağımsız kadran
  karşılaştırması, 474 temas (JD 2451545.0–2451546.0).
- Yıllık referans: 107/107 gösterge; 2.603 temas; her birinin altı kadran sayısı
  referans TSV ile birebir aynı. İlk 22 göstergeyi ve sonraki dört bağımsız
  gösterge aralığını içeren denetim sonuçları birleştirildi.
- Worker: 3/107 sonrasında sonlandırma ve yeniden başlatma, kesintisiz
  sonuçla birebir aynı (11 natal hedef, 56 temas).
- PDF: gerçek Swiss hesapları ile 19 natal hedef / 30 gün / 663 temas;
  16 A4 sayfa. PDF açıldı ve metin çıkarıldı; tarih, Türkçe karakter ve kısmi
  rapor etiketi doğrulandı; sayfa sınırı dışında metin bulunmadı.
- Eğitim PDF: 1106 sayfa, 140 fiziksel başlangıç sayfası PDF'den çıkarıldı,
  web/native dosyaları özdeş; kaynak SHA-256
  `b288037e2fba927cfda25597ab61a0e4057e5144bda54afb8fa5d75add325d44`.
- Tarayıcı uçtan uca tıklama testi bu ortamda Chromium çalıştırılabilir dosyası
  bulunmadığı için tamamlanmadı. Fiziksel Android/iOS, yerel PDF görüntüleme ve
  APK/AAB derlemesi ayrı doğrulanmalıdır. Harici efemeris karşılaştırması yapılmadı.
