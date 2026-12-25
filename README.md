# TEKNOFEST 2026 Savaşan İHA — Tam Birleşik Atölye

Tarayıcıda çalışan 3 sekmeli İHA tasarım atölyesi:
1. **Tasarım, Hesap & Rüzgâr** — aerodinamik, dayanım, KTR, rüzgâr, kodlama atölyesi
2. **Montaj, Cıvata & Kütle** — yapısal yerleşim, cıvatalama, görev bilgisayarı, uçuş simülasyonu
3. **3B Stüdyo Render** — görsel düzenleme ve render

Sekmeler ortak tasarım verisini (`P`, `C`) köprü (`src/shell/bridge.js`) üzerinden senkronlar.
Bu sürümde simülasyon tam ekran modu yoktur.

## Klasör yapısı
```
index.html            ← build çıktısı (tek dosya, doğrudan açılır / yayınlanır)
build.py              ← src/ parçalarını index.html'e birleştirir
src/
  shell/head.html     ← stiller, sekme çubuğu, KTR rapor katmanı
  shell/bridge.js     ← sekmeler arası senkron + KTR raporu
  shell/profil.js     ← Profil ve Formüller paneli
  core/formul.js      ← düzenlenebilir formüller (IHA_F): varsayılan ifadeler, ayrıştırıcı, uçak etiketleri
  core/iha-core.js    ← ortak hesap motoru (IHA_CORE)
  apps/tasarim.html   ← 1. sekme
  apps/montaj.html    ← 2. sekme
  apps/render.html    ← 3. sekme
```

## Geliştirme
`src/` altındaki dosyaları düzenleyin, sonra:
```
python3 build.py
```
`index.html` yeniden üretilir. **index.html'i elle düzenlemeyin**, build sırasında ezilir.

## Formülleri değiştirme
**Profil ve Formüller** düğmesi her formülün yanında bir giriş kutusu açar. Uygula düğmesi formülü ortak hesap motoruna ve 3B uçağa işler.
Değişiklikler tarayıcıda saklanır; başka bilgisayara taşımak için paneldeki Kaydet (.json) ve Yükle düğmelerini kullanın.
Varsayılan ifadeler `src/core/formul.js` içindeki `DEFS` listesindedir. Motorda bir hesabı değiştirirseniz oradaki ifadeyi de güncelleyin.

## Yayınlama (GitHub Pages)
Settings → Pages → Branch: `main` / `(root)`. Adres: `https://<kullanici>.github.io/<depo>/`

Not: 3B için three.js r128 CDN'den yüklenir; internet gerekir.
