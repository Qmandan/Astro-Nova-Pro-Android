# Astro Nova Pro — Zorunlu geliştirme ve yayın kuralları

Kullanıcı kararı (28 Aralık 2026). Kullanıcı açıkça değiştirmedikçe bu kurallara uy.

1. **Mikro paket yasaktır.** Tek hata, tek özellik, birkaç yorum veya tek iç aşama için ayrı ZIP, kurulum, commit/push talebi veya kullanıcı regresyon koşusu oluşturma. Açık kullanıcı istisnası olmadıkça ara paket yayınlama. İç test ve yerel çalışma serbesttir.
2. **"Devam" ve "devam et" yeni sürüm isteği değildir.** Mevcut toplu hedefin sonraki işlerine geç, aynı çalışma ağacında biriktir; yalnızca gerçek ilerlemeyi bildir.
3. Her toplu hedef için kapsam, tamamlanma ölçütleri ve temel commit belirle. Kapsamın zorunlu işleri tamamlanıp doğrulanmadan final paket oluşturma. Eksik kalan işi tamamlanmış gibi sunma. Engelleri belirt; kullanıcıdan yalnızca gerçekten gerekli kararları iste.
4. Bir toplu teslimde tek ZIP ve tek uygulama/derleme/regresyon akışı hedefle. Yeni ve eski regresyonları çalıştır. Testleri atlama, devre dışı bırakma veya sonucu değiştirme. Gerçek test sonucu dışında PASS bildirme; cihaz ve GitHub Actions doğrulaması ayrı.
5. **Varsayılan astrolojik yorumlar kaynaklı olmalıdır.** Kaynağı doğrulanabilen doğrudan yorumların özgün özetleri ile doğrulanmış bileşen ve yönteme dayanan sentezleri ayrı sınıflandır. Yazar, eser/başlık, doğrulanmış sayfa/bölüm veya URL, kapsam ve yöntem kaydet. Kaynağı olmayan varsayılan birleşik yorum üretme; açıkça eksik olarak işaretle. Sahte atıf veya sayfa numarası oluşturma. Kaynak temelli sentezi yayımlanmış doğrudan yorum diye etiketleme. Kişisel yorumları ayrı tut; kullanıcı kayıtlarını koru.
6. Mevcut kelime kartlarını gereksiz yere tekrar üretme. Birleşik yorum kataloğu ve kaynak doğrulaması önceliklidir. Olası kombinasyon sayısını bağımsız kaynaklı yorum sayısı olarak sunma.
7. Bağımsız astronomik motorlara, hesaplama sonuçlarına ve kalıcı gösterge kimliklerine zarar verme. Yorum veritabanı, yorum API'si ve platform arayüzlerini ayrı tut. Çevrimdışı kullanım ve kullanıcı CRUD işlemlerini koru.
8. Geçerli toplu hedef **140 Ders · Altı kadran toplu tarama**, temel c603130. Solar Return yıllık transitler ve katman kontrolleri korunur. Ders içeriği, altı kadranda tarama, natal hedef kapsamları, sıralı ilerleme, kalıcı kontrol noktası, PDF ve tam kaynak kitap, eski ve yeni testler tek kapsamda doğrulanır. Cihaz ve yayın doğrulamaları ayrı raporlanır.
