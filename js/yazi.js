/* Yazı: metni kutulara dizer (otomatik / tek / iki / üç satır), iki yana yaslar (keşide),
   kelime kelime ince ayarı uygular ve ketebeyi ekler. */
import { goldG, rosette } from "./tezhip.js";
import { MUREKKEPLER } from "./state.js";
import { durakMi, durakNo, durakCiz } from "./kuran.js";

/* meal ve açıklama yazısı: soluk, ince bir Latin harfi */
const MEAL_YAZI = z => `500 ${z}px "Cormorant Garamond", "Amiri", serif`;
const mealRengi = A => A.koyu ? "rgba(246,238,220,.78)" : "rgba(48,36,22,.76)";
/* ayet durağının kapladığı yer */
const DURAK_EN = .95;

/* yazı tipi; eksik harf olursa Amiri'den alınır */
const yaziTipi = S => `"${S.font}", "Amiri"`;

/* harekeler ve Kur'an işaretleri */
const HRK = /[ً-ٰٟۖ-ۭ]/g;

/* ---- Satır düzeni ---- */

/* satırın genişliği (o anki ctx.font ile); ayet durakları çizildikleri genişlikte sayılır */
function genislik(ctx, t, sz) {
  if (!t.includes("۝")) return ctx.measureText(t).width;
  const k = t.split(" "), sade = k.filter(x => !durakMi(x)), d = k.length - sade.length;
  return (sade.length ? ctx.measureText(sade.join(" ")).width : 0) + d * (sz * DURAK_EN + ctx.measureText(" ").width);
}

/* Otomatik: kutuya sığan en büyük boyutu bulur; yazılan satırlar az küçülmeyle sığıyorsa bölmez. */
function otomatik(ctx, font, paragraflar, bw, bh, LH, olcek) {
  const lay = (sz, kir = true) => {
    ctx.font = `${sz}px ${font}`;
    const out = [];
    for (const para of paragraflar) {
      if (!kir) { out.push(para.trim().split(/\s+/).join(" ")); continue; }
      let cur = "";
      for (const w of para.split(/\s+/).filter(Boolean)) {
        const t = cur ? cur + " " + w : w;
        // ayet durağı önceki kelimeden ayrılıp satır başına düşmez
        if (cur && !durakMi(w) && genislik(ctx, t, sz) > bw) { out.push(cur); cur = w; } else cur = t;
      }
      out.push(cur);
    }
    const mw = Math.max(...out.map(l => genislik(ctx, l, sz)));
    return { out, ok: mw <= bw && out.length * sz * LH <= bh };
  };
  const enBuyuk = kir => {
    let lo = 10, hi = bh, best = 0;
    for (let i = 0; i < 18; i++) { const m = (lo + hi) / 2; if (lay(m, kir).ok) { best = m; lo = m; } else hi = m; }
    return best;
  };
  const kirik = enBuyuk(true), butun = enBuyuk(false);
  const kir = !(butun && butun >= kirik * .8);
  const sz = ((kir ? kirik : butun) || 10) * olcek;
  return { sz, lines: lay(sz, kir).out };
}

/* Tek / iki / üç satır: tüm kelimeleri en dengeli genişlikte n satıra böler. */
function bolunmus(ctx, font, paragraflar, bw, bh, LH, n, olcek) {
  const k = paragraflar.join(" ").split(/\s+/).filter(Boolean), N = k.length;
  ctx.font = `100px ${font}`;
  const gw = k.map(x => durakMi(x) ? 100 * DURAK_EN : ctx.measureText(x).width), sp = ctx.measureText(" ").width;
  const gen = (a, b) => { let t = 0; for (let i = a; i < b; i++) t += gw[i]; return t + sp * Math.max(0, b - a - 1); };
  let enIyi = [[0, N]], puan = gen(0, N);
  if (n >= 2 && N >= 2) {
    if (n === 2 || N === 2) {
      for (let a = 1; a < N; a++) { const p = Math.max(gen(0, a), gen(a, N)); if (p < puan) { puan = p; enIyi = [[0, a], [a, N]]; } }
    } else {
      puan = Infinity;
      for (let a = 1; a < N - 1; a++) for (let b = a + 1; b < N; b++) {
        const p = Math.max(gen(0, a), gen(a, b), gen(b, N)); if (p < puan) { puan = p; enIyi = [[0, a], [a, b], [b, N]]; }
      }
    }
  }
  const lines = enIyi.map(([a, b]) => k.slice(a, b).join(" "));
  const sz = Math.min(100 * bw / Math.max(puan, 1), bh / (lines.length * LH)) * olcek;
  return { sz, lines };
}

/* ---- İki yana yaslama: keşide (tatvil) ---- */
const TATVIL = "ـ";
const ISARET = /[ً-ٰٟۖ-ۭ]/;
const HARF = /[ؠ-ؿف-يٮ-ۓەۺ-ۼ]/;
const SOLA_BAGLANMAZ = new Set([..."ءآأؤإاٱةدذرزوژۀ"]);
const ELIF = new Set([..."اأإآٱ"]);
const KESIDE_SINIRI = 6;

/* Keşide konabilecek yerler; her kelimenin son uygun aralığı önceliklidir. "Allah" ve lâm-elif atlanır. */
function kesideYerleri(satir) {
  const yerler = [];
  let bas = 0;
  for (const kelime of satir.split(" ")) {
    const sade = kelime.replace(new RegExp(ISARET.source, "g"), "");
    if (!sade.includes("لله")) {
      const harfler = [];
      for (let i = 0; i < kelime.length; i++) if (HARF.test(kelime[i])) harfler.push(i);
      const kelimeYerleri = [];
      for (let k = 0; k < harfler.length - 1; k++) {
        const a = kelime[harfler[k]], b = kelime[harfler[k + 1]];
        let arada = true;
        for (let j = harfler[k] + 1; j < harfler[k + 1]; j++) if (!ISARET.test(kelime[j])) arada = false;
        if (arada && !SOLA_BAGLANMAZ.has(a) && b !== "ء" && !(a === "ل" && ELIF.has(b))) kelimeYerleri.push(bas + harfler[k + 1]);
      }
      kelimeYerleri.forEach((p, i) => yerler.push({ p, oncelik: i === kelimeYerleri.length - 1 ? 0 : 1 }));
    }
    bas += kelime.length + 1;
  }
  return yerler;
}
function tatvilEkle(satir, sayilar) {
  let s = satir;
  [...sayilar.entries()].sort((a, b) => b[0] - a[0]).forEach(([p, n]) => { if (n > 0) s = s.slice(0, p) + TATVIL.repeat(n) + s.slice(p); });
  return s;
}
/* Satıra hedef genişliğe kadar tatvil ekler (o anki ctx.font ile ölçer). */
function kesideli(ctx, satir, hedef) {
  const w = ctx.measureText(satir).width, yerler = kesideYerleri(satir);
  if (!yerler.length) return satir;
  const tw = ctx.measureText(TATVIL).width || 1;
  let n = Math.floor((hedef - w) / tw);
  const sayilar = new Map(), sira = [], birinciler = yerler.filter(y => y.oncelik === 0);
  for (let tur = 0; n > 0 && tur < KESIDE_SINIRI * 2; tur++) {
    let ilerledi = false;
    for (const yer of (tur < 2 ? birinciler : yerler)) {
      if (n <= 0) break;
      const c = sayilar.get(yer.p) || 0;
      if (c >= KESIDE_SINIRI) continue;
      sayilar.set(yer.p, c + 1); sira.push(yer.p); n--; ilerledi = true;
    }
    if (!ilerledi && tur >= 2) break;
  }
  let s = tatvilEkle(satir, sayilar);
  while (sira.length && ctx.measureText(s).width > hedef) { const p = sira.pop(); sayilar.set(p, sayilar.get(p) - 1); s = tatvilEkle(satir, sayilar); }
  return s;
}

/* ---- Mürekkep ---- */
function murekkep(ctx, ad, A, z) {
  let v = MUREKKEPLER[ad] || ad;
  if (A.koyu && v === MUREKKEPLER["İs mürekkebi"]) v = "altin";   // koyu kâğıtta siyah görünmez
  if (v === "altin" || v === "sim") {
    ctx.shadowColor = "rgba(40,30,0,.35)"; ctx.shadowBlur = A.m * .003; ctx.shadowOffsetY = A.m * .001;
    return goldG(ctx, 0, -z * .6, 0, z * .6, v);
  }
  ctx.shadowColor = "transparent";
  return v;
}

/* ---- Kelime ince ayarı ---- */
const ayarAl = (S, idx, kelime) => { const a = S.kelime && S.kelime[idx]; return a && a.k === kelime ? a : null; };

/* Bir satırı kelime kelime çizer; yaslama, keşide ve kelime ayarlarını uygular. Sonraki kelime sırasını döndürür. */
function satirCiz(ctx, S, A, satir, cx, y, hedef, sz, sayac, liste) {
  ctx.font = `${sz}px ${yaziTipi(S)}`;
  const dogal = genislik(ctx, satir, sz);
  const yasla = S.yasla && dogal >= hedef * .45 && hedef - dogal > 1;
  // keşide hedefi, durakların ölçülen ve çizilen genişlikleri arasındaki farkla düzeltilir
  const s = yasla ? kesideli(ctx, satir, hedef - (dogal - ctx.measureText(satir).width)) : satir;
  const asil = satir.split(" "), parca = s.split(" ");
  const olc = parca.map((p, i) => {
    liste.push(asil[i]);
    if (durakMi(p)) return { p, z: sz, w: sz * DURAK_EN, a: null, durak: durakNo(p) };
    const a = ayarAl(S, sayac + i, asil[i]), z = sz * (a ? (a.boy || 100) / 100 : 1);
    ctx.font = `${z}px ${yaziTipi(S)}`;
    return { p, z, w: ctx.measureText(p).width, a };
  });
  ctx.font = `${sz}px ${yaziTipi(S)}`;
  const bosluk = ctx.measureText(" ").width, toplam = olc.reduce((t, o) => t + o.w, 0);
  // kelime arası en çok 3 boşluk kadar açılır; keşide yetmezse satır ortada kalır, kelimeler kopuk durmaz
  const ara = yasla && olc.length > 1 ? Math.min(bosluk * 3, Math.max(bosluk * .5, (hedef - toplam) / (olc.length - 1))) : bosluk;
  let x = cx + (toplam + ara * (olc.length - 1)) / 2;   // sağdan sola
  for (const o of olc) {
    if (o.durak) { durakCiz(ctx, x - o.w / 2, y, sz * .44, o.durak, A, S); x -= o.w + ara; continue; }
    const a = o.a;
    ctx.save();
    ctx.translate(x - o.w / 2 + (a ? (a.dx || 0) / 100 * sz : 0), y + (a ? (a.dy || 0) / 100 * sz : 0));
    if (a && a.don) ctx.rotate(a.don * Math.PI / 180);
    ctx.font = `${o.z}px ${yaziTipi(S)}`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.direction = "rtl";
    ctx.fillStyle = murekkep(ctx, a && a.renk ? a.renk : S.ink, A, o.z);
    ctx.fillText(o.p, 0, 0);
    ctx.restore();
    x -= o.w + ara;
  }
  return sayac + olc.length;
}

/* Satır cetveli: yazı boyuyla orantılı ince çift altın çizgi */
function cetvel(ctx, A, xa, xb, y, sz) {
  ctx.save(); ctx.shadowColor = "transparent"; ctx.strokeStyle = A.gold;
  ctx.lineWidth = Math.max(1, sz * .035); ctx.beginPath(); ctx.moveTo(xa, y); ctx.lineTo(xb, y); ctx.stroke();
  ctx.lineWidth = Math.max(.6, sz * .012); ctx.beginPath(); ctx.moveTo(xa, y + sz * .07); ctx.lineTo(xb, y + sz * .07); ctx.stroke();
  ctx.restore();
}

/* Bir kutuya paragrafları dizer. */
function blokDuzeni(ctx, S, paragraflar, kutu, LH) {
  const bw = kutu.x1 - kutu.x0, bh = kutu.y1 - kutu.y0, olcek = S.size / 100;
  const duzen = kutu.rol === "ust" ? "tek" : S.duzen;
  return duzen === "oto" || duzen === "siir" ? otomatik(ctx, yaziTipi(S), paragraflar, bw, bh, LH, olcek)
    : bolunmus(ctx, yaziTipi(S), paragraflar, bw, bh, LH, { tek: 1, iki: 2, uc: 3 }[duzen] || 1, olcek);
}
/* top: ilk satırın üst kenarı (verilmezse kutuda dikey ortalanır) */
function blokCiz(ctx, S, A, f, kutu, top, LH, sayac, liste) {
  const bw = kutu.x1 - kutu.x0, bh = kutu.y1 - kutu.y0, olcek = S.size / 100;
  ctx.font = `${f.sz}px ${yaziTipi(S)}`;
  const cx = (kutu.x0 + kutu.x1) / 2, sh = f.sz * LH, tot = f.lines.length * sh;
  const y0 = (top ?? kutu.y0 + (bh - tot) / 2) + sh / 2;
  const hedef = Math.max(bw * olcek, ...f.lines.map(l => genislik(ctx, l, f.sz)));
  f.lines.forEach((l, i) => { sayac = satirCiz(ctx, S, A, l, cx, y0 + i * sh, hedef, f.sz, sayac, liste); });
  if (S.cetvel) {
    // her satırın altına, yaslanan yazı genişliğinde
    const xa = cx - hedef / 2, xb = cx + hedef / 2;
    for (let i = 0; i < f.lines.length; i++) cetvel(ctx, A, xa, xb, y0 + i * sh + f.sz * .62, f.sz);
  }
  return sayac;
}
function cizBlok(ctx, S, A, paragraflar, kutu, LH, sayac, liste) {
  return blokCiz(ctx, S, A, blokDuzeni(ctx, S, paragraflar, kutu, LH), kutu, null, LH, sayac, liste);
}

/* ---- Kur'an ve hadis: ayet durakları, soluk meal ---- */

/* Latin harfli metni genişliğe göre satırlara böler (o anki ctx.font ile) */
function sar(ctx, metin, w) {
  const out = []; let cur = "";
  for (const k of metin.split(/\s+/).filter(Boolean)) {
    const t = cur ? cur + " " + k : k;
    if (cur && ctx.measureText(t).width > w) { out.push(cur); cur = k; } else cur = t;
  }
  if (cur) out.push(cur);
  return out;
}
function mealSatirlari(ctx, A, satirlar, cx, y, z, LH) {
  ctx.save(); ctx.shadowColor = "transparent";
  ctx.font = MEAL_YAZI(z); ctx.fillStyle = mealRengi(A); ctx.direction = "ltr"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  satirlar.forEach((s, i) => ctx.fillText(s, cx, y + (i + .5) * z * LH));
  ctx.restore();
}
/* Arapça yazıyla meal arasında küçük altın ayraç */
function mealAyraci(ctx, A, cx, y, w) {
  ctx.save(); ctx.shadowColor = "transparent"; ctx.strokeStyle = A.gold; ctx.fillStyle = A.gold; ctx.lineWidth = Math.max(1, w * .012);
  ctx.beginPath(); ctx.moveTo(cx - w / 2, y); ctx.lineTo(cx - w * .08, y); ctx.moveTo(cx + w * .08, y); ctx.lineTo(cx + w / 2, y); ctx.stroke();
  const d = w * .045; ctx.beginPath(); ctx.moveTo(cx, y - d); ctx.lineTo(cx + d, y); ctx.lineTo(cx, y + d); ctx.lineTo(cx - d, y); ctx.fill();
  ctx.restore();
}
const MEAL_LH = 1.42;

/* Her ayetin altında meali: ayet ayet blok; hepsine sığan en büyük yazı boyu aranır */
function ayetAyetCiz(ctx, S, A, kutu, ek, LH, liste) {
  const bw = kutu.x1 - kutu.x0, bh = kutu.y1 - kutu.y0, olcek = S.size / 100, font = yaziTipi(S), cx = (kutu.x0 + kutu.x1) / 2;
  const ORAN = .42, ARA = .5, MEAL_ARA = .12;
  const dizi = sz => {
    const mz = sz * ORAN; let h = 0, enGenis = 0;
    const ogeler = ek.bloklar.map(b => {
      ctx.font = `${sz}px ${font}`;
      const ar = [];
      let cur = "";
      for (const w of b.ar.split(/\s+/).filter(Boolean)) {
        const t = cur ? cur + " " + w : w;
        if (cur && !durakMi(w) && genislik(ctx, t, sz) > bw) { ar.push(cur); cur = w; } else cur = t;
      }
      if (cur) ar.push(cur);
      ar.forEach(l => { enGenis = Math.max(enGenis, genislik(ctx, l, sz)); });
      ctx.font = MEAL_YAZI(mz);
      const tr = b.tr ? sar(ctx, b.tr, bw * .96) : [];
      const yuk = ar.length * sz * LH + (tr.length ? sz * MEAL_ARA + tr.length * mz * MEAL_LH : 0);
      h += yuk;
      return { ar, tr, yuk };
    });
    h += (ogeler.length - 1) * sz * ARA;
    if (ek.altyazi) h += sz * ARA + mz * MEAL_LH;
    return { ogeler, h, mz, ok: h <= bh && enGenis <= bw };
  };
  // satır kırılmaları değiştikçe yükseklik sıçradığı için ikiye bölerek değil, büyükten küçüğe taranır
  let en = 6;
  for (let z = Math.min(bh * .3, bw * .2); z > 6; z *= .97) if (dizi(z).ok) { en = z; break; }
  const sz = en * olcek, d = dizi(sz);  let y = kutu.y0 + Math.max(0, (bh - d.h) / 2), sayac = 0;
  for (const o of d.ogeler) {
    o.ar.forEach((l, i) => {
      ctx.font = `${sz}px ${font}`;
      // son satır doğal genişliğinde kalır, diğerleri iki yana yaslanır
      const hedef = i < o.ar.length - 1 ? bw * Math.min(1, olcek) : genislik(ctx, l, sz);
      sayac = satirCiz(ctx, S, A, l, cx, y + sz * LH / 2, hedef, sz, sayac, liste);
      y += sz * LH;
    });
    if (o.tr.length) { y += sz * MEAL_ARA; mealSatirlari(ctx, A, o.tr, cx, y, d.mz, MEAL_LH); y += o.tr.length * d.mz * MEAL_LH; }
    y += sz * ARA;
  }
  if (ek.altyazi) mealSatirlari(ctx, A, [ek.altyazi], cx, y, d.mz * .9, MEAL_LH);
  ctx.shadowColor = "transparent";
}

/* Altta toplu meal (ya da hadisin Türkçesi): Arapça üstte akar, meal soluk bir blok olarak altta */
function altMealCiz(ctx, S, A, kutu, ek, LH, liste) {
  const bw = kutu.x1 - kutu.x0, bh = kutu.y1 - kutu.y0, cx = (kutu.x0 + kutu.x1) / 2, m = A.m;
  const paragraflar = ek.altMeal.concat(ek.altyazi ? [ek.altyazi] : []);
  // meal yazısı okunaklı kalsın; kutunun en çok %42'sini alır, sığmazsa küçülür
  let mz = Math.min(m * .028, bw * .045), satirlar = [];
  for (let i = 0; i < 30; i++) {
    ctx.font = MEAL_YAZI(mz);
    satirlar = paragraflar.map(p => sar(ctx, p, bw * .94));
    if (satirlar.flat().length * mz * MEAL_LH <= bh * .42 || mz <= m * .011) break;
    mz *= .93;
  }
  const mh = satirlar.flat().length * mz * MEAL_LH, ara = mz * 2.2;
  const ust = { ...kutu, y1: kutu.y1 - mh - ara };
  const f = blokDuzeni(ctx, S, ek.arap, ust, LH);
  const ah = f.lines.length * f.sz * LH, top = kutu.y0 + Math.max(0, (bh - ah - ara - mh) / 2);
  blokCiz(ctx, S, A, f, ust, top, LH, 0, liste);
  mealAyraci(ctx, A, cx, top + ah + ara / 2, Math.min(bw * .3, m * .16));
  let y = top + ah + ara;
  satirlar.forEach((s, i) => {
    // son paragraf (sûre adı, hadisin kaynağı) biraz daha küçük
    const z = ek.altyazi && i === satirlar.length - 1 ? mz * .9 : mz;
    mealSatirlari(ctx, A, s, cx, y, z, MEAL_LH); y += s.length * z * MEAL_LH;
  });
}

/* ---- Şiir düzeni: beyitler yan yana iki mısra, kıtalar arasında boşluk, uzun şiirde sütunlar ---- */
const KITA_ARASI = .7;   // satır yüksekliği cinsinden
function siirCiz(ctx, S, A, kutu, kitalar, LH, liste) {
  const bw = kutu.x1 - kutu.x0, bh = kutu.y1 - kutu.y0, olcek = S.size / 100;
  ctx.font = `100px ${yaziTipi(S)}`;
  // öğeler: satır (çift: beyit yan yana; tek: her mısra ayrı satır) ya da kıta arası boşluk
  const ogeYap = cift => {
    const o = [];
    kitalar.forEach((k, ki) => {
      if (ki) o.push({ bosluk: true });
      if (cift) for (let i = 0; i < k.length; i += 2) o.push({ a: k[i], b: k[i + 1] });
      else for (const m of k) o.push({ a: m, tek: true });
    });
    return o;
  };
  const boy = o => o.bosluk ? KITA_ARASI : 1;
  const enGenis = Math.max(...kitalar.flat().map(x => ctx.measureText(x).width));
  let ogeler, toplam;

  // ogeleri k sütuna böl: her kesimi hedef yüksekliğe en yakın sınırdan yap (kıta arası tercih edilir)
  const bol = k => {
    const sutunlar = []; let bas = 0;
    for (let j = 1; j < k; j++) {
      const hedefY = toplam * j / k; let enIyi = bas + 1, fark = Infinity, y = 0;
      for (let i = 0; i < ogeler.length; i++) {
        y += boy(ogeler[i]);
        if (i + 1 <= bas || i + 1 >= ogeler.length) continue;
        const f = Math.abs(y - hedefY) - (ogeler[i + 1] && ogeler[i + 1].bosluk ? 1.6 : 0);
        if (f < fark) { fark = f; enIyi = i + 1; }
      }
      sutunlar.push(ogeler.slice(bas, enIyi)); bas = enIyi;
    }
    sutunlar.push(ogeler.slice(bas));
    // sütun başı ve sonundaki boşlukları at
    return sutunlar.map(s => { while (s.length && s[0].bosluk) s.shift(); while (s.length && s[s.length - 1].bosluk) s.pop(); return s; }).filter(s => s.length);
  };
  // adaylar: beyit yan yana ya da mısralar alt alta, 1–3 sütun; en büyük yazıyı veren seçilir
  // tek satırı açıkta kalan kıta varsa yan yana düzen biraz geri planda kalır (son mısra ortada tek kalmasın)
  const tekKalan = kitalar.some(k => k.length % 2);
  let en = null;
  for (const cift of [true, false]) {
    ogeler = ogeYap(cift); toplam = ogeler.reduce((t, o) => t + boy(o), 0);
    for (let k = 1; k <= 3; k++) {
      const sut = bol(k), ara = bw * .06, cw = (bw - ara * (sut.length - 1)) / sut.length, mw = cift ? cw * .47 : cw;
      const yuk = Math.max(...sut.map(s => s.reduce((t, o) => t + boy(o), 0)));
      const sz = Math.min(100 * mw / enGenis, bh / (yuk * LH));
      const puan = sz * (cift && tekKalan ? .85 : 1);
      if (!en || puan > en.puan * 1.04) en = { sz, puan, sut, ara, cw, mw, yuk };
    }
  }
  const sz = en.sz * olcek;
  // genişlik sınırladıysa dikeyde kalan boşluğu satır aralığına dağıt (en çok 1,6 kat)
  const sh = Math.max(sz * LH, Math.min(bh * olcek / en.yuk, sz * LH * 1.6)), top = kutu.y0 + (bh - en.yuk * sh) / 2;
  let sayac = 0;
  en.sut.forEach((s, c) => {
    // sağdan sola: ilk sütun sağda; her beyitte ilk mısra sağda, ikincisi solda
    const sag = kutu.x1 - c * (en.cw + en.ara), sol = sag - en.cw, mw = en.mw * olcek;
    if (S.cetvel && c) { ctx.save(); ctx.strokeStyle = A.gold; ctx.lineWidth = Math.max(1, sz * .03); ctx.beginPath(); ctx.moveTo(sag + en.ara / 2, top); ctx.lineTo(sag + en.ara / 2, top + en.yuk * sh); ctx.stroke(); ctx.restore(); }
    const ortaSag = sag - en.cw * .235, ortaSol = sol + en.cw * .235;
    let y = top;
    for (const o of s) {
      if (o.bosluk) {
        if (S.cetvel) rosette(ctx, (sag + sol) / 2, y + KITA_ARASI * sh / 2, sz * .22, A.gold, A.zemin);
        y += KITA_ARASI * sh; continue;
      }
      const yc = y + sh / 2, alt = yc + sz * .62;
      if (o.b) {
        sayac = satirCiz(ctx, S, A, o.a, ortaSag, yc, mw, sz, sayac, liste);
        sayac = satirCiz(ctx, S, A, o.b, ortaSol, yc, mw, sz, sayac, liste);
        if (S.cetvel) { cetvel(ctx, A, ortaSag - mw / 2, ortaSag + mw / 2, alt, sz); cetvel(ctx, A, ortaSol - mw / 2, ortaSol + mw / 2, alt, sz); }
      } else {
        const ox = (sag + sol) / 2;
        sayac = satirCiz(ctx, S, A, o.a, ox, yc, mw, sz, sayac, liste);
        if (S.cetvel) cetvel(ctx, A, ox - mw / 2, ox + mw / 2, alt, sz);
      }
      y += sh;
    }
  });
  return sayac;
}

/* Metni sayfa kutularına çizer; çizilen kelimelerin sırasını döndürür (kelime ince ayarı listesi için). */
/* Yazı tipleri çizime başlamadan yüklenir: çizim yarıda beklerse araya giren yeni çizimin üstüne yazar */
export async function yaziFontlari(S, ek) {
  await document.fonts.load(`64px ${yaziTipi(S)}`, "بسم الله");
  if (ek) {
    await document.fonts.load(MEAL_YAZI(32), "ĞğİıŞş");
    await document.fonts.load(`32px "Amiri"`, "٠١٢٣٤٥٦٧٨٩");
  }
}
/* bekleme yapmaz: baştan sona bir seferde çizer */
export function drawText(ctx, S, A, kutular, ek) {
  if (ek) {
    // Kur'an ya da hadis: harekeler hep yazılır; meal düzenine göre
    const LH = 1.75 * (S.font === "Noto Nastaliq Urdu" ? 1.45 : 1), liste = [];
    ctx.direction = "rtl"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    if (ek.duzen === "ayet") ayetAyetCiz(ctx, S, A, kutular[0], ek, LH, liste);
    else if (ek.duzen === "alt") altMealCiz(ctx, S, A, kutular[0], ek, LH, liste);
    else cizBlok(ctx, S, A, ek.arap, kutular[0], LH, 0, liste);
    ctx.shadowColor = "transparent";
    ketebe(ctx, S, A);
    return liste;
  }
  const t =(S.hrk ? S.txt : S.txt.replace(HRK, "")).trim() || "…";
  // ta'lik (nesta'lik) harfleri çok yukarı ve aşağı taşar: satır aralığı daha geniş
  const LH = (S.hrk ? 1.75 : 1.5) * (S.font === "Noto Nastaliq Urdu" ? 1.45 : 1);
  // satırlar: harf içermeyen satır (boş, yalnız boşluk ya da görünmez işaret) kıta arasıdır
  const ham = t.split(/\r\n|\r|\n|\u2028|\u2029/).map(s => s.replace(/[\u200B\u200E\u200F\u202A-\u202E\u2066-\u2069\uFEFF]/g, "").trim().split(/\s+/).join(" "));
  const dolu = s => /\p{L}/u.test(s);
  const paragraflar = ham.filter(dolu);
  if (!paragraflar.length) paragraflar.push("…");
  const liste = [];
  ctx.direction = "rtl"; ctx.textAlign = "center"; ctx.textBaseline = "middle";

  // şiir: "Şiir" seçildiyse ya da otomatikte 8 ve daha fazla satır varsa beyit düzeni
  const siir = kutular.length === 1 && (S.duzen === "siir" ? paragraflar.length >= 2 : S.duzen === "oto" && paragraflar.length >= 8);
  if (siir) {
    const kitalar = [[]];
    for (const s of ham) { if (dolu(s)) kitalar[kitalar.length - 1].push(s); else if (kitalar[kitalar.length - 1].length) kitalar.push([]); }
    if (!kitalar[kitalar.length - 1].length) kitalar.pop();
    siirCiz(ctx, S, A, kutular[0], kitalar, LH, liste);
  } else if (kutular.length === 2) {
    // kıt'a: ilk satır üste, kalanı alta
    let ust, alt;
    if (paragraflar.length >= 2) { ust = [paragraflar[0]]; alt = paragraflar.slice(1); }
    else { const k = paragraflar[0].split(" "), n = Math.ceil(k.length / 3); ust = [k.slice(0, n).join(" ")]; alt = k.length > n ? [k.slice(n).join(" ")] : []; }
    const sayac = cizBlok(ctx, S, A, ust, kutular[0], LH, 0, liste);
    if (alt.length) cizBlok(ctx, S, A, alt, kutular[1], LH, sayac, liste);
  } else cizBlok(ctx, S, A, paragraflar, kutular[0], LH, 0, liste);
  ctx.shadowColor = "transparent";
  ketebe(ctx, S, A);
  return liste;
}

function ketebe(ctx, S, A) {
  if (S.sig) {
    const { x0, y1, ii, kr, hasK, m } = A;
    ctx.font = `${Math.round(m * .026)}px ${yaziTipi(S)}`; ctx.direction = "rtl"; ctx.textAlign = "left";
    ctx.fillStyle = murekkep(ctx, S.ink, A, m * .026); ctx.globalAlpha = .85;
    ctx.save(); ctx.translate(x0 + ii + (hasK ? kr * 1.05 : m * .04), y1 - ii - m * .04); ctx.fillText(S.sig, 0, 0); ctx.restore();
    ctx.globalAlpha = 1; ctx.shadowColor = "transparent";
  }
}
