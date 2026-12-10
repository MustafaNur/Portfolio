# Mustafa Nur · Kişisel Portfolyo

ASP.NET Core MVC (.NET 10) ile geliştirdiğim tek sayfalık kişisel portfolyo sitesi. Hakkımda bilgileri, deneyim, eğitim, sertifikalar, projeler ve çalışan bir iletişim formu içerir.

Sitedeki tüm içerik tek bir JSON dosyasından gelir: metin değiştirmek için koda dokunmak ya da veritabanı kurmak gerekmez.

## Özellikler

- **JSON tabanlı içerik:** Tüm metinler `Data/portfolio.json` dosyasında. Dosya kaydedilince site yeniden başlatmadan güncellenir.
- **İletişim formu:** Mesajlar MailKit ile SMTP (ör. Gmail) üzerinden e-posta olarak gelir.
  - Anti-forgery token (CSRF koruması)
  - IP başına dakikada en fazla 3 mesaj (rate limiting)
  - Botlar için gizli tuzak alan (honeypot)
- **Bölümler:** Ana sayfa, Hakkımda (Deneyim · Eğitim · Sertifikalar · Yetenekler sekmeleri), Projeler, İletişim. Boş bırakılan bölümler otomatik gizlenir.
- **Mobil uyumlu:** Telefonda ve tablette üstte sabit menü, masaüstünde sol menü.
- **Docker desteği:** Çok aşamalı `Dockerfile` ve `docker-compose.yml`.
- **Gizli bilgiler koda girmez:** SMTP şifresi lokalde `user-secrets`, Docker'da `.env` dosyasında durur.

## Kullanılan teknolojiler

| Alan | Teknoloji |
| --- | --- |
| Backend | C#, ASP.NET Core MVC (.NET 10) |
| E-posta | MailKit |
| Arayüz | Razor, HTML, CSS, JavaScript, jQuery |
| Yayın | Docker, Docker Compose |

## Çalıştırma

Gereksinim: [.NET 10 SDK](https://dotnet.microsoft.com/download)

```powershell
git clone https://github.com/MustafaNur/Portfolio.git
cd Portfolio
dotnet run --launch-profile http
```

Tarayıcıda: http://localhost:5159

SMTP ayarlanmadıysa site yine çalışır; form mesajları e-posta yerine terminal çıktısına yazılır (test için).

## İletişim formunu ayarlama (Gmail)

1. Google hesabında **2 adımlı doğrulamayı** aç.
2. `myaccount.google.com/apppasswords` adresinden bir **uygulama şifresi** oluştur (normal Gmail şifren değil).
3. Ayarları `user-secrets` ile gir. Bu değerler proje klasörünün dışında saklanır, git'e girmez:

```powershell
dotnet user-secrets set "Smtp:Host" "smtp.gmail.com"
dotnet user-secrets set "Smtp:Port" "587"
dotnet user-secrets set "Smtp:User" "gonderen@gmail.com"
dotnet user-secrets set "Smtp:Password" "UYGULAMA_SIFRESI"
dotnet user-secrets set "Smtp:From" "gonderen@gmail.com"
dotnet user-secrets set "Smtp:To" "mesajlarin-gidecegi@adres.com"
```

Sunucuda aynı değerler ortam değişkeni olarak verilir (`__` bölüm ayırıcıdır): `Smtp__Host`, `Smtp__Port`, `Smtp__User`, `Smtp__Password`, `Smtp__From`, `Smtp__To`.

## Docker ile çalıştırma

```powershell
copy .env.example .env
```

`.env` dosyasındaki `SMTP_PASSWORD` satırına uygulama şifresini yaz (`.env` git'e girmez), sonra:

```powershell
docker compose up -d --build
```

Tarayıcıda: http://localhost:8080 · Durdurmak için: `docker compose down`

İçerik ya da görseller değişince imajı yeniden derle: `docker compose up -d --build`

## İçeriği güncelleme

Tüm metinler **`Data/portfolio.json`** dosyasındadır:

| Ne | Alan |
| --- | --- |
| Ad, unvan, tanıtım, fotoğraf | `profile` |
| Hakkımda yazısı, iletişim bilgileri, deneyim, eğitim, sertifikalar, yetenekler | `biography` |
| Projeler | `projects` (görseller `wwwroot/img/projects/`) |
| Hizmetler | `services` (boş liste `[]` olursa bölüm gizlenir) |
| İletişim, sosyal medya linkleri | `contact`, `socials` |
| Ana renk, sayfa başlığı, açıklama | `site` |

- **Fotoğraf:** `wwwroot/img/` içine koy ve `profile.photo` yolunu güncelle. Aynı fotoğraf menüdeki yuvarlak logoda da kullanılır.
- **CV:** `wwwroot/cv.pdf` olarak koy. Dosya yoksa "CV'mi indir" düğmesi görünmez.
- **Sertifika linki:** Bir sertifikaya `"url"` eklenirse altında "Sertifikayı görüntüle" linki çıkar.
- **Sosyal ikonlar:** `type` değeri `github`, `linkedin`, `instagram`, `x`, `medium` veya `email` olabilir.
- **Sekme simgesi:** `wwwroot/img/favicon.svg`

## Proje yapısı

```
Controllers/
  HomeController.cs        Ana sayfa
  ContactController.cs     POST /contact: doğrulama, honeypot, rate limit
Data/
  portfolio.json           Sitedeki tüm içerik
Models/
  PortfolioContent.cs      İçerik modeli
  ContactForm.cs           Form doğrulama kuralları
Services/
  ContentService.cs        portfolio.json'u okur, değişince yeniden yükler
  EmailSender.cs           MailKit ile SMTP gönderimi
Views/
  Home/Sections/           Ana sayfa, Hakkımda, Projeler, İletişim bölümleri
  Shared/_Layout.cshtml    Sayfa iskeleti, sol menü ve mobil menü
wwwroot/
  css/site.css             Temaya eklenen stiller ve mobil düzenlemeler
  js/init.js               Tema betikleri, form /contact adresine bağlı
  img/projects/            Proje görselleri
```

## Tema

Arayüz, Frenify'ın **Rewall** temasından uyarlanmıştır.
