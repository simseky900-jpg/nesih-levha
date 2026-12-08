/* Tezhip: altın/gümüş cetvel, bordür, köşebent ve aharlı kâğıt */
import { rng, TEZHIPLER, KAGITLAR } from "./state.js";

const MADEN = {
  altin: [[0, "#8a6a1f"], [.25, "#e6c766"], [.5, "#b0872c"], [.75, "#f3dc8a"], [1, "#94701f"]],
  sim:   [[0, "#7d8389"], [.25, "#e8ebee"], [.5, "#a5abb2"], [.75, "#f6f7f8"], [1, "#868c93"]]
};

/* Parlak maden degradesi (altın ya da gümüş) */
export function goldG(ctx, x0, y0, x1, y1, maden = "altin") {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  (MADEN[maden] || MADEN.altin).forEach(([o, c]) => g.addColorStop(o, c));
  return g;
}

function palmette(ctx, s, up, zemin) {
  ctx.beginPath(); const k = up ? -1 : 1;
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(-s * .55, k * s * .1, -s * .5, k * s * .75, 0, k * s);
  ctx.bezierCurveTo(s * .5, k * s * .75, s * .55, k * s * .1, 0, 0);
  ctx.fill();
  ctx.beginPath(); ctx.arc(0, k * s * .42, s * .13, 0, 7);
  ctx.save(); ctx.fillStyle = zemin; ctx.fill(); ctx.restore();
}

export function rosette(ctx, x, y, r, gold, zemin) {
  ctx.save(); ctx.translate(x, y); ctx.fillStyle = gold;
  for (let i = 0; i < 8; i++) { ctx.rotate(Math.PI / 4); ctx.beginPath(); ctx.ellipse(0, -r * .55, r * .22, r * .45, 0, 0, 7); ctx.fill(); }
  ctx.beginPath(); ctx.arc(0, 0, r * .28, 0, 7); ctx.fillStyle = zemin; ctx.fill();
  ctx.beginPath(); ctx.arc(0, 0, r * .14, 0, 7); ctx.fillStyle = gold; ctx.fill();
  ctx.restore();
}

/* Küçük renkli çiçek (hatâyî gonca): beş yaprak, altın göbek */
function cicek(ctx, x, y, r, renk, gold, n = 5) {
  ctx.save(); ctx.translate(x, y); ctx.fillStyle = renk;
  for (let i = 0; i < n; i++) { ctx.rotate(Math.PI * 2 / n); ctx.beginPath(); ctx.ellipse(0, -r * .5, r * .3, r * .5, 0, 0, 7); ctx.fill(); }
  ctx.beginPath(); ctx.arc(0, 0, r * .28, 0, 7); ctx.fillStyle = gold; ctx.fill();
  ctx.restore();
}

function border(ctx, x0, y0, x1, y1, B, gold, zemin, renkler = []) {
  ctx.fillStyle = zemin; ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
  const cx0 = x0 + B / 2, cy0 = y0 + B / 2, cx1 = x1 - B / 2, cy1 = y1 - B / 2;
  const sides = [[cx0, cy0, 0, cx1 - cx0], [cx1, cy0, Math.PI / 2, cy1 - cy0], [cx1, cy1, Math.PI, cx1 - cx0], [cx0, cy1, -Math.PI / 2, cy1 - cy0]];
  for (const [sx, sy, a, L] of sides) {
    ctx.save(); ctx.translate(sx, sy); ctx.rotate(a);
    const usable = L - B * 1.6, n = Math.max(2, Math.round(usable / (B * 1.25))), sp = usable / n, amp = B * .2;
    // rumi kıvrım (sinüs dal)
    ctx.strokeStyle = gold; ctx.lineWidth = Math.max(1.5, B * .05); ctx.beginPath();
    for (let t = 0; t <= usable; t += 2) { const y = amp * Math.sin(Math.PI * t / sp); t ? ctx.lineTo(B * .8 + t, y) : ctx.moveTo(B * .8 + t, y); }
    ctx.stroke();
    // palmetler
    ctx.fillStyle = gold;
    for (let i = 0; i < n; i++) { ctx.save(); ctx.translate(B * .8 + sp * (i + .5), i % 2 ? amp * .2 : -amp * .2); palmette(ctx, B * .36, i % 2 === 0, zemin); ctx.restore(); }
    // dal kıvrımlarının arasında renkli goncalar
    if (renkler.length) for (let i = 1; i < n; i++) cicek(ctx, B * .8 + sp * i, 0, B * .17, renkler[i % renkler.length], gold);
    ctx.restore();
  }
  for (const [x, y] of [[cx0, cy0], [cx1, cy0], [cx1, cy1], [cx0, cy1]]) rosette(ctx, x, y, B * .5, gold, zemin);
}

function kosebent(ctx, x, y, rot, r, gold, zemin) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, r, 0, Math.PI / 2); ctx.closePath(); ctx.fillStyle = gold; ctx.fill();
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, r * .84, 0, Math.PI / 2); ctx.closePath(); ctx.fillStyle = zemin; ctx.fill();
  ctx.fillStyle = gold;
  for (let i = 0; i < 5; i++) { const a = (i + .5) * Math.PI / 10; ctx.save(); ctx.rotate(a); ctx.beginPath(); ctx.ellipse(r * .5, 0, r * .24, r * .075, 0, 0, 7); ctx.fill(); ctx.restore(); }
  ctx.beginPath(); ctx.arc(0, 0, r * .2, 0, Math.PI / 2); ctx.lineTo(0, 0); ctx.fill();
  for (let i = 0; i < 7; i++) { const a = (i + .5) * Math.PI / 14; ctx.beginPath(); ctx.arc(Math.cos(a) * r * 1.06, Math.sin(a) * r * 1.06, r * .045, 0, 7); ctx.fill(); }
  ctx.restore();
}

/* Tepelik (dışa taşan sivri kemer); yerel koordinatta taban y=0, dışarısı -y */
/* Tığ ve tepelik deseni: klasik (sivri kemer, yapraklı tığ), gonca (soğan kubbe, lâle uçlu),
   inci (basamaklı kemer, inci dizisi), yelpaze (üç dilimli rûmî taç, üçlü ışın) */
let TIG_TUR = "klasik";
function tepelik(ctx, w, h, m, gold, zemin, renkler) {
  const yol = (k) => {
    const W2 = w / 2 * k, Hh = h * k;
    ctx.beginPath(); ctx.moveTo(-W2, 0);
    if (TIG_TUR === "gonca") {
      // soğan kubbe: önce dışa şişer, sonra sivrilir
      ctx.bezierCurveTo(-W2 * 1.25, -Hh * .45, -W2 * .2, -Hh * .6, 0, -Hh);
      ctx.bezierCurveTo(W2 * .2, -Hh * .6, W2 * 1.25, -Hh * .45, W2, 0);
    } else if (TIG_TUR === "inci") {
      // basamaklı kemer
      const n = 3;
      for (let i = 0; i < n; i++) { const x = -W2 + W2 * i / n, y = -Hh * (i + 1) / (n + 1); ctx.lineTo(x, y); ctx.lineTo(x + W2 / n, y); }
      ctx.lineTo(0, -Hh);
      for (let i = n - 1; i >= 0; i--) { const x = W2 - W2 * i / n, y = -Hh * (i + 1) / (n + 1); ctx.lineTo(x - W2 / n, y); ctx.lineTo(x, y); }
      ctx.lineTo(W2, 0);
    } else if (TIG_TUR === "yelpaze") {
      // üç dilimli taç
      ctx.bezierCurveTo(-W2 * 1.1, -Hh * .5, -W2 * .55, -Hh * .75, -W2 * .3, -Hh * .5);
      ctx.bezierCurveTo(-W2 * .35, -Hh * .9, -W2 * .05, -Hh * .9, 0, -Hh);
      ctx.bezierCurveTo(W2 * .05, -Hh * .9, W2 * .35, -Hh * .9, W2 * .3, -Hh * .5);
      ctx.bezierCurveTo(W2 * .55, -Hh * .75, W2 * 1.1, -Hh * .5, W2, 0);
    } else {
      ctx.bezierCurveTo(-W2, -Hh * .5, -w * .12 * k, -Hh * .55, 0, -Hh);
      ctx.bezierCurveTo(w * .12 * k, -Hh * .55, W2, -Hh * .5, W2, 0);
    }
  };
  yol(1); ctx.fillStyle = zemin; ctx.fill(); ctx.strokeStyle = gold; ctx.lineWidth = m * .004; ctx.stroke();
  yol(.82); ctx.lineWidth = m * .0018; ctx.stroke();
  // içte rûmî dal ve çiçek
  ctx.lineWidth = m * .0025; ctx.beginPath();
  ctx.moveTo(-w * .3, -h * .08); ctx.bezierCurveTo(-w * .2, -h * .45, w * .2, -h * .05, 0, -h * .4);
  ctx.moveTo(w * .3, -h * .08); ctx.bezierCurveTo(w * .2, -h * .45, -w * .2, -h * .05, 0, -h * .4); ctx.stroke();
  ctx.fillStyle = gold;
  for (const s of [-1, 1]) { ctx.save(); ctx.translate(s * w * .22, -h * .2); ctx.rotate(s * .6); palmette(ctx, h * .16, true, zemin); ctx.restore(); }
  cicek(ctx, 0, -h * .42, h * .17, renkler[0] || "#b3262c", gold, 6);
  if (renkler[1]) cicek(ctx, 0, -h * .42, h * .07, renkler[1], gold, 6);
  // tepede uzun tığ
  tig(ctx, 0, -h, m * .07, gold, renkler);
}
/* Tığ: dışa uzanan ince altın ışın; üzerinde iki yaprak, ucunda renkli nokta. Yön: -y */
function tig(ctx, x, y, L, gold, renkler, i = 0) {
  ctx.save(); ctx.translate(x, y);
  const uc = renkler.length ? renkler[Math.abs(i) % renkler.length] : gold;
  if (TIG_TUR === "inci") {
    // küçülerek uzanan altın inciler, ucunda renkli inci
    const n = 5;
    for (let j = 0; j < n; j++) { ctx.beginPath(); ctx.arc(0, -L * (j + .5) / n, L * .055 * (1 - j / (n + 1)), 0, 7); ctx.fillStyle = gold; ctx.fill(); }
    ctx.beginPath(); ctx.arc(0, -L * 1.05, L * .04, 0, 7); ctx.fillStyle = uc; ctx.fill();
    ctx.restore(); return;
  }
  if (TIG_TUR === "yelpaze") {
    // üçlü ışın
    ctx.strokeStyle = gold; ctx.lineWidth = Math.max(1, L * .03);
    for (const a of [-.22, 0, .22]) {
      const l = a ? L * .75 : L;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.sin(a) * l, -Math.cos(a) * l); ctx.stroke();
      ctx.beginPath(); ctx.arc(Math.sin(a) * l, -Math.cos(a) * l, L * .035, 0, 7); ctx.fillStyle = a ? gold : uc; ctx.fill();
    }
    ctx.restore(); return;
  }
  if (TIG_TUR === "gonca") {
    // ince sap, iki yanda renkli goncalar, ucunda lâle
    ctx.strokeStyle = gold; ctx.lineWidth = Math.max(1, L * .03);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(L * .08, -L * .5, 0, -L * .9); ctx.stroke();
    for (const [t, s] of [[.4, 1], [.62, -1]]) { ctx.beginPath(); ctx.ellipse(s * L * .08, -L * t, L * .04, L * .07, s * .7, 0, 7); ctx.fillStyle = uc; ctx.fill(); }
    ctx.fillStyle = gold; ctx.beginPath();
    ctx.moveTo(0, -L * .88); ctx.bezierCurveTo(-L * .1, -L * .95, -L * .07, -L * 1.1, -L * .04, -L * 1.12);
    ctx.lineTo(0, -L * 1.02); ctx.lineTo(L * .04, -L * 1.12); ctx.bezierCurveTo(L * .07, -L * 1.1, L * .1, -L * .95, 0, -L * .88); ctx.fill();
    ctx.restore(); return;
  }
  ctx.strokeStyle = gold; ctx.lineWidth = Math.max(1, L * .035);
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -L); ctx.stroke();
  ctx.fillStyle = gold;
  for (const [t, s] of [[.35, 1], [.6, -1]]) { ctx.beginPath(); ctx.ellipse(s * L * .06, -L * t, L * .035, L * .09, s * .5, 0, 7); ctx.fill(); }
  ctx.beginPath(); ctx.ellipse(0, -L, L * .05, L * .1, 0, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(0, -L * 1.13, L * .035, 0, 7); ctx.fillStyle = renkler.length ? renkler[i % renkler.length] : gold; ctx.fill();
  ctx.restore();
}

/* Klasik murakka çerçevesi: düz zemin (paspartu), tığlar, tepelikler, dilimli kenar ve renkli bordür */
/* Ebru istenmezse levhanın dışı düz paspartu (koyu kâğıtta koyu) */
function matCiz(ctx, W, H, koyu) {
  const mat = ctx.createLinearGradient(0, 0, W, H);
  mat.addColorStop(0, koyu ? "#2a2830" : "#f1e4c0"); mat.addColorStop(1, koyu ? "#18171c" : "#e3cf9c");
  ctx.fillStyle = mat; ctx.fillRect(0, 0, W, H);
}

function tigliCerceve(ctx, W, H, x0, y0, x1, y1, B, m, gold, zemin, renkler, ebru) {
  if (!ebru) matCiz(ctx, W, H, false);
  const yanlar = [[(x0 + x1) / 2, y0, 0, x1 - x0], [x1, (y0 + y1) / 2, Math.PI / 2, y1 - y0],
                  [(x0 + x1) / 2, y1, Math.PI, x1 - x0], [x0, (y0 + y1) / 2, -Math.PI / 2, y1 - y0]];
  const tw = L => Math.min(L * .26, m * .34), th = m * .085, r = B * .24;
  // tığlar
  for (const [cx, cy, a, L] of yanlar) {
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(a);
    const adim = m * .03, n = Math.floor((L / 2) / adim);
    for (let k = -n; k <= n; k++) {
      const x = k * adim; if (Math.abs(x) < tw(L) / 2 + adim * .3 || Math.abs(x) > L / 2 - adim * .5) continue;
      tig(ctx, x, -r * 1.1, k % 3 === 0 ? m * .06 : m * .036, gold, renkler, k + 9);
    }
    ctx.restore();
  }
  // köşelerde tığ yelpazesi
  for (const [x, y, a] of [[x0, y0, -3 * Math.PI / 4], [x1, y0, -Math.PI / 4], [x1, y1, Math.PI / 4], [x0, y1, 3 * Math.PI / 4]])
    for (let i = -2; i <= 2; i++) {
      ctx.save(); ctx.translate(x, y); ctx.rotate(a + Math.PI / 2 + i * .26);
      tig(ctx, 0, -r, i ? m * .045 : m * .075, gold, renkler, i + 2); ctx.restore();
    }
  // tepelikler
  for (const [cx, cy, a, L] of yanlar) { ctx.save(); ctx.translate(cx, cy); ctx.rotate(a); tepelik(ctx, tw(L), th, m, gold, zemin, renkler); ctx.restore(); }
  // dilimli dış kenar
  for (const [cx, cy, a, L] of yanlar) {
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(a);
    const n = Math.round(L / (r * 2.3)), sp = L / n;
    for (let i = 0; i < n; i++) {
      const x = -L / 2 + sp * (i + .5); if (Math.abs(x) < tw(L) / 2) continue;
      ctx.beginPath(); ctx.arc(x, 0, r, Math.PI, 0); ctx.fillStyle = zemin; ctx.fill();
      ctx.strokeStyle = gold; ctx.lineWidth = m * .0025; ctx.stroke();
      ctx.beginPath(); ctx.arc(x, -r * .35, r * .22, 0, 7); ctx.fillStyle = gold; ctx.fill();
    }
    ctx.restore();
  }
}

/* Ebru üzerine cetvel, bordür, kâğıt ve köşebentleri çizer; yazı alanını ve renkleri döndürür. */
export function drawFrame(ctx, W, H, S) {
  const tz = TEZHIPLER[S.tz] || TEZHIPLER["Lâcivert-altın"], kagit = KAGITLAR[S.kagit] || KAGITLAR["Aharlı krem"];
  const m = Math.min(W, H), gold = goldG(ctx, 0, 0, W, H, tz.maden), zemin = tz.zemin, renkler = tz.renkler || [];
  // parçalar: ebru, altın cetvel, bordür, köşebent, tığ — her biri ayrı açılıp kapanır
  const tigli = !!S.tig, ebru = S.ebru !== false, altin = S.altin !== false;
  const hasB = !!S.bordur, hasK = !!S.kose, B = m * (tigli ? .065 : .05), gap = m * .012;
  const M = Math.round(m * (tigli ? .15 : ebru ? .085 : hasB || altin ? .05 : 0));
  let x0 = M, y0 = M, x1 = W - M, y1 = H - M;

  TIG_TUR = S.tigTur || "klasik";
  if (tigli) tigliCerceve(ctx, W, H, x0 - gap * .7, y0 - gap * .7, x1 + gap * .7, y1 + gap * .7, B, m, gold, zemin, renkler, ebru);
  else if (!ebru) matCiz(ctx, W, H, S.kagit === "Somaki (koyu)");
  if (M) {
    // gölge ve dış cetvel
    ctx.fillStyle = "rgba(0,0,0,.25)"; ctx.fillRect(x0 + m * .006, y0 + m * .008, x1 - x0, y1 - y0);
    if (altin || hasB) {
      ctx.fillStyle = gold; ctx.fillRect(x0 - gap * .7, y0 - gap * .7, x1 - x0 + gap * 1.4, y1 - y0 + gap * 1.4);
      ctx.strokeStyle = "#1a1308"; ctx.lineWidth = Math.max(1, m * .0015); ctx.strokeRect(x0 - gap * .7, y0 - gap * .7, x1 - x0 + gap * 1.4, y1 - y0 + gap * 1.4);
    }
  }

  if (hasB) {
    border(ctx, x0, y0, x1, y1, B, gold, zemin, renkler);
    x0 += B; y0 += B; x1 -= B; y1 -= B;
    ctx.fillStyle = gold; ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
    x0 += gap * .5; y0 += gap * .5; x1 -= gap * .5; y1 -= gap * .5;
  }

  // kâğıt
  const pg = ctx.createRadialGradient(W / 2, H / 2, m * .1, W / 2, H / 2, Math.max(W, H) * .7);
  pg.addColorStop(0, kagit[0]); pg.addColorStop(1, kagit[1]);
  ctx.fillStyle = pg; ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
  const koyu = S.kagit === "Somaki (koyu)";
  const R = rng(3); ctx.fillStyle = koyu ? "rgba(255,240,210,.04)" : "rgba(120,90,40,.05)";
  for (let i = 0; i < 2500; i++) ctx.fillRect(x0 + R() * (x1 - x0), y0 + R() * (y1 - y0), 1.5, 1.5);

  // iç cetvel
  const ii = m * .018;
  if (altin) {
  ctx.strokeStyle = gold; ctx.lineWidth = m * .004; ctx.strokeRect(x0 + ii, y0 + ii, x1 - x0 - 2 * ii, y1 - y0 - 2 * ii);
  ctx.strokeStyle = "#1a1308"; ctx.lineWidth = Math.max(1, m * .001);
  ctx.strokeRect(x0 + ii - m * .003, y0 + ii - m * .003, x1 - x0 - 2 * ii + m * .006, y1 - y0 - 2 * ii + m * .006);
  }

  const kr = m * .13;
  return {
    x0, y0, x1, y1, ii, kr, hasK, m, gold, zemin, maden: tz.maden, kagit, koyu,
    // köşebentler işlemeden sonra çizilsin diye ayrı
    kosebentler() {
      if (!hasK) return;
      const a = x0 + ii, b = y0 + ii, c = x1 - ii, d = y1 - ii;
      kosebent(ctx, a, b, 0, kr, gold, zemin); kosebent(ctx, c, b, Math.PI / 2, kr, gold, zemin);
      kosebent(ctx, c, d, Math.PI, kr, gold, zemin); kosebent(ctx, a, d, -Math.PI / 2, kr, gold, zemin);
    }
  };
}
