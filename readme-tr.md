# DeerShot

[English](README.md) · **Türkçe**

Amber Ridge ormanında dört dakika içinde üç erkek geyik avla. Masaüstü tarayıcıda birinci şahıs bakış açısıyla oynanan DeerShot’ta, sonbahar renklerine bürünmüş ormanda on bir geyik dolaşıyor. Sessizce yaklaşabilir ya da daha fazla puan için dürbünün mesafe ölçerini kullanarak uzaktan atış yapabilirsin.

![Amber Ridge ormanının oyuncunun gözünden görünümü](docs/gameplay.jpg)

## Kurulum ve çalıştırma

Node.js 22.12 veya üzeri, npm, klavye, fare ve WebGL 2 ile fare kilidini destekleyen bir masaüstü tarayıcı gerekir.

```powershell
git clone https://github.com/ersinkoc/deershot.git
cd deershot
npm ci
npm run dev
```

Vite’ın terminalde gösterdiği yerel adresi aç ve **Begin hunt** düğmesine tıkla. Tarayıcı sorarsa farenin kilitlenmesine izin ver. Ekran **Loading forest** yazısında kalırsa `index.html` dosyasını doğrudan değil, sunucu adresinden açtığını kontrol et.

## Kontroller

| Tuş | İşlev |
| --- | --- |
| W / A / S / D | Hareket et |
| Hareket ederken Shift’e basılı tut | Sessizce yaklaş |
| Fare | Etrafa bak |
| Sağ fare tuşuna basılı tut | Nişan al |
| Sol fare tuşu | Ateş et |
| 1 / 2 | Yivli tüfeği / çifteyi seç |
| R | Yeniden doldur |
| Esc | Oyunu duraklat ve fareyi serbest bırak |

## Ekipman ve puanlama

| Silah | Kapasite | Azami menzil | Nişangâh |
| --- | ---: | ---: | --- |
| Ridge .308 | 5 mermi | 80 m | Mesafe ölçerli 4× dürbün |
| Twin 12 GA | 2 fişek | 24 m | 1,6× yakınlaştırma |

Her geyik için **100 puan, her metre için 4 ek puan** kazanırsın. Mesafe en yakın tam metreye yuvarlanır. Örneğin 20 metreden yapılan başarılı bir atış 180 puan kazandırır. Ağaçlar ve kayalar atışını engelleyebilir. Iskalasan bile silah sesi yakındaki geyikleri kaçırır. Çifteye geçmeden önce mesafeyi kontrol et.

## Geliştirme

- `npm run build` TypeScript türlerini denetler ve üretim sürümünü `dist/` klasörüne yazar. Yerel önizleme için `npm exec -- vite preview` komutunu çalıştır.
- `npm test` [Playwright oyun testini](tests/hunt.spec.ts) çalıştırır. Google Chrome’un kurulu ve test sunucusunun kullanacağı `5198` numaralı portun boş olması gerekir.

Oyun, modelleri ve dokuları kodla üretir. [Orman](src/forest.ts) aynı bitki geometrisini birçok konumda kullanır. [Geyik animasyonları](src/deer.ts) ortak geometriler ve hareketli eklemlerle oluşturulur. [Three.js görüntüleme kodu](src/view.ts) yumuşak gölgeleri, ACES ton eşlemeyi ve ekran kenarlarını karartma efektini bir araya getirir. Kontroller ve puanlama için [oyun mantığına](src/main.ts), silah ayarları ve sesler için [ekipman koduna](src/gear.ts) bakabilirsin.
