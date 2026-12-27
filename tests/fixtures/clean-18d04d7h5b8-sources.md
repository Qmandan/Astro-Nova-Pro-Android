# CLEAN-18D-04D7H5B8 — genişleyen kaynak kataloğu ve kişisel gezegen resmi anahtar kelimeleri

Temel commit: 4c878979485bd8e2b51960839748244316abffe4. Astronomik motor, efemerisler, matematik denklemleri, orb hesapları ve sıralama değişmez. Runtime'da transit odak seçimi kimliğe bağlanır; eski kimliksiz gösterge için isim geri dönüşü korunur.

## Kaynak
Julian Venables, *Happiness and the ‘inner marriage’ of the Sun/Moon midpoint*, The Astrological Journal, Jul/Aug 2017, s. 55–56, Building a planetary picture.
Yazarın PDF'si: https://www.londonastrologer.co.uk/wp-content/uploads/2024/02/Astrological-Journal-July-Aug-2017.pdf#page=2
B7'nin 4 kaydı korunur; Satürn, Uranüs, Neptün, Plüton, Kuzey Ay Düğümü, ASC, MC ve Chiron için 8 kısa TR/EN editoryal özet eklenir. Chiron kimliği asteroid:2060; kuşaklar veya isimler karıştırılmaz. Bu bir kaynak veritabanının kopyası veya tam Uranyen katalog değildir. Aynı 8. harmonik/natal/2° kapsamı ve kullanıcının daha dar orb limiti geçerlidir. Kaynağın diğer açı türlerine ilişkin ifadeleri bu motor kapsamına alınmamıştır.
B7'nin kataloğunu listeleyen API varsayılan olarak eski dört kaydı korur; yeni tam liste listAllPublishedAxisSources() veya listPublishedAxisSources({includeExtended:true}) ile alınır. Canlı eşleştirme her iki listeyi birlikte kullanır.

## Kişisel kayıtlar
Bağımsız personal-picture-symbolism.mjs mevcut, hesaplanmış gezegen resmi satırlarından kanonik denklem kimliğini doğrulayarak odak ve bileşen numaralarını çözer. Altı denklem türü, natal ve transit odak; yalnız orb içindeki görünür sonuçlar. Şekil 3/4 aynı aile, 5 ayrı kimliktir. Aynı adlı asteroidler numara üzerinden ayrılır. Mevcut anMinorPersonalV1 kayıtları salt okunur kullanılır; yeni depolama, silme veya veri dönüşümü yoktur. Nümerik asteroid anahtarları ve mevcut uranian:N anahtarları desteklenir. Tekrarlanan/boş satırlar çıkarılır; HTML görüntülemede kaçış uygulanır. Kişisel notlar kaynak yorumu değildir ve otomatik tahmin üretilmez.
Uranyen ekranındaki “Odak sembolik bileşenlerini göster” seçeneği aktifken, Gezegen Resimleri bölümünde kişisel kayıtlar ayrı açılır tabloda yer alır. Yalnızca gösterilen sonuçlar; ilave kübik tarama yoktur. Transit ise odak transit, diğer bileşenler natal olarak etiketlenir.

## Test ve sınırlama
288 kaynak ve 2144 kişisel senaryo, 88 asteroid numarası, altı denklem türü, iki odak bağlamı, dört kadran, kimlik, orb, yanlış kaynak, veri güvenliği ve mevcut runtime fonksiyonlarının VM'de çalıştırılması. Fiziksel Android/iOS ekranı henüz test edilmedi. Astrolojik açıklamalar sembolik gelenek olup bilimsel öngörü değildir.
