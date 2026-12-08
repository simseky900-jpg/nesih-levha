/* Yazı: metni yazı alanına sığdırıp nesih olarak dizer, ketebeyi ekler */
import { goldG } from "./tezhip.js";

/* harekeler ve Kur'an işaretleri */
const HRK = /[ً-ٰٟۖ-ۭ]/g;

/* Satırları kırarak bw×bh kutusuna sığan en büyük punto boyutunu ikili aramayla bulur,
   sonra seçilen ölçeğe (%) göre satırları o boyutta yeniden dizer: küçülen yazı yan yana sığıyorsa alt satıra inmez. */
function fit(ctx, font, lines0, bw, bh, LH, scale = 1) {
  const lay = (sz, kir = true) => {
    ctx.font = `${sz}px "${font}"`;
    const out = [];
    for (const para of lines0) {
      if (!kir) { out.push(para.trim().split(/\s+/).join(" ")); continue; }
      let cur = "";
      for (const w of para.split(/\s+/).filter(Boolean)) {
        const t = cur ? cur + " " + w : w;
        if (cur && ctx.measureText(t).width > bw) { out.push(cur); cur = w; } else cur = t;
      }
      out.push(cur);
    }
    const mw = Math.max(...out.map(l => ctx.measureText(l).width));
    return { out, ok: mw <= bw && out.length * sz * LH <= bh };
  };
  const enBuyuk = kir => {
    let lo = 10, hi = bh, best = 0;
    for (let i = 0; i < 18; i++) { const m = (lo + hi) / 2; if (lay(m, kir).ok) { best = m; lo = m; } else hi = m; }
    return best;
  };
  const kirik = enBuyuk(true), butun = enBuyuk(false);
  // yazılan satırlar bölünmeden sığıyorsa ve yazı en çok %20 küçülüyorsa bölme (yalnız kalan kelime olmasın)
  const kir = !(butun && butun >= kirik * .8);
  const sz = ((kir ? kirik : butun) || 10) * scale;
  return { sz, lines: lay(sz, kir).out };
}

/* ---- İki yana yaslama: keşide (tatvil) ile, yetmezse kelime aralarıyla ---- */
const TATVIL = "ـ";
const ISARET = /[ً-ٰٟۖ-ۭ]/;                       // harekeler
const HARF = /[ؠ-ؿف-يٮ-ۓەۺ-ۼ]/; // Arap harfleri (tatvil hariç)
const SOLA_BAGLANMAZ = new Set([..."ءآأؤإاٱةدذرزوژۀ"]);                     // kendinden sonrakine bitişmeyenler
const ELIF = new Set([..."اأإآٱ"]);
const KESIDE_SINIRI = 6;                                                     // bir aralığa en çok bu kadar tatvil

/* Satırda keşide konabilecek yerler. Her kelimenin son uygun aralığı önceliklidir (klasik keşide yeri);
   "Allah" lafzı ve lâm-elif bağı bozulmasın diye atlanır. */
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
        let arada = true;  // iki harf arasında yalnız hareke olmalı (ZWNJ vb. bağı keser)
        for (let j = harfler[k] + 1; j < harfler[k + 1]; j++) if (!ISARET.test(kelime[j])) arada = false;
        if (arada && !SOLA_BAGLANMAZ.has(a) && b !== "ء" && !(a === "ل" && ELIF.has(b)))
          kelimeYerleri.push(bas + harfler[k + 1]);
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

/* Satırı hedef genişliğe yaslar ve çizer (cx: orta, hedef: satır bloğunun genişliği). */
function yasliCiz(ctx, satir, cx, y, hedef) {
  const w = ctx.measureText(satir).width;
  // zaten dolu ya da çok kısa (ör. son satır) ise ortala
  if (hedef - w < 1 || w < hedef * .45) { ctx.fillText(satir, cx, y); return; }
  let s = satir;
  const yerler = kesideYerleri(satir);
  if (yerler.length) {
    const tw = ctx.measureText(TATVIL).width || 1;
    let n = Math.floor((hedef - w) / tw);
    const sayilar = new Map(), sira = [];
    const birinciler = yerler.filter(yer => yer.oncelik === 0);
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
    s = tatvilEkle(satir, sayilar);
    // ölçüm taşarsa son eklenenleri geri al
    while (sira.length && ctx.measureText(s).width > hedef) { const p = sira.pop(); sayilar.set(p, sayilar.get(p) - 1); s = tatvilEkle(satir, sayilar); }
  }
  const kelimeler = s.split(" "), kalan = hedef - ctx.measureText(s).width;
  if (kelimeler.length > 1 && kalan > 1) {
    // kalan boşluğu kelime aralarına dağıt: sağ kenardan sola doğru kelime kelime çiz
    const ara = ctx.measureText(" ").width + kalan / (kelimeler.length - 1);
    let x = cx + hedef / 2;
    ctx.textAlign = "right";
    for (const k of kelimeler) { ctx.fillText(k, x, y); x -= ctx.measureText(k).width + ara; }
    ctx.textAlign = "center";
  } else ctx.fillText(s, cx, y);
}

export async function drawText(ctx, S, { x0, y0, x1, y1, ii, kr, hasK, m }) {
  await document.fonts.load(`64px "${S.font}"`, "بسم الله");
  const t = (S.hrk ? S.txt : S.txt.replace(HRK, "")).trim() || "…";
  // köşebentler yalnız köşede: yanlardan az, üst-alttan köşebent kadar boşluk bırak
  const padX = m * .045 + (hasK ? kr * .12 : 0), padY = (hasK ? kr * .8 : 0) + m * .05;
  const bw = x1 - x0 - 2 * padX, bh = y1 - y0 - 2 * padY - (S.sig ? m * .05 : 0), LH = S.hrk ? 1.75 : 1.5;

  const f = fit(ctx, S.font, t.split(/\n+/), bw, bh, LH, S.size / 100);

  ctx.font = `${f.sz}px "${S.font}"`; ctx.direction = "rtl"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillStyle = S.ink === "gold" ? goldG(ctx, 0, y0, 0, y1) : S.ink;
  const tot = f.lines.length * f.sz * LH, top = y0 + padY + (bh - tot) / 2 + f.sz * LH / 2;
  if (S.ink === "gold") { ctx.shadowColor = "rgba(60,40,0,.35)"; ctx.shadowBlur = m * .003; ctx.shadowOffsetY = m * .001; }
  const cx = (x0 + x1) / 2;
  // yaslama hedefi: çerçevenin iki iç kenarı arası (yazı boyutu küçültüldükçe orantılı daralır)
  const hedef = Math.max(bw * S.size / 100, ...f.lines.map(l => ctx.measureText(l).width));
  f.lines.forEach((l, i) => {
    const y = top + i * f.sz * LH;
    if (S.yasla) yasliCiz(ctx, l, cx, y, hedef); else ctx.fillText(l, cx, y);
  });
  ctx.shadowColor = "transparent";

  // ketebe
  if (S.sig) {
    ctx.font = `${Math.round(m * .026)}px "${S.font}"`; ctx.direction = "rtl"; ctx.textAlign = "left";
    ctx.fillStyle = S.ink === "gold" ? "#6b5216" : S.ink; ctx.globalAlpha = .85;
    ctx.fillText(S.sig, x0 + ii + (hasK ? kr * 1.05 : m * .04), y1 - ii - m * .04);
    ctx.globalAlpha = 1;
  }
}
