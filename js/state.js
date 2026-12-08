/* Ortak durum, sabitler ve yardımcılar */
export const $ = s => document.querySelector(s);

export const PRESETS = [
  ["Besmele", "بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيمِ"],
  ["Kelime-i tevhid", "لَا إِلٰهَ إِلَّا اللّٰهُ\nمُحَمَّدٌ رَسُولُ اللّٰهِ"],
  ["Maşallah", "مَا شَاءَ اللّٰهُ"],
  ["Hasbünallah", "حَسْبُنَا اللّٰهُ وَنِعْمَ الْوَكِيلُ"],
  ["Salavat", "اَللّٰهُمَّ صَلِّ عَلٰى سَيِّدِنَا مُحَمَّدٍ\nوَعَلٰى اٰلِهِ وَصَحْبِهِ وَسَلِّمْ"],
  ["Ve minallah", "وَمِنَ اللّٰهِ التَّوْفِيقُ"],
  ["Yâ Hafîz", "يَا حَفِيظُ"],
  ["Bu da geçer", "بو دخی كچر يا هو"]
];

export const PALS = {
  Lale:   ["#f1e6d0", "#b3263a", "#e3a83f", "#2d5e3e", "#7a1e2c", "#f1e6d0"],
  Derya:  ["#eee4cc", "#1d4e89", "#5fa8d3", "#0e2a47", "#c9a227", "#eee4cc"],
  Gül:    ["#f3ead9", "#d77a8f", "#8e3b5a", "#6b8f71", "#f6d6dc", "#f3ead9"],
  Toprak: ["#efe2c8", "#8a5a2b", "#d9b382", "#3e2a1a", "#a83f2f", "#efe2c8"],
  Gece:   ["#1a2142", "#3b4f8f", "#c9a24a", "#e8dcc0", "#5a2e5e", "#0f1530"]
};

export const SIZES = { dik: [1200, 1600], yatay: [1600, 1200], kare: [1400, 1400] };

export const S = { txt: PRESETS[0][1], font: "Amiri", ink: "#141210", hrk: true, sig: "", pal: "Lale", pat: "battal", frm: "tam", ori: "dik", seed: 7, size: 100, yasla: true };
try { Object.assign(S, JSON.parse(localStorage.getItem("nesihLevha") || "{}")); } catch (e) {}

export const save = () => { try { localStorage.setItem("nesihLevha", JSON.stringify(S)); } catch (e) {} };

/* tohumlu rastgele sayı üreteci (mulberry32) */
export const rng = a => () => {
  a |= 0; a = a + 0x6D2B79F5 | 0;
  let t = Math.imul(a ^ a >>> 15, 1 | a);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
  return ((t ^ t >>> 14) >>> 0) / 4294967296;
};

export const esc = t => String(t).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
