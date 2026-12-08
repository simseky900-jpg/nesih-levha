/* Uygulamayı internetsiz çalıştırır: ilk açılışta tüm dosyaları önbelleğe alır, sonra önbellekten sunar.
   Bir dosya değiştiğinde SURUM'ü artırın; eski önbellek silinir. */
const SURUM = "nesih-levha-v2";
const DOSYALAR = [
  "./", "index.html", "manifest.webmanifest",
  "css/style.css", "css/fonts.css",
  "js/state.js", "js/ebru.js", "js/tezhip.js", "js/yazi.js", "js/ceviri.js", "js/main.js",
  "icons/icon-180.png", "icons/icon-192.png", "icons/icon-512.png",
  "fonts/Amiri-400-arabic.woff2", "fonts/Amiri-400-latin.woff2", "fonts/Amiri-400-latin-ext.woff2",
  "fonts/Amiri-700-latin.woff2", "fonts/Amiri-700-latin-ext.woff2",
  "fonts/Inter-400-latin.woff2", "fonts/Inter-400-latin-ext.woff2",
  "fonts/NotoNaskhArabic-400-arabic.woff2", "fonts/NotoNaskhArabic-400-latin.woff2", "fonts/NotoNaskhArabic-400-latin-ext.woff2",
  "fonts/ScheherazadeNew-400-arabic.woff2", "fonts/ScheherazadeNew-400-latin.woff2", "fonts/ScheherazadeNew-400-latin-ext.woff2"
];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(SURUM).then(c => c.addAll(DOSYALAR)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== SURUM).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  e.respondWith(caches.match(req, { ignoreSearch: true }).then(hit => hit || fetch(req).then(res => {
    if (res.ok) { const kopya = res.clone(); caches.open(SURUM).then(c => c.put(req, kopya)); }
    return res;
  }).catch(() => caches.match("index.html"))));
});
