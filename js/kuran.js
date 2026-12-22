/* Kur'an-ı Kerim: Tanzil Projesi'nin metni (Simple, değiştirilmeden) ve Diyanet Vakfı meali.
   İkisi de data/ klasöründe uygulamayla gelir; internetsiz çalışır. Tek dosyalık sürümde sayfanın içine gömülüdür. */

export const SURE_ADLARI = ["Fâtiha", "Bakara", "Âl-i İmrân", "Nisâ", "Mâide", "En'âm", "A'râf", "Enfâl", "Tevbe", "Yûnus",
  "Hûd", "Yûsuf", "Ra'd", "İbrâhîm", "Hicr", "Nahl", "İsrâ", "Kehf", "Meryem", "Tâhâ",
  "Enbiyâ", "Hac", "Mü'minûn", "Nûr", "Furkân", "Şuarâ", "Neml", "Kasas", "Ankebût", "Rûm",
  "Lokmân", "Secde", "Ahzâb", "Sebe'", "Fâtır", "Yâsîn", "Sâffât", "Sâd", "Zümer", "Mü'min",
  "Fussilet", "Şûrâ", "Zuhruf", "Duhân", "Câsiye", "Ahkâf", "Muhammed", "Fetih", "Hucurât", "Kâf",
  "Zâriyât", "Tûr", "Necm", "Kamer", "Rahmân", "Vâkıa", "Hadîd", "Mücâdele", "Haşr", "Mümtehine",
  "Saff", "Cuma", "Münâfikûn", "Teğâbün", "Talâk", "Tahrîm", "Mülk", "Kalem", "Hâkka", "Meâric",
  "Nûh", "Cin", "Müzzemmil", "Müddessir", "Kıyâme", "İnsân", "Mürselât", "Nebe'", "Nâziât", "Abese",
  "Tekvîr", "İnfitâr", "Mutaffifîn", "İnşikâk", "Bürûc", "Târık", "A'lâ", "Gâşiye", "Fecr", "Beled",
  "Şems", "Leyl", "Duhâ", "İnşirâh", "Tîn", "Alak", "Kadr", "Beyyine", "Zilzâl", "Âdiyât",
  "Kâria", "Tekâsür", "Asr", "Hümeze", "Fîl", "Kureyş", "Mâûn", "Kevser", "Kâfirûn", "Nasr",
  "Tebbet", "İhlâs", "Felak", "Nâs"];

/* sık yazılan ayetler: [ad, sûre, ilk ayet, son ayet] */
export const HAZIR_AYETLER = [
  ["Fâtiha", 1, 1, 7], ["Âyetü'l-Kürsî", 2, 255, 255], ["Âmenerrasûlü", 2, 285, 286], ["Rabbenâ âtinâ", 2, 201, 201],
  ["Nûr ayeti", 24, 35, 35], ["Rabbişrah lî", 20, 25, 28], ["Kalpler ancak…", 13, 28, 28], ["Fetih", 48, 1, 3],
  ["Haşr sonu", 59, 22, 24], ["Yâsîn başı", 36, 1, 12], ["Rahmân başı", 55, 1, 13], ["Mülk başı", 67, 1, 5],
  ["İnşirâh", 94, 1, 8], ["Asr", 103, 1, 3], ["Kevser", 108, 1, 3], ["İhlâs", 112, 1, 4], ["Felak", 113, 1, 5], ["Nâs", 114, 1, 6]];

/* bir levhaya en çok bu kadar ayet: daha fazlası okunmayacak kadar küçülür */
export const AZAMI_AYET = 40;

let veri = null, yukleniyor = null;
function ayristir(metin) {
  const s = [];
  for (const l of metin.split("\n")) {
    if (!l || l[0] === "#") continue;
    const i = l.indexOf("|"), j = l.indexOf("|", i + 1);
    if (i < 0 || j < 0) continue;
    const su = +l.slice(0, i), a = +l.slice(i + 1, j);
    (s[su] || (s[su] = []))[a] = l.slice(j + 1).trim();
  }
  return s;
}
async function dosya(ad) {
  const gomulu = document.getElementById("veri-" + ad);   // tek dosyalık sürüm
  if (gomulu) return gomulu.textContent;
  const r = await fetch("data/" + ad + ".txt");
  if (!r.ok) throw new Error(ad + " yüklenemedi");
  return r.text();
}
export function kuranYukle() {
  if (!yukleniyor) yukleniyor = Promise.all([dosya("kuran"), dosya("meal")])
    .then(([k, m]) => { veri = { ar: ayristir(k), tr: ayristir(m) }; return veri; })
    .catch(e => { yukleniyor = null; throw e; });
  return yukleniyor;
}
export const kuranHazir = () => !!veri;
export const ayetSayisi = s => veri && veri.ar[s] ? veri.ar[s].length - 1 : 0;

const ARAP_RAKAMLARI = "٠١٢٣٤٥٦٧٨٩";
export const arapRakam = n => String(n).replace(/\d/g, d => ARAP_RAKAMLARI[d]);
/* ayet sonu: "۝" ve ayet numarası; yazı dizilirken ayrı bir kelime sayılır ve süslü durak olarak çizilir */
export const DURAK = "۝";
export const durakMi = w => /^۝[٠-٩]+$/.test(w);
export const durakNo = w => +[...w.slice(1)].map(c => ARAP_RAKAMLARI.indexOf(c)).join("");
/* Tanzil'de besmele sûrenin ilk ayetiyle aynı satırda gelir (95 ve 97'de şeddeli): harekesiz karşılaştırıp ayırır */
const harekesiz = w => w.replace(/[ً-ٰٟۖ-ۭـ]/g, "");
function besmeleAyir(ar) {
  const k = ar.split(" ");
  return k.length > 4 && k.slice(0, 4).map(harekesiz).join(" ") === "بسم الله الرحمن الرحيم" ? k.slice(4).join(" ") : ar;
}

/* Seçilen ayetler: [{ no, ar (sonunda durak), tr }], besmele ayrı satır */
export function secim(S) {
  const s = S.sure, n = ayetSayisi(s);
  const a1 = Math.min(Math.max(1, S.a1), n), a2 = Math.min(Math.max(S.a2, a1), n, a1 + AZAMI_AYET - 1);
  const ayetler = [];
  for (let a = a1; a <= a2; a++) {
    let ar = veri.ar[s][a];
    if (a === 1 && s !== 1) ar = besmeleAyir(ar);
    ar = ar.replace(/۞\s*/g, "").trim();   // ۞ hizb işareti mushafta kenarda durur, satıra yazılmaz
    ayetler.push({ no: a, ar: ar + " " + DURAK + arapRakam(a), tr: veri.tr[s][a] || "" });
  }
  // ayrı satırdaki besmele Fâtiha'nın ilk ayetinin kendisidir (Tanzil metni olduğu gibi)
  const besmele = S.besmele && a1 === 1 && s !== 1 && s !== 9 ? { ar: veri.ar[1][1], tr: veri.tr[1][1] } : null;
  return { besmele, ayetler, a1, a2, ad: SURE_ADLARI[s - 1] };
}

/* ---- ayet arama: mealde (Türkçe), Arapça metinde (harekesiz), "2:255" ya da "Bakara 255" ---- */
/* Türkçe: küçük harf, şapkasız; uzunluk korunur ki bulunan yer mealde de aynı sırada olsun */
const sadeTr = t => t.toLocaleLowerCase("tr").replace(/[âà]/g, "a").replace(/[îì]/g, "i").replace(/[ûù]/g, "u");
const sadeAr = t => harekesiz(t).replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه");
let dizin = null;
function dizinKur() {
  dizin = [];
  for (let s = 1; s <= 114; s++) for (let a = 1; a < veri.ar[s].length; a++)
    dizin.push({ s, a, tr: sadeTr(veri.tr[s][a] || ""), ar: sadeAr(veri.ar[s][a]) });
}
const sureAdiSade = SURE_ADLARI.map(a => sadeTr(a).replace(/['’-]/g, "").replace(/\s+/g, " "));
function sureBul(ad) {
  const q = sadeTr(ad).replace(/['’-]/g, "").replace(/\s+/g, " ").trim();
  if (!q) return 0;
  const i = sureAdiSade.findIndex(a => a === q);
  return (i >= 0 ? i : sureAdiSade.findIndex(a => a.startsWith(q))) + 1;
}
/* sonuç: { toplam, liste: [{ s, a, parca }] }; parca: mealden bulunan yerin çevresi */
export function ayetAra(sorgu, enCok = 50) {
  const q = sorgu.trim();
  if (!veri || q.length < 2 && !/^\d/.test(q)) return { toplam: 0, liste: [] };
  if (!dizin) dizinKur();
  const sonuc = [];
  const ekle = (s, a, i, uz) => {
    const m = veri.tr[s][a] || "";
    const bas = Math.max(0, i - 40), son = Math.min(m.length, (i < 0 ? 0 : i) + uz + 70);
    sonuc.push({ s, a, parca: i < 0 ? kirp(m, 120) : (bas ? "…" : "") + m.slice(bas, son) + (son < m.length ? "…" : "") });
  };
  // künye: "2:255", "2 255", "2/255", "Bakara 255", "bakara 255-257", "İhlâs"
  const kunye = q.match(/^(\d{1,3}|[^\d:/]+?)\s*[:/.\s]\s*(\d{1,3})(?:\s*[-–]\s*(\d{1,3}))?$/) || q.match(/^(\d{1,3})$/);
  if (kunye) {
    const s = /^\d+$/.test(kunye[1]) ? +kunye[1] : sureBul(kunye[1]);
    if (s >= 1 && s <= 114) {
      const n = veri.ar[s].length - 1, a1 = Math.min(+(kunye[2] || 1), n);
      const a2 = Math.min(kunye[3] ? +kunye[3] : kunye[2] ? a1 : 5, n);
      for (let a = a1; a <= a2 && sonuc.length < enCok; a++) ekle(s, a, -1, 0);
      if (sonuc.length) return { toplam: sonuc.length, liste: sonuc };
    }
  }
  const s0 = sureBul(q);   // yalnız sûre adı yazıldıysa sûrenin başı
  if (s0 && !/[\u0600-\u06FF]/.test(q) && sureAdiSade[s0 - 1].startsWith(sadeTr(q).replace(/['’-]/g, "").trim()) && q.length >= 3) {
    for (let a = 1; a < Math.min(veri.ar[s0].length, 6); a++) ekle(s0, a, -1, 0);
  }
  let toplam = sonuc.length;
  if (/[\u0600-\u06FF]/.test(q)) {
    const aq = sadeAr(q);
    for (const d of dizin) if (d.ar.includes(aq)) { toplam++; if (sonuc.length < enCok) ekle(d.s, d.a, -1, 0); }
  } else {
    const tq = sadeTr(q);
    for (const d of dizin) { const i = d.tr.indexOf(tq); if (i >= 0) { toplam++; if (sonuc.length < enCok) ekle(d.s, d.a, i, tq.length); } }
  }
  return { toplam, liste: sonuc };
}
const kirp = (t, n) => t.length > n ? t.slice(0, n).replace(/\s+\S*$/, "") + "…" : t;

/* Levhaya yazılacak metin eki: drawText bunu kullanır */
export function kuranEki(S) {
  const k = secim(S);
  const arap = (k.besmele ? [k.besmele.ar] : []).concat(k.ayetler.map(a => a.ar).join(" "));
  // aynı meal birden çok ayete verilmişse (birleşik meal) bir kez, aralıklı numarayla yazılır
  const gruplar = [];
  for (const a of k.ayetler) {
    const g = gruplar[gruplar.length - 1];
    if (g && g.tr === a.tr) g.son = a.no; else gruplar.push({ ilk: a.no, son: a.no, tr: a.tr });
  }
  const altMeal = [gruplar.map(g => `(${g.ilk}${g.son > g.ilk ? "–" + g.son : ""}) ${g.tr}`).join(" ")];
  const bloklar = (k.besmele ? [{ ar: k.besmele.ar, tr: k.besmele.tr }] : [])
    .concat(k.ayetler.map((a, i) => ({ ar: a.ar, tr: k.ayetler[i + 1] && k.ayetler[i + 1].tr === a.tr ? "" : a.tr })));
  const altyazi = `${k.ad} Sûresi, ${k.a1}${k.a2 > k.a1 ? "–" + k.a2 : ""}`;
  return { duzen: S.meal, arap, altMeal, bloklar, altyazi };
}

/* ---- ayet durağı (ayet sonundaki süslü gül) ---- */
export function durakCiz(ctx, cx, cy, r, no, A, S) {
  const tur = S.durak || "altin", altin = A.gold, zemin = (A.kagit && A.kagit[0]) || "#f3ead6";
  ctx.save(); ctx.shadowColor = "transparent";
  if (tur === "nokta") {
    ctx.fillStyle = altin; ctx.beginPath(); ctx.arc(cx, cy, r * .3, 0, 7); ctx.fill();
    ctx.restore(); return;
  }
  const ic = r * .6;
  const renkli = tur === "renkli";
  if (tur === "tigli") {   // dışa doğru on iki tığ
    ctx.fillStyle = altin; ctx.beginPath();
    for (let i = 0; i < 24; i++) {
      const a = i * Math.PI / 12 - Math.PI / 2, rr = i % 2 ? ic * 1.06 : r;
      ctx.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr);
    }
    ctx.closePath(); ctx.fill();
  } else {   // sekiz yapraklı gül
    ctx.fillStyle = altin;
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4;
      ctx.beginPath(); ctx.ellipse(cx + Math.cos(a) * r * .72, cy + Math.sin(a) * r * .72, r * .3, r * .2, a, 0, 7); ctx.fill();
    }
  }
  // iç daire: altın halka, içi kâğıt rengi (renkli durakta tezhip zemini)
  ctx.beginPath(); ctx.arc(cx, cy, ic, 0, 7);
  ctx.fillStyle = renkli ? (A.zemin || "#14275a") : zemin; ctx.fill();
  ctx.lineWidth = r * .1; ctx.strokeStyle = altin; ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, cy, ic * .8, 0, 7); ctx.lineWidth = r * .03; ctx.stroke();
  // numara
  const yazi = arapRakam(no);
  ctx.font = `${r * (yazi.length > 2 ? .58 : .74)}px "Amiri"`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.direction = "rtl";
  ctx.fillStyle = renkli ? altin : (A.koyu ? altin : "#3b2a12");
  ctx.fillText(yazi, cx, cy + r * .08);
  ctx.restore();
}
