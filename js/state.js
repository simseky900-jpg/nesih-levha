/* Ortak durum, sabitler ve yardımcılar */
export const $ = s => document.querySelector(s);

/* Hazır metinler: [kategori, ad, metin, kaynak] */
export const KATEGORILER = ["Dualar", "Ayetler", "Hadisler", "Esmâ", "Sözler"];
export const PRESETS = [
  ["Dualar", "Besmele", "بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيمِ", ""],
  ["Dualar", "Kelime-i tevhid", "لَا إِلٰهَ إِلَّا اللّٰهُ\nمُحَمَّدٌ رَسُولُ اللّٰهِ", ""],
  ["Dualar", "Maşallah", "مَا شَاءَ اللّٰهُ", ""],
  ["Dualar", "Hasbünallah", "حَسْبُنَا اللّٰهُ وَنِعْمَ الْوَكِيلُ", "Âl-i İmrân 3/173"],
  ["Dualar", "Salavat", "اَللّٰهُمَّ صَلِّ عَلٰى سَيِّدِنَا مُحَمَّدٍ\nوَعَلٰى اٰلِهِ وَصَحْبِهِ وَسَلِّمْ", ""],
  ["Dualar", "Ve minallah", "وَمِنَ اللّٰهِ التَّوْفِيقُ", ""],
  ["Dualar", "Sübhânallah", "سُبْحَانَ اللّٰهِ وَبِحَمْدِهِ", ""],
  ["Dualar", "Lâ havle", "لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللّٰهِ", ""],
  ["Dualar", "Elhamdülillah", "اَلْحَمْدُ لِلّٰهِ رَبِّ الْعَالَمِينَ", "Fâtiha 1/2"],
  ["Dualar", "Tevekkeltü", "تَوَكَّلْتُ عَلَى اللّٰهِ", ""],
  ["Dualar", "Bârekallah", "بَارَكَ اللّٰهُ", ""],
  ["Dualar", "Hüve'l-Bâkî", "هُوَ الْبَاقِي", ""],
  ["Dualar", "Lâ gâlibe illallah", "لَا غَالِبَ إِلَّا اللّٰهُ", ""],

  ["Ayetler", "İnne mea'l-usri yüsrâ", "إِنَّ مَعَ الْعُسْرِ يُسْرًا", "İnşirâh 94/6"],
  ["Ayetler", "Allah sabredenlerle", "إِنَّ اللّٰهَ مَعَ الصَّابِرِينَ", "Bakara 2/153"],
  ["Ayetler", "Kalpler ancak zikirle", "أَلَا بِذِكْرِ اللّٰهِ تَطْمَئِنُّ الْقُلُوبُ", "Ra'd 13/28"],
  ["Ayetler", "Rabbi zidnî ilmâ", "رَبِّ زِدْنِي عِلْمًا", "Tâhâ 20/114"],
  ["Ayetler", "Ve mâ tevfîkî", "وَمَا تَوْفِيقِي إِلَّا بِاللّٰهِ", "Hûd 11/88"],
  ["Ayetler", "Nasrun minallah", "نَصْرٌ مِنَ اللّٰهِ وَفَتْحٌ قَرِيبٌ", "Saf 61/13"],
  ["Ayetler", "İnnâ fetahnâ", "إِنَّا فَتَحْنَا لَكَ فَتْحًا مُبِينًا", "Fetih 48/1"],
  ["Ayetler", "Rabbenâ âtinâ", "رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً\nوَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ", "Bakara 2/201"],
  ["Ayetler", "Rabbi'rhamhümâ", "وَقُلْ رَبِّ ارْحَمْهُمَا كَمَا رَبَّيَانِي صَغِيرًا", "İsrâ 17/24"],
  ["Ayetler", "Küllü nefsin", "كُلُّ نَفْسٍ ذَائِقَةُ الْمَوْتِ", "Âl-i İmrân 3/185"],
  ["Ayetler", "Ve hüve meaküm", "وَهُوَ مَعَكُمْ أَيْنَ مَا كُنْتُمْ", "Hadîd 57/4"],
  ["Ayetler", "Fezkürûnî", "فَاذْكُرُونِي أَذْكُرْكُمْ", "Bakara 2/152"],
  ["Ayetler", "Kul hüvallahü ehad", "قُلْ هُوَ اللّٰهُ أَحَدٌ", "İhlâs 112/1"],
  ["Ayetler", "Rahmeten li'l-âlemîn", "وَمَا أَرْسَلْنَاكَ إِلَّا رَحْمَةً لِلْعَالَمِينَ", "Enbiyâ 21/107"],
  ["Ayetler", "Hasbiyallah", "حَسْبِيَ اللّٰهُ لَا إِلٰهَ إِلَّا هُوَ\nعَلَيْهِ تَوَكَّلْتُ", "Tevbe 9/129"],
  ["Ayetler", "Vallahü hayru'r-râzıkîn", "وَاللّٰهُ خَيْرُ الرَّازِقِينَ", "Cuma 62/11"],

  ["Hadisler", "Ameller niyetlere göre", "إِنَّمَا الْأَعْمَالُ بِالنِّيَّاتِ", "Buhârî"],
  ["Hadisler", "Allah güzeldir", "إِنَّ اللّٰهَ جَمِيلٌ يُحِبُّ الْجَمَالَ", "Müslim"],
  ["Hadisler", "Din nasihattir", "الدِّينُ النَّصِيحَةُ", "Müslim"],
  ["Hadisler", "İnsanların hayırlısı", "خَيْرُ النَّاسِ أَنْفَعُهُمْ لِلنَّاسِ", "Taberânî"],
  ["Hadisler", "Hayâ imandandır", "الْحَيَاءُ مِنَ الْإِيمَانِ", "Buhârî"],
  ["Hadisler", "Güzel söz sadakadır", "الْكَلِمَةُ الطَّيِّبَةُ صَدَقَةٌ", "Buhârî"],
  ["Hadisler", "Merhamet etmeyene", "مَنْ لَا يَرْحَمُ لَا يُرْحَمُ", "Buhârî"],
  ["Hadisler", "Mümin müminin aynasıdır", "الْمُؤْمِنُ مِرْآةُ الْمُؤْمِنِ", "Ebû Dâvûd"],
  ["Hadisler", "Tebessüm sadakadır", "تَبَسُّمُكَ فِي وَجْهِ أَخِيكَ لَكَ صَدَقَةٌ", "Tirmizî"],
  ["Hadisler", "Temizlik imanın yarısı", "الطُّهُورُ شَطْرُ الْإِيمَانِ", "Müslim"],
  ["Hadisler", "Kur'an'ı öğrenen", "خَيْرُكُمْ مَنْ تَعَلَّمَ الْقُرْآنَ وَعَلَّمَهُ", "Buhârî"],
  ["Hadisler", "Dua ibadetin özü", "الدُّعَاءُ مُخُّ الْعِبَادَةِ", "Tirmizî"],

  ["Esmâ", "Yâ Allah", "يَا اللّٰهُ", ""],
  ["Esmâ", "Yâ Rahmân", "يَا رَحْمٰنُ", ""],
  ["Esmâ", "Yâ Rahîm", "يَا رَحِيمُ", ""],
  ["Esmâ", "Yâ Latîf", "يَا لَطِيفُ", ""],
  ["Esmâ", "Yâ Hafîz", "يَا حَفِيظُ", ""],
  ["Esmâ", "Yâ Fettâh", "يَا فَتَّاحُ", ""],
  ["Esmâ", "Yâ Vedûd", "يَا وَدُودُ", ""],
  ["Esmâ", "Yâ Rezzâk", "يَا رَزَّاقُ", ""],
  ["Esmâ", "Yâ Sabûr", "يَا صَبُورُ", ""],
  ["Esmâ", "Yâ Şâfî", "يَا شَافِي", ""],

  ["Sözler", "Bu da geçer", "بو دخی كچر يا هو", ""],
  ["Sözler", "Edeb yâ Hû", "ادب یا هو", ""],
  ["Sözler", "Sabır ile koruk helva olur", "صبر ایله قوروق\nحلوا اولور", ""],
  ["Sözler", "Her kemâlin bir zevâli var", "هر كمالڭ بر زوالی وار", ""],
  ["Sözler", "Aşk olsun", "عشق اولسون", ""],
  ["Sözler", "Sabreden derviş", "صبر ایدن درویش\nمرادینه ایرمش", ""]
];

/* Ebru renk takımları: [zemin, boyalar…] */
export const PALS = {
  Lale:   ["#f1e6d0", "#b3263a", "#e3a83f", "#2d5e3e", "#7a1e2c"],
  Derya:  ["#eee4cc", "#1d4e89", "#5fa8d3", "#0e2a47", "#c9a227"],
  Gül:    ["#f3ead9", "#d77a8f", "#8e3b5a", "#6b8f71", "#f6d6dc"],
  Toprak: ["#efe2c8", "#8a5a2b", "#d9b382", "#3e2a1a", "#a83f2f"],
  Firuze: ["#eef0e6", "#1f8a8a", "#7cc6c0", "#0f4a5a", "#c99a3a"],
  Hünkâr: ["#efe6d2", "#1b2f6b", "#8c1c2c", "#c9a24a", "#0e1838"],
  "Lâle devri": ["#f6efe2", "#e7a6b4", "#9cc3a1", "#f2d79a", "#7a9cc6"],
  Sedef:  ["#f4f1ea", "#c9c3d9", "#e8d5c4", "#b7d0d4", "#d9c4a0"],
  Zümrüt: ["#eef0e2", "#1f6b4a", "#6ea86a", "#c9a24a", "#0f3a2a"],
  Gece:   ["#1a2142", "#3b4f8f", "#c9a24a", "#e8dcc0", "#5a2e5e"]
};

/* "Renk ekle" ile sırayla önerilen klasik boyalar (ebru boyaları ve tezhip renkleri) */
export const BOYALAR = ["#b3263a", "#e3a83f", "#1d4e89", "#2d5e3e", "#7a1e2c", "#5fa8d3", "#8a5a2b", "#d77a8f",
  "#1f8a8a", "#c9a24a", "#5a2e5e", "#e8dcc0", "#a3321f", "#6b8f71", "#0e2a47", "#f2d79a", "#3e2a1a", "#9cc3a1"];

/* Tezhip renkleri: bordür/köşebent zemini, maden (altın ya da gümüş) ve çiçeklerdeki vurgu renkleri */
export const TEZHIPLER = {
  "Lâcivert-altın": { zemin: "#14275a", maden: "altin", renkler: ["#b3262c", "#f4efe2", "#3f7fbf"] },
  "Lâl-altın":      { zemin: "#5e1420", maden: "altin", renkler: ["#1d4e89", "#f4efe2", "#2d6e4e"] },
  "Zümrüt-altın":   { zemin: "#123f30", maden: "altin", renkler: ["#b3262c", "#f4efe2", "#e3a83f"] },
  "Firuze-altın":   { zemin: "#0f5560", maden: "altin", renkler: ["#b3262c", "#f4efe2", "#14275a"] },
  "Siyah-altın":    { zemin: "#15130f", maden: "altin", renkler: ["#b3262c", "#1d4e89", "#f4efe2"] },
  "Lâcivert-gümüş": { zemin: "#14275a", maden: "sim", renkler: ["#b3262c", "#e8ebee"] }
};

/* Kâğıt renkleri: [orta, kenar] */
export const KAGITLAR = {
  "Aharlı krem": ["#f8efd9", "#e9d9b6"],
  "Fildişi":     ["#fbf7ee", "#efe6d3"],
  "Gül kurusu":  ["#f6e4df", "#e5c6bd"],
  "Açık yeşil":  ["#eef2e2", "#d6dfbd"],
  "Açık mavi":   ["#e9eff3", "#cbd8e2"],
  "Somaki (koyu)": ["#2e2c36", "#1b1a21"]
};

/* Mürekkepler: renk ya da "altin"/"sim" (parlak maden) */
export const MUREKKEPLER = {
  "İs mürekkebi": "#141210", "Lâciverd": "#1b2a5c", "Lâl (bordo)": "#6e1423", "Sülüğen (kırmızı)": "#a3321f",
  "Zencar (yeşil)": "#1f5a4a", "Zer (altın)": "altin", "Sim (gümüş)": "sim"
};

/* Telefon (duvar kâğıdı): bu cihazın ekran oranında; ölçülemezse 19,5:9 */
const ekranOrani = (() => {
  try { const a = Math.max(screen.width, screen.height), b = Math.min(screen.width, screen.height), r = a / b; if (r >= 1.5 && r <= 2.5) return r; } catch (e) {}
  return 19.5 / 9;
})();
export const SIZES = { dik: [1200, 1600], yatay: [1600, 1200], kare: [1400, 1400], telefon: [1170, Math.round(1170 * ekranOrani)] };

export const S = {
  txt: PRESETS[0][2], font: "Amiri", ink: "İs mürekkebi", hrk: true, sig: "", pal: "Lale", pat: "battal", frm: "tam", ori: "dik",
  seed: 7, size: 100, yasla: true, duzen: "oto", tz: "Lâcivert-altın", kagit: "Aharlı krem", isleme: "yok", sayfa: "duz",
  kat: "Dualar", kelime: {}, cetvel: false,
  ozelPal: ["#f1e6d0", "#b3263a", "#1d4e89", "#e3a83f"],
  ozelTz: { zemin: "#14275a", maden: "altin", renkler: ["#b3262c", "#f4efe2"] }
};
try { Object.assign(S, JSON.parse(localStorage.getItem("nesihLevha") || "{}")); } catch (e) {}
// özel renkler: bozuk kayıt gelirse varsayılana dön
const renkMi = c => typeof c === "string" && /^#[0-9a-f]{6}$/i.test(c);
if (!Array.isArray(S.ozelPal) || S.ozelPal.length < 2 || !S.ozelPal.every(renkMi)) S.ozelPal = ["#f1e6d0", "#b3263a", "#1d4e89", "#e3a83f"];
if (!S.ozelTz || !renkMi(S.ozelTz.zemin) || !Array.isArray(S.ozelTz.renkler)) S.ozelTz = { zemin: "#14275a", maden: "altin", renkler: ["#b3262c", "#f4efe2"] };
// tezhip parçaları ayrı ayrı açılıp kapanır; eski "frm" seçiminden çevir
if (typeof S.bordur !== "boolean") {
  const f = S.frm;
  S.altin = true; S.bordur = f === "bordur" || f === "tam" || f === "tig"; S.kose = f === "kose" || f === "tam"; S.tig = f === "tig";
}
if (typeof S.ebru !== "boolean") S.ebru = true;
PALS["Özel"] = S.ozelPal;
TEZHIPLER["Özel"] = S.ozelTz;
// eski sürümlerden kalan değerleri yeni adlara çevir
const ESKI_MUREKKEP = { "#141210": "İs mürekkebi", "#1b2a5c": "Lâciverd", "#6e1423": "Lâl (bordo)", gold: "Zer (altın)" };
if (ESKI_MUREKKEP[S.ink]) S.ink = ESKI_MUREKKEP[S.ink];
if (!MUREKKEPLER[S.ink]) S.ink = "İs mürekkebi";
if (!PALS[S.pal]) S.pal = "Lale";
if (!TEZHIPLER[S.tz]) S.tz = "Lâcivert-altın";
if (!KAGITLAR[S.kagit]) S.kagit = "Aharlı krem";
if (!S.kelime || typeof S.kelime !== "object") S.kelime = {};

export const save = () => { try { localStorage.setItem("nesihLevha", JSON.stringify(S)); } catch (e) {} };

/* tohumlu rastgele sayı üreteci (mulberry32) */
export const rng = a => () => {
  a |= 0; a = a + 0x6D2B79F5 | 0;
  let t = Math.imul(a ^ a >>> 15, 1 | a);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
  return ((t ^ t >>> 14) >>> 0) / 4294967296;
};

export const esc = t => String(t).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
