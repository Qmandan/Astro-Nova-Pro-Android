# CLEAN-18D-04D7H5B7 — bağımsız kaynaklı yorum katmanı

Temel commit: ace3f1806c70fdd2714694a20f36e2b32fa0beb2.
Bu paket astronomik motorları, açı/orta nokta denklemlerini, orb hesabını, sıralamayı ve kullanıcı verilerini değiştirmez.

- `src/api/axis-source-catalog.mjs`: dört TR/EN editoryal özet, kaynağın yazarı, yayın bilgisi, sayfa ve URL, okuma tarihi ve kapsam. Kimlik anahtarı mevcut `uranianPictureId` üzerinden üretilir.
- `src/api/live-axis-symbolism.mjs`: mevcut matematiksel sonuçlara kaynak eşleştirir; kişisel ve tekil sözlük anlamları ayrı kalır.
- `runtime.html`: mevcut "Odak sembolik bileşenlerini göster" seçeneği açıksa kaynaklı birleşik özetleri ayrı gösterir; gezegen resimleri tablosunda yalnızca mevcut hesaplanmış ve gösterilen natal A/B=odak ve eşdeğer A+B=2×odak kayıtlarına uygular. Yeni bir tarama başlatmaz.
- Katalog dışı denklemler, yalnız 22.5° katlamasıyla (8. harmonik dışında) oluşan temaslar, orb dışı sonuçlar, alternatif toplam kadranı ve transit odakları için bu yazarın yorumunu üretmez.

İlk kaynak: Julian Venables, *Happiness and the ‘inner marriage’ of the Sun/Moon midpoint*, The Astrological Journal, Jul/Aug 2017, s. 55, “Building a planetary picture”. Yazarın yayımladığı PDF: https://www.londonastrologer.co.uk/wp-content/uploads/2024/02/Astrological-Journal-July-Aug-2017.pdf#page=2
İncelenen kapsam: natal Güneş/Ay orta noktası, 8. harmonik temasları, kaynakta 2° üst sınır. Kullanıcının daha dar orb ayarı korunur. Metinler kısa editoryal özetlerdir; alıntı, tam çeviri veya Solar Fire veri tabanı aktarımı değildir. Tam kapsamlı Uranyen yorum sözlüğü değildir.

Astrolojik yorumların bilimsel bir öngörü veya nedensel doğrulama olduğu iddia edilmez. Kaynaklı, kişisel ve tekil sembolik anlamlar birleştirilerek yazara ait olmayan metin uydurulmaz. Genel sonuç için fiziksel cihaz ve kullanıcı arayüzü testi ayrıca gerekir; Node VM ekran fonksiyonlarını çalıştırır, tarayıcıda fiziksel kullanım testi değildir.
