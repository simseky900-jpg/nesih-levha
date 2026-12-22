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
