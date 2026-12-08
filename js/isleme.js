/* Zemin işlemeleri (kâğıda silik, kâğıtla aynı tonda süs) ve sayfa tipleri (düz, şemseli, kıt'a) */
import { rosette, goldG } from "./tezhip.js";
import { rng } from "./state.js";

/* Kıvrım (sarmal dal ucu) */
function kivrim(ctx, x, y, r, yon, aci = 0) {
  ctx.beginPath();
  for (let t = 0; t <= Math.PI * 2.3; t += .12) {
    const rr = r * (1 - t / (Math.PI * 2.8)), a = aci + yon * t;
    const px = x + rr * Math.cos(a), py = y + rr * Math.sin(a);
    t ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
  }
  ctx.stroke();
}
/* Hatâyî çiçeği: halka hâlinde yapraklar */
function hatayi(ctx, x, y, r, n = 6) {
  ctx.save(); ctx.translate(x, y);
  for (let i = 0; i < n; i++) { ctx.rotate(Math.PI * 2 / n); ctx.beginPath(); ctx.ellipse(0, -r * .55, r * .25, r * .5, 0, 0, 7); ctx.fill(); }
  ctx.restore();
}
function yaprak(ctx, x, y, r, aci) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(aci); ctx.beginPath(); ctx.ellipse(0, 0, r, r * .32, 0, 0, 7); ctx.fill(); ctx.restore();
}
/* Dilimli şemse kenarı */
function semseYolu(ctx, cx, cy, rx, ry, dilim, derinlik) {
  ctx.beginPath();
  for (let i = 0; i <= 720; i++) {
    const t = i / 720 * Math.PI * 2, k = 1 + derinlik * Math.abs(Math.sin(t * dilim / 2));
    const x = cx + rx * k * Math.cos(t) / (1 + derinlik), y = cy + ry * k * Math.sin(t) / (1 + derinlik);
    i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
  }
  ctx.closePath();
}

/* Kâğıda, kâğıt rengine yakın silik süs işler (yazının arkasında kalır). */
export function zeminIslemesi(ctx, A, S) {
  if (!S.isleme || S.isleme === "yok") return;
  const { x0, y0, x1, y1, ii, m, koyu, maden } = A;
  const ix0 = x0 + ii, iy0 = y0 + ii, ix1 = x1 - ii, iy1 = y1 - ii, W = ix1 - ix0, H = iy1 - iy0;
  ctx.save();
  ctx.beginPath(); ctx.rect(ix0, iy0, W, H); ctx.clip();
  const renk = maden === "sim"
    ? (koyu ? "rgba(225,230,235,.10)" : "rgba(95,105,115,.10)")
    : (koyu ? "rgba(235,205,130,.10)" : "rgba(150,108,30,.12)");
  ctx.strokeStyle = renk; ctx.fillStyle = renk; ctx.lineWidth = m * .003; ctx.lineCap = "round";
  const R = rng(11);

  if (S.isleme === "halkari") {
    // halkâri: dalgalı dallar, sarmal kıvrımlar, hatâyî çiçekleri ve yapraklar
    const s = m * .15, P = m * .3, A0 = s * .28;
    for (let r = 0, y = iy0 + s * .5; y < iy1 + s; r++, y += s) {
      const kay = r % 2 ? P / 2 : 0;
      ctx.beginPath();
      for (let x = ix0 - P; x <= ix1 + P; x += 3) { const yy = y + A0 * Math.sin(2 * Math.PI * (x + kay) / P); x === ix0 - P ? ctx.moveTo(x, yy) : ctx.lineTo(x, yy); }
      ctx.stroke();
      for (let k = -1, x = ix0 - P + (P / 4 - kay % P); x <= ix1 + P; k++, x += P / 2) {
        const ust = Math.sin(2 * Math.PI * (x + kay) / P) > 0, yy = y + (ust ? A0 : -A0);
        kivrim(ctx, x, yy + (ust ? s * .16 : -s * .16), s * .16, ust ? 1 : -1, ust ? -Math.PI / 2 : Math.PI / 2);
        if (k % 2) hatayi(ctx, x + P * .12, yy + (ust ? -s * .1 : s * .1), s * .13);
        else yaprak(ctx, x - P * .1, yy + (ust ? -s * .08 : s * .08), s * .12, ust ? -.6 : .6);
      }
    }
  } else if (S.isleme === "bulut") {
    // çin bulutu: iki çizgili kurdele, uçlarında kıvrım
    const sx = m * .26, sy = m * .2;
    for (let r = 0, y = iy0 + sy * .5; y < iy1 + sy; r++, y += sy)
      for (let x = ix0 + (r % 2 ? sx / 2 : 0); x < ix1 + sx; x += sx) {
        ctx.save(); ctx.translate(x, y); ctx.rotate((R() - .5) * .5);
        const L = sx * .34;
        for (const d of [0, m * .012]) {
          ctx.beginPath(); ctx.moveTo(-L, d);
          ctx.bezierCurveTo(-L * .5, d - L * .45, 0, d + L * .45, L * .5, d);
          ctx.bezierCurveTo(L * .75, d - L * .2, L, d - L * .1, L, d + L * .05);
          ctx.stroke();
        }
        kivrim(ctx, -L - m * .02, m * .006, m * .022, -1, 0);
        kivrim(ctx, L + m * .02, m * .006, m * .022, 1, Math.PI);
        ctx.restore();
      }
  } else if (S.isleme === "semse") {
    // ortada büyük şemse, içinde yıldız ve yapraklar; dört kenarda yarım şemseler
    const cx = (ix0 + ix1) / 2, cy = (iy0 + iy1) / 2, rx = W * .36, ry = H * .3;
    semseYolu(ctx, cx, cy, rx, ry, 16, .08); ctx.stroke();
    semseYolu(ctx, cx, cy, rx * .86, ry * .86, 16, .08); ctx.stroke();
    ctx.save(); ctx.translate(cx, cy);
    for (let i = 0; i < 16; i++) { ctx.rotate(Math.PI / 8); yaprak(ctx, 0, -Math.min(rx, ry) * .55, Math.min(rx, ry) * .2, Math.PI / 2); }
    ctx.restore();
    hatayi(ctx, cx, cy, Math.min(rx, ry) * .3, 8);
    for (const [x, y] of [[cx, iy0], [cx, iy1], [ix0, cy], [ix1, cy]]) { semseYolu(ctx, x, y, W * .12, H * .08, 10, .1); ctx.stroke(); }
  } else if (S.isleme === "kufi") {
    // murabba kûfî dokusu: kare sarmal (meander) karolar, dönüşümlü çevrilmiş
    const s = m * .1, b = s / 7;
    for (let r = 0, y = iy0; y < iy1; r++, y += s) for (let c = 0, x = ix0; x < ix1; c++, x += s) {
      ctx.save(); ctx.translate(x + s / 2, y + s / 2); ctx.rotate(((r + c) % 4) * Math.PI / 2);
      // dıştan içe kare sarmal
      const yol = [[-3, -3], [3, -3], [3, 3], [-2, 3], [-2, -1], [1, -1], [1, 1], [0, 1]];
      ctx.lineWidth = b * .9; ctx.lineJoin = "miter"; ctx.lineCap = "butt"; ctx.beginPath();
      yol.forEach(([px, py], i) => i ? ctx.lineTo(px * b, py * b) : ctx.moveTo(px * b, py * b)); ctx.stroke();
      ctx.restore();
    }
  } else if (S.isleme === "yazi") {
    // yazı dokusu: küçük "هو" ve "الله" kelimeleri, eğik ve sık
    const s = m * .085, k = ["هو", "الله", "يا حي", "يا قيوم"];
    ctx.font = `${Math.round(m * .04)}px "Amiri"`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.direction = "rtl";
    for (let r = 0, y = iy0; y < iy1 + s; r++, y += s * .8) for (let c = 0, x = ix0 + (r % 2) * s / 2; x < ix1 + s; c++, x += s) {
      ctx.save(); ctx.translate(x, y); ctx.rotate((R() - .5) * 1.2); ctx.fillText(k[(r * 3 + c) % k.length], 0, 0); ctx.restore();
    }
  } else if (S.isleme === "zencerek") {
    // zencerek: iç içe geçmiş halkalar zinciri
    const s = m * .09, r = s * .36;
    for (let y = iy0; y < iy1 + s; y += s) for (let x = ix0; x < ix1 + s; x += s) {
      for (const [dx, dy] of [[0, 0], [s / 2, s / 2]]) { ctx.beginPath(); ctx.arc(x + dx, y + dy, r, 0, 7); ctx.stroke(); }
    }
  } else if (S.isleme === "cintemani") {
    // çintemani: üç benek ve altında çift dalga
    const s = m * .14, r = s * .1;
    for (let row = 0, y = iy0 + s * .3; y < iy1 + s; row++, y += s * .75) for (let x = ix0 + (row % 2) * s / 2; x < ix1 + s; x += s) {
      for (const [dx, dy] of [[-r * 1.15, 0], [r * 1.15, 0], [0, -r * 1.9]]) { ctx.beginPath(); ctx.arc(x + dx, y + dy, r, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.arc(x + dx, y + dy, r * .35, 0, 7); ctx.fill(); }
      for (const d of [r * 1.9, r * 2.6]) { ctx.beginPath(); ctx.moveTo(x - s * .3, y + d); ctx.bezierCurveTo(x - s * .15, y + d - r, x - s * .05, y + d + r, x + s * .1, y + d); ctx.quadraticCurveTo(x + s * .2, y + d - r * .6, x + s * .3, y + d); ctx.stroke(); }
    }
  } else if (S.isleme === "geometrik") {
    // sekiz kollu yıldızlar ve onları bağlayan çizgiler
    const s = m * .14, r = s * .3;
    for (let y = iy0; y < iy1 + s; y += s) for (let x = ix0; x < ix1 + s; x += s) {
      for (const a of [0, Math.PI / 4]) { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.strokeRect(-r, -r, 2 * r, 2 * r); ctx.restore(); }
      ctx.beginPath(); ctx.moveTo(x + r * 1.3, y); ctx.lineTo(x + s - r * 1.3, y); ctx.moveTo(x, y + r * 1.3); ctx.lineTo(x, y + s - r * 1.3); ctx.stroke();
      ctx.save(); ctx.translate(x + s / 2, y + s / 2); ctx.rotate(Math.PI / 4); ctx.strokeRect(-r * .55, -r * .55, r * 1.1, r * 1.1); ctx.restore();
    }
  }
  ctx.restore();
}

/* Altın varak süs: kâğıdın kenarında altın halkâri dal şeridi, köşelerde gülbezek ve serpme varak parçaları */
export function varakSusu(ctx, A, S) {
  if (!S.varak) return;
  const { x0, y0, x1, y1, ii, m, gold, kagit } = A;
  const d = ii + m * .03, a0 = x0 + d, b0 = y0 + d, a1 = x1 - d, b1 = y1 - d, gen = m * .045;
  ctx.save(); ctx.strokeStyle = gold; ctx.fillStyle = gold; ctx.lineCap = "round";
  // şeridin iki yanında ince altın cetvel
  ctx.lineWidth = m * .002;
  ctx.strokeRect(a0, b0, a1 - a0, b1 - b0); ctx.strokeRect(a0 + gen, b0 + gen, a1 - a0 - 2 * gen, b1 - b0 - 2 * gen);
  const yanlar = [[a0 + gen, b0 + gen / 2, 0, a1 - a0 - 2 * gen], [a1 - gen / 2, b0 + gen, Math.PI / 2, b1 - b0 - 2 * gen],
                  [a1 - gen, b1 - gen / 2, Math.PI, a1 - a0 - 2 * gen], [a0 + gen / 2, b1 - gen, -Math.PI / 2, b1 - b0 - 2 * gen]];
  for (const [sx, sy, rot, L] of yanlar) {
    ctx.save(); ctx.translate(sx, sy); ctx.rotate(rot);
    const n = Math.max(2, Math.round(L / (gen * 2.2))), P = L / n, amp = gen * .22;
    ctx.lineWidth = m * .0022; ctx.beginPath();
    for (let t = 0; t <= L; t += 2) { const y = amp * Math.sin(2 * Math.PI * t / P); t ? ctx.lineTo(t, y) : ctx.moveTo(t, y); }
    ctx.stroke();
    for (let i = 0; i < n * 2; i++) {
      const t = P * (i + .5) / 2, yukari = i % 2 === 0, y = amp * Math.sin(2 * Math.PI * t / P);
      yaprak(ctx, t + P * .08, y + (yukari ? -gen * .16 : gen * .16), gen * .17, yukari ? -.5 : .5);
      ctx.beginPath(); ctx.arc(t - P * .12, y + (yukari ? gen * .12 : -gen * .12), gen * .045, 0, 7); ctx.fill();
    }
    ctx.restore();
  }
  for (const [x, y] of [[a0 + gen / 2, b0 + gen / 2], [a1 - gen / 2, b0 + gen / 2], [a1 - gen / 2, b1 - gen / 2], [a0 + gen / 2, b1 - gen / 2]])
    rosette(ctx, x, y, gen * .42, gold, kagit[0]);
  // serpme varak: köşelere yakın düzensiz altın yaprakçıklar
  const R = rng(29);
  for (const [cx, cy] of [[a0, b0], [a1, b0], [a1, b1], [a0, b1]])
    for (let i = 0; i < 26; i++) {
      const ang = R() * Math.PI * 2, dist = gen * (1.2 + R() * 2.8), px = cx + Math.cos(ang) * dist, py = cy + Math.sin(ang) * dist;
      if (px < a0 + gen * 1.1 || px > a1 - gen * 1.1 || py < b0 + gen * 1.1 || py > b1 - gen * 1.1) continue;
      const s = gen * (.05 + R() * .14);
      ctx.globalAlpha = .55 + R() * .4; ctx.beginPath();
      for (let k = 0; k < 5; k++) { const aa = k / 5 * Math.PI * 2 + R() * .6, rr = s * (.6 + R() * .6); k ? ctx.lineTo(px + Math.cos(aa) * rr, py + Math.sin(aa) * rr) : ctx.moveTo(px + Math.cos(aa) * rr, py + Math.sin(aa) * rr); }
      ctx.closePath(); ctx.fill();
    }
  ctx.restore();
}

/* Sayfa tipine göre süsü çizer ve yazının gireceği kutuları döndürür.
   Her kutu: {x0,y0,x1,y1, rol: "tum" | "ust" | "alt"} */
export function sayfaDuzeni(ctx, A, S) {
  const { x0, y0, x1, y1, ii, kr, hasK, m, gold, zemin, kagit, maden } = A;
  const vk = S.varak ? m * .08 : 0;   // altın varak şeridi için pay
  const padX = Math.max(m * .045 + (hasK ? kr * .12 : 0), vk), padY = Math.max((hasK ? kr * .8 : 0) + m * .05, vk);
  const imza = S.sig ? m * .05 : 0;
  // telefon duvar kâğıdı: üstte kilit ekranı saati, altta düğmeler için boş alan
  const tel = S.ori === "telefon", ust = tel ? (y1 - y0) * .16 : 0, alt = tel ? (y1 - y0) * .07 : 0;
  const X0 = x0 + ii + padX, X1 = x1 - ii - padX, Y0 = y0 + ii + Math.max(padY, ust), Y1 = y1 - ii - Math.max(padY, alt) - imza;

  if (S.sayfa === "semse") {
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2 - imza / 2 + (ust - alt) / 2;
    const rx = (x1 - x0) / 2 - ii - m * .06, ry = Math.min((y1 - y0) / 2 - ii - (hasK ? kr * .55 : m * .06) - imza / 2 - (ust + alt) / 2, rx * (tel ? 1.7 : 1.25));
    // şemse: açık kâğıt dolgu, dilimli altın kenar, üstte ve altta tepelik
    const ic = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(rx, ry));
    ic.addColorStop(0, "#fffaf0"); ic.addColorStop(1, kagit[0]);
    semseYolu(ctx, cx, cy, rx, ry, 24, .06); ctx.fillStyle = A.koyu ? "#3a3844" : ic; ctx.fill();
    ctx.strokeStyle = gold; ctx.lineWidth = m * .006; ctx.stroke();
    semseYolu(ctx, cx, cy, rx * .955, ry * .955, 24, .06); ctx.lineWidth = m * .0018; ctx.stroke();
    for (const s of [-1, 1]) {
      ctx.save(); ctx.translate(cx, cy + s * ry * 1.0);
      ctx.fillStyle = gold; ctx.beginPath();
      const t = m * .05;
      ctx.moveTo(0, s * t * 1.3); ctx.bezierCurveTo(-t * .7, s * t * .4, -t * .5, -s * t * .3, 0, -s * t * .1);
      ctx.bezierCurveTo(t * .5, -s * t * .3, t * .7, s * t * .4, 0, s * t * 1.3); ctx.fill();
      ctx.restore();
    }
    return [{ x0: cx - rx * .8, x1: cx + rx * .8, y0: cy - ry * .6, y1: cy + ry * .6, rol: "tum" }];
  }

  if (S.sayfa === "kita") {
    // kıt'a: üstte geniş ilk satır, altta iki yanı tezhipli "koltuk"lu dar sütun
    const H = Y1 - Y0, ayir = Y0 + H * .4;
    ctx.strokeStyle = gold; ctx.lineWidth = m * .003;
    ctx.beginPath(); ctx.moveTo(x0 + ii, ayir); ctx.lineTo(x1 - ii, ayir); ctx.stroke();
    const kw = (x1 - x0 - 2 * ii) * .15, ky0 = ayir, ky1 = y1 - ii;
    for (const [kx0, kx1] of [[x0 + ii, x0 + ii + kw], [x1 - ii - kw, x1 - ii]]) {
      ctx.fillStyle = zemin; ctx.fillRect(kx0, ky0, kx1 - kx0, ky1 - ky0);
      ctx.strokeStyle = gold; ctx.lineWidth = m * .003; ctx.strokeRect(kx0 + m * .006, ky0 + m * .006, kx1 - kx0 - m * .012, ky1 - ky0 - m * .012);
      const n = Math.max(2, Math.round((ky1 - ky0) / (kw * 1.1)));
      for (let i = 0; i < n; i++) rosette(ctx, (kx0 + kx1) / 2, ky0 + (ky1 - ky0) * (i + .5) / n, kw * .3, gold, zemin);
    }
    return [
      { x0: X0, x1: X1, y0: Y0, y1: ayir - m * .02, rol: "ust" },
      { x0: x0 + ii + kw + m * .03, x1: x1 - ii - kw - m * .03, y0: ayir + m * .02, y1: Y1, rol: "alt" }
    ];
  }

  return [{ x0: X0, x1: X1, y0: Y0, y1: Y1, rol: "tum" }];
}
