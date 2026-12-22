/* Uygulamayı internetsiz de çalıştırır.
   İnternet varken her dosyayı önce sunucudan alır (en yeni sürüm gelir) ve önbelleği tazeler;
   internet yoksa önbellekteki kopyayı verir. Bir dosya değiştiğinde SURUM'ü ve main.js'teki SURUM'ü artırın. */
const SURUM = "nesih-levha-v19";
const DOSYALAR = [
  "./", "index.html", "manifest.webmanifest", "gizlilik.html",
  "css/style.css", "css/fonts.css",
  "js/state.js", "js/ebru.js", "js/tezhip.js", "js/isleme.js", "js/kuran.js", "js/yazi.js", "js/ceviri.js", "js/mesaj.js", "js/hadis.js", "js/main.js",
  // Kur'an metni ve meal (yaklaşık 2,3 MB; sıkıştırılmış olarak çok daha az iner)
  "data/kuran.txt", "data/meal.txt",
  "icons/icon-180.png", "icons/icon-192.png", "icons/icon-512.png", "icons/icon-maskable-192.png", "icons/icon-maskable-512.png",
  "fonts/Amiri-400-arabic.woff2", "fonts/Amiri-400-latin.woff2", "fonts/Amiri-400-latin-ext.woff2",
  "fonts/Amiri-700-latin.woff2", "fonts/Amiri-700-latin-ext.woff2",
  "fonts/Inter-400-latin.woff2", "fonts/Inter-400-latin-ext.woff2",
  "fonts/NotoNaskhArabic-400-arabic.woff2", "fonts/NotoNaskhArabic-400-latin.woff2", "fonts/NotoNaskhArabic-400-latin-ext.woff2",
  "fonts/ScheherazadeNew-400-arabic.woff2", "fonts/ScheherazadeNew-400-latin.woff2", "fonts/ScheherazadeNew-400-latin-ext.woff2", "fonts/NotoNastaliqUrdu-400-arabic.woff2", "fonts/Katibeh-400-arabic.woff2", "fonts/ReemKufi-arabic.woff2", "fonts/ArefRuqaa-400-arabic.woff2",
  "fonts/CormorantGaramond-500-latin-ext.woff2", "fonts/CormorantGaramond-500-latin.woff2", "fonts/CormorantGaramond-500i-latin-ext.woff2", "fonts/CormorantGaramond-500i-latin.woff2", "fonts/DancingScript-600-latin-ext.woff2", "fonts/DancingScript-600-latin.woff2", "fonts/GreatVibes-400-latin-ext.woff2", "fonts/GreatVibes-400-latin.woff2", "fonts/Lobster-400-latin-ext.woff2", "fonts/Lobster-400-latin.woff2", "fonts/Parisienne-400-latin-ext.woff2", "fonts/Parisienne-400-latin.woff2", "fonts/PlayfairDisplay-400-latin-ext.woff2", "fonts/PlayfairDisplay-400-latin.woff2", "fonts/PlayfairDisplay-400i-latin-ext.woff2", "fonts/PlayfairDisplay-400i-latin.woff2"
];

self.addEventListener("install", e => {
  // cache:"reload": tarayıcının HTTP önbelleğindeki eski kopyaları değil, sunucudakini al
  e.waitUntil(caches.open(SURUM)
    .then(c => c.addAll(DOSYALAR.map(u => new Request(u, { cache: "reload" }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== SURUM).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  const yaziTipi = /\.(woff2|ttf|png)$/.test(req.url) || /\/data\/[^/]+\.txt$/.test(req.url);
  // yazı tipleri, ikonlar ve Kur'an metni değişmez: önbellekten; diğerleri: önce ağ, yoksa önbellek
  if (yaziTipi) {
    e.respondWith(caches.match(req).then(hit => hit || fetch(req)));
    return;
  }
  // İnternet zayıfsa (bağlı görünüp yanıt gelmiyorsa) en çok 3 sn bekle, sonra önbellekteki kopyayı ver;
  // ağdan gelen yanıt yine de önbelleğe yazılır, bir sonraki açılışta o kullanılır.
  const ag = fetch(req, { cache: "no-cache" }).then(res => {
    if (res.ok) { const kopya = res.clone(); caches.open(SURUM).then(c => c.put(req, kopya)); }
    return res;
  });
  const onbellek = () => caches.match(req, { ignoreSearch: true });
  const yedek = () => onbellek().then(hit => hit || (req.mode === "navigate" ? caches.match("index.html") : undefined));
  e.respondWith(new Promise(ok => {
    let bitti = false;
    const ver = r => { if (!bitti && r) { bitti = true; ok(r); } };
    const sure = setTimeout(() => onbellek().then(ver), 3000);
    ag.then(r => { clearTimeout(sure); ver(r); })
      .catch(() => { clearTimeout(sure); yedek().then(hit => { ver(hit); if (!bitti) ok(Response.error()); }); });
  }));
  e.waitUntil(ag.catch(() => {}));
});
