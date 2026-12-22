# AvoSwap

AvoSwap, olgunlaşmış ve yemeyeceğiniz bir avokadoyu, yakınınızdaki henüz olgunlaşmamış avokadosu olan biriyle takas etmenizi sağlayan bir web uygulamasıdır. Amaç, iki tarafın da avokadosunu doğru zamanda tüketmesi ve gıda israfını azaltmasıdır.

Bu proje bir staj projesi olarak geliştirilmiştir.

## Nasıl çalışır?

1. **İlan ver:** Avokadonun olgunluğunu, adedini seç ve istersen fotoğraf ekle.
2. **Eşleş:** Olgun avokadoyu olgunlaşmamışla, olgunlaşmamışı olgunla eşleştiren liste ve harita.
3. **Takas iste:** Bir ilana kendi ilanlarından birini sunarak istek gönder.
4. **Güvenli buluş:** Kabul edilen takasta halka açık bir nokta ve gündüz saati seç, mesajlaş.
5. **Puanla:** Aldığın avokadoyu beş avokadolu çubukla değerlendir.

## Özellikler

- E-posta ve şifre ile üyelik, giriş, "Remember me" ve korumalı sayfalar
- İstanbul Anadolu yakası ilçe seçimi ve profil düzenleme
- Fotoğraflı ilan ekleme, olgunluğa göre eşleştirme, liste ve harita (Leaflet + OpenStreetMap)
- Takas isteği: gönder, kabul et, reddet, iptal et
- Güvenli buluşma noktası ve saat seçimi, gerçek zamanlı mesajlaşma ve hazır cevaplar
- Takası tamamlama ve avokado şeklinde puanlama
- Avocado Saver: tamamlanan her takasın bir avokadoyu boyadığı tepsi
- Bilgi sayfaları: How it works, Safety, FAQ, Contact
- Firestore güvenlik kuralları ile veri erişim kontrolü

## Teknolojiler

| Katman         | Teknoloji                             |
| -------------- | ------------------------------------- |
| Arayüz         | React + Vite                          |
| Stil           | Tailwind CSS                          |
| Yönlendirme    | React Router DOM                      |
| Durum yönetimi | Redux Toolkit                         |
| Arka uç        | Firebase (Authentication, Firestore)  |
| Harita         | Leaflet, react-leaflet, OpenStreetMap |
| İkonlar        | Lucide React                          |

## Kurulum

Gereksinimler: Node.js (LTS) ve Git.

```bash
git clone https://github.com/vasakz/avoswap-web.git
cd avoswap-web
npm install
```

### Ortam değişkenleri

Proje kökünde `.env` dosyası oluştur. `.env.example` dosyasındaki değişken adlarını kullan ve değerleri kendi Firebase projenden al. Bu dosya GitHub'a yüklenmez.

```
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
```

### Firebase

1. Firebase konsolunda bir proje ve bir web uygulaması oluştur.
2. **Authentication** bölümünde Email/Password giriş yöntemini etkinleştir.
3. **Firestore** veritabanını oluştur ve güvenlik kurallarını yayınla.

### Çalıştırma

```bash
npm run dev       # geliştirme sunucusu
npm run build     # üretim derlemesi
npm run lint      # kod denetimi
```

## Veri modeli

| Koleksiyon            | İçerik                                                |
| --------------------- | ----------------------------------------------------- |
| `users`               | Ad, e-posta, ilçe, görüntüleme mesafesi tercihi       |
| `listings`            | Sahip, olgunluk, adet, ilçe, fotoğraf, durum          |
| `swaps`               | Taraflar, iki ilanın bilgisi, durum, buluşma, puanlar |
| `swaps/{id}/messages` | Takasın iki tarafı arasındaki mesajlar                |
| `reports`             | Sorun bildirimleri                                    |
| `contacts`            | İletişim formu mesajları                              |

## Klasör yapısı

```
src
├── components   (common, layout, ui)
├── constants    (ilçeler, olgunluk, buluşma noktaları, menü bağlantıları)
├── hooks        (oturum dinleyicisi)
├── pages        (Landing, Info, Auth, Home, AddListing, Nearby, MySwaps, Meetup, Rate, Profile...)
├── services     (Firebase işlemleri)
├── store        (Redux store ve slice'lar)
└── utils        (mesafe, görsel küçültme, biçimlendirme)
```

## Git çalışma akışı

Geliştirme `basakco` dalında yapılır, değişiklikler pull request ile `main` dalına aktarılır.

## Bilinen sınırlamalar

- İlanlarda yalnızca ilçe bilgisi vardır; mesafe ilçe merkezleri arasında hesaplanır.
- Fotoğraflar küçültülerek Firestore belgesine yazılır. Cloud Storage ödeme planı gerektirdiği için kullanılmamıştır.
- Takas kabul edildiğinde isteği gönderenin ilanı, o kullanıcı My swaps sayfasını açınca güncellenir. Anında güncelleme sunucu tarafı bir işlem gerektirir.
- Sorun bildirme (Report) sayfası henüz yapılmamıştır.

## Yol haritası

- Report a problem sayfası
- Ayarlar sayfası (şifre değiştirme, bildirim tercihleri, hesap silme)
- Mahalle düzeyinde konum ve gerçek mesafe filtresi
- Fotoğrafların Cloud Storage'a taşınması
- Firebase Hosting ile yayına alma
