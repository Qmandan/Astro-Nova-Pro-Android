# Astro Nova Pro — CLEAN-05 MULTIPLATFORM

## GitHub üzerinden Android
1. ZIP içeriğini deponun köküne yükleyin. Gizli `.github` klasörünü de dahil edin. ZIP dosyasını tek başına yüklemeyin.
2. GitHub Actions sekmesinde **Android APK and AAB** iş akışını seçin, **Run workflow** ile başlatın (main/master push da başlatır).
3. Başarılı çalışmanın Artifacts bölümünden **Astro-Nova-Pro-Android** arşivini indirin. `app-debug.apk` test kurulumu içindir. Release AAB imzasızdır; Play Store için imzalama ve güncel hedef SDK şartları ayrıca sağlanmalıdır.
4. APK güncellemelerinde aynı uygulama kimliği ve aynı imza anahtarı kullanılmalıdır. GitHub geçici debug anahtarları farklı çalışmalarda değişebilir; kalıcı imzalama kurulmadan güncelleme/veri koruma garantisi yoktur. Önce kayıtları dışa aktarın.

## Yerel geliştirme
Node 22, JDK 21 ve Android SDK 35 ile `npm install`, `npm run android:prepare`, ardından `cd android` ve `./gradlew assembleDebug` (Windows: `gradlew.bat assembleDebug`). Android Studio ile de açılabilir. iOS için macOS, Xcode ve CocoaPods gerekir: `npm run ios:prepare`. iOS iş akışı yalnızca simülatör çıktısı üretir; gerçek cihaz IPA için Apple imzalama gerekir.

## Mimari ve sınırlar
- `src/` ana kaynak; `www/` web derleme çıktısı; `native-www/` paketlenmiş yerel web içeriği.
- Yerel sürümde PWA güncelleme ekranı paket güncellemesi bilgisiyle değiştirilir. Hesaplama kodu aynı kalır.
- `com.astronovapro.app` geçici olarak seçilen kalıcı uygulama kimliğidir; ilk dağıtımdan önce onaylayın. Web/PWA kayıtları farklı uygulama depolama alanındadır, otomatik aktarılmaz.
- Capacitor 7.0.0 sabitlenmiştir; npm kilit dosyası ilk başarılı kurulumdan sonra depoya eklenmelidir. Native platform klasörleri ilk hazırlamada üretilir. Kalıcı native değişiklikler yapılırsa depoya alınmalıdır.
- APK/AAB ve iOS simülatör derlemeleri bu ortamda çalıştırılmadı; ilk CI çalışması ve gerçek cihaz testi gereklidir. Çevrimdışı açılış, IndexedDB, PDF, dosya aktarımı, glifler ve güncelleme sonrası kayıtlar cihazda doğrulanmalıdır.

## CLEAN-16 — Kalıcı imza
İlk dağıtımdan önce kendi bilgisayarınızda `keytool -genkeypair -keystore astro-release.jks -alias astro -keyalg RSA -keysize 2048 -validity 10000` komutuyla anahtar oluşturun. Anahtarı ve parolaları güvenli yedekleyin. GitHub Settings → Secrets and variables → Actions altında ANDROID_KEYSTORE_BASE64 (dosyanın base64 kodu), ANDROID_STORE_PASSWORD, ANDROID_KEY_ALIAS ve ANDROID_KEY_PASSWORD tanımlayın. Run workflow sırasında signed_release seçin. Astro-Nova-Pro-Signed çıktısını kullanın. Debug APK ile imzalı APK birbirinin güncellemesi değildir. Aynı kimlik, imza, WebView origin ve artan versionCode korunmalıdır. Bu iş akışı henüz gerçek CI üzerinde denenmedi.
