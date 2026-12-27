<picture>
    <source media="(max-width: 600px) and (prefers-color-scheme: dark)" srcset="art/hero-mobile-dark.svg">
    <source media="(max-width: 600px)" srcset="art/hero-mobile-light.svg">
    <source media="(prefers-color-scheme: dark)" srcset="art/hero-dark.svg">
    <img src="art/hero-light.svg" width="860" alt="Kâğıdın yolculuğu. Göktaş Matbaa için 3 boyutlu site. Noktalardan bir çizim: boş kâğıt merdanelerin arasından renkli çıkıyor, altında renkli bir kutu duruyor.">
</picture>

# Kâğıdın yolculuğu

**[Siteyi aç](https://cigdem-gokdas.github.io/kagidin-yolculugu/)**

İstanbul'daki Göktaş Matbaa için hazırladığım yeni site önerisi. Ziyaretçi sayfayı kaydırır ve boş bir kâğıdın basılıp kutuya dönüşmesini izler. Matbaanın hizmetlerini de yol boyunca öğrenir, sonunda teklif ister. Matbaanın [bugünkü sitesi](https://goktasmatbaa.netlify.app) ayrı duruyor.

<img src="docs/baski.jpg" width="860" alt="Kâğıt mavi odadan pembe odaya geçerken pembe merdanelerin arasına giriyor">

*Kâğıt her odada bir renk alır: camgöbeği, macenta, sarı, siyah.*

<img src="docs/varak.jpg" width="424" alt="Dört rengi basılmış tabaka, ortasında Göktaş Matbaa logosu ve altın varak altıgenler"> <img src="docs/yapistirma.jpg" width="424" alt="Kesilmiş karton yapıştırma makinesinde ilerliyor, memeler kenarlara tutkal çekiyor">

*Varak ışıkta parlar. Kesilen karton yapıştırma makinesinden geçer, tutkal çekilir ve kanatlar kalkar.*

<img src="docs/seri.jpg" width="424" alt="Aynı kutudan sıra sıra dizilmiş yüzlerce kopya"> <img src="docs/urunler.jpg" width="424" alt="Kutu, ürün kılıfı ve kâğıt çanta renkli kaidelerin üstünde">

*Bir kutudan binlercesi çıkar, sonra ürünler gelir.*

<img src="docs/tel-renk.jpg" width="210" alt="Telefonda macenta odası"> <img src="docs/tel-varak.jpg" width="210" alt="Telefonda varak baskı"> <img src="docs/tel-yapistirma.jpg" width="210" alt="Telefonda yapıştırma makinesi"> <img src="docs/tel-urunler.jpg" width="210" alt="Telefonda ürünler">

*Telefonda kamera dik ekrana göre yer değiştirir.*

## Duraklar

| Durak | Ne oluyor? |
|---|---|
| Kâğıt | boş tabaka yığından kalkar |
| Dört renk | her merdaneden geçişte bir renk eklenir |
| Varak ve gofre | altın desen basılır |
| Özel kesim | kalıp iner, fazla kâğıt düşer |
| Katlama ve yapıştırma | makine tutkalı çeker, kanatları kaldırır |
| Kutu | kapak kapanır |
| Seri üretim | kutu çoğalır |
| Ürünler | ambalaj, kurumsal baskı, katalog ve yayın |
| Matbaa | gerçek makine fotoğrafları ve işin dört adımı |
| Teklif | kutunun içinden form çıkar, bilgiler WhatsApp mesajı olarak hazırlanır |

Sağdaki renk şeridiyle istenen durağa atlanır. Cihaz az hareket istiyorsa geçişler sadeleşir. 3B açılamazsa aynı metinler ve form düz sayfada görünür.

## Çalıştır

Python 3 ve güncel bir tarayıcı yeter.

```bash
git clone https://github.com/cigdem-gokdas/kagidin-yolculugu.git
cd kagidin-yolculugu
python3 -m http.server 8000
```

Sonra <http://localhost:8000> adresini aç: havada bir kâğıt görünmeli, kaydırınca baskıya girmeli. Derleme adımı yok. Three.js ve yazı tipi internetten geldiği için bağlantı gerekir.

## Mimari

<picture>
    <source media="(max-width: 600px) and (prefers-color-scheme: dark)" srcset="art/mimari-mobile-dark.svg">
    <source media="(max-width: 600px)" srcset="art/mimari-mobile-light.svg">
    <source media="(prefers-color-scheme: dark)" srcset="art/mimari-dark.svg">
    <img src="art/mimari-light.svg" width="860" alt="index.html bölümleri taşır. main.js kaydırmayı yolculuktaki yere çevirir ve sahne.js ile kurulan odaları oynatır. yol.js hareketleri yumuşatır. desen.js baskı desenini çizer, kart.js bunu kâğıda ve kutuya giydirir. Teklif formu WhatsApp&#x27;ta açılır.">
</picture>

| Dosya | İçinde |
|---|---|
| `index.html` | metinler, duraklar, form |
| `styles.css` | yazı, düzen, telefon görünümü |
| `src/main.js` | kaydırma, zaman çizelgesi, kamera, form |
| `src/sahne.js` | odalar, baskı üniteleri, presler, yapıştırma makinesi, ürünler |
| `src/kart.js` | kâğıdın bükülmesi, kutunun katlanması, baskı ve varak malzemesi |
| `src/desen.js` | tabakaya basılan desen |
| `src/yol.js` | hareketleri yumuşatan iki fonksiyon |
| `tools/film` | aynı sahneden 30 saniyelik tanıtım videosunu çizen betikler |

## Nasıl yapıldı?

- **Hazır 3B model yok.** Makineler, kâğıt, kutu ve ürünler kodla çizilir. Hazır görsel olarak yalnız matbaanın logosu ve iki makine fotoğrafı var.
- **Baskı gerçek mantıkla ilerler.** Desen dört renge ayrılır. Kâğıdın yalnız merdaneyi geçen kısmı o rengi alır.
- **Kutu tek parça kartondan katlanır.** Yan, ön, arka ve kapak kendi kırım çizgisinden döner. Kanatların kalkması kartonun makinedeki yerine bağlıdır.
- **Boş yere çizmez.** Hiçbir şey kıpırdamıyorsa ekran yeniden çizilmez. Cihaz zorlanırsa çözünürlük düşer.

## Teknolojiler

| Bölüm | Teknoloji | Burada ne yapıyor? |
|---|---|---|
| Sayfa | HTML, CSS, JavaScript modülleri | metinler, duraklar, form |
| 3B | Three.js 0.186, WebGL | odalar, ışık, gölge, kamera |
| Baskı | GLSL | dört renk ve varak |
| Desen | Canvas | tabaka, kapak ve ürün yüzeyleri |
| Yazı | Bricolage Grotesque | başlıklar ve metin |
| Yayın | GitHub Pages | siteyi sunar |

## Lisanslar

Three.js MIT, yazı tipi SIL Open Font License 1.1. Göktaş Matbaa logosu ve fotoğrafları matbaaya aittir. Sitenin kendisi için henüz bir lisans seçilmedi.
