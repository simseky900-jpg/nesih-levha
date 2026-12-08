/* Tezhip: altın cetvel, bordür, köşebent ve aharlı kâğıt */
import { rng } from "./state.js";

const LACIVERT = "#14275a";

export function goldG(ctx, x0, y0, x1, y1) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  [[0, "#8a6a1f"], [.25, "#e6c766"], [.5, "#b0872c"], [.75, "#f3dc8a"], [1, "#94701f"]].forEach(([o, c]) => g.addColorStop(o, c));
  return g;
}

function palmette(ctx, s, up) {
  ctx.beginPath(); const k = up ? -1 : 1;
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(-s * .55, k * s * .1, -s * .5, k * s * .75, 0, k * s);
  ctx.bezierCurveTo(s * .5, k * s * .75, s * .55, k * s * .1, 0, 0);
  ctx.fill();
  ctx.beginPath(); ctx.arc(0, k * s * .42, s * .13, 0, 7);
  ctx.save(); ctx.fillStyle = LACIVERT; ctx.fill(); ctx.restore();
}

function rosette(ctx, x, y, r, gold) {
  ctx.save(); ctx.translate(x, y); ctx.fillStyle = gold;
  for (let i = 0; i < 8; i++) { ctx.rotate(Math.PI / 4); ctx.beginPath(); ctx.ellipse(0, -r * .55, r * .22, r * .45, 0, 0, 7); ctx.fill(); }
  ctx.beginPath(); ctx.arc(0, 0, r * .28, 0, 7); ctx.fillStyle = LACIVERT; ctx.fill();
  ctx.beginPath(); ctx.arc(0, 0, r * .14, 0, 7); ctx.fillStyle = gold; ctx.fill();
  ctx.restore();
}

function border(ctx, x0, y0, x1, y1, B, gold) {
  ctx.fillStyle = LACIVERT; ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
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
    for (let i = 0; i < n; i++) { ctx.save(); ctx.translate(B * .8 + sp * (i + .5), i % 2 ? amp * .2 : -amp * .2); palmette(ctx, B * .36, i % 2 === 0); ctx.restore(); }
    ctx.restore();
  }
  for (const [x, y] of [[cx0, cy0], [cx1, cy0], [cx1, cy1], [cx0, cy1]]) rosette(ctx, x, y, B * .5, gold);
}

function kosebent(ctx, x, y, rot, r, gold) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, r, 0, Math.PI / 2); ctx.closePath(); ctx.fillStyle = gold; ctx.fill();
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, r * .84, 0, Math.PI / 2); ctx.closePath(); ctx.fillStyle = LACIVERT; ctx.fill();
  ctx.fillStyle = gold;
  for (let i = 0; i < 5; i++) { const a = (i + .5) * Math.PI / 10; ctx.save(); ctx.rotate(a); ctx.beginPath(); ctx.ellipse(r * .5, 0, r * .24, r * .075, 0, 0, 7); ctx.fill(); ctx.restore(); }
  ctx.beginPath(); ctx.arc(0, 0, r * .2, 0, Math.PI / 2); ctx.lineTo(0, 0); ctx.fill();
  for (let i = 0; i < 7; i++) { const a = (i + .5) * Math.PI / 14; ctx.beginPath(); ctx.arc(Math.cos(a) * r * 1.06, Math.sin(a) * r * 1.06, r * .045, 0, 7); ctx.fill(); }
  ctx.restore();
}

/* Ebru üzerine cetvel, bordür, kâğıt ve köşebentleri çizer; yazı alanını döndürür. */
export function drawFrame(ctx, W, H, S) {
  const m = Math.min(W, H), gold = goldG(ctx, 0, 0, W, H), M = Math.round(m * .085), gap = m * .012;
  const hasB = S.frm === "bordur" || S.frm === "tam", hasK = S.frm === "kose" || S.frm === "tam", B = m * .05;
  let x0 = M, y0 = M, x1 = W - M, y1 = H - M;

  // gölge ve dış altın cetvel
  ctx.fillStyle = "rgba(0,0,0,.25)"; ctx.fillRect(x0 + m * .006, y0 + m * .008, x1 - x0, y1 - y0);
  ctx.fillStyle = gold; ctx.fillRect(x0 - gap * .7, y0 - gap * .7, x1 - x0 + gap * 1.4, y1 - y0 + gap * 1.4);
  ctx.strokeStyle = "#1a1308"; ctx.lineWidth = Math.max(1, m * .0015); ctx.strokeRect(x0 - gap * .7, y0 - gap * .7, x1 - x0 + gap * 1.4, y1 - y0 + gap * 1.4);

  if (hasB) {
    border(ctx, x0, y0, x1, y1, B, gold);
    x0 += B; y0 += B; x1 -= B; y1 -= B;
    ctx.fillStyle = gold; ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
    x0 += gap * .5; y0 += gap * .5; x1 -= gap * .5; y1 -= gap * .5;
  }

  // aharlı kâğıt
  const pg = ctx.createRadialGradient(W / 2, H / 2, m * .1, W / 2, H / 2, Math.max(W, H) * .7);
  pg.addColorStop(0, "#f8efd9"); pg.addColorStop(1, "#e9d9b6");
  ctx.fillStyle = pg; ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
  const R = rng(3); ctx.fillStyle = "rgba(120,90,40,.05)";
  for (let i = 0; i < 2500; i++) ctx.fillRect(x0 + R() * (x1 - x0), y0 + R() * (y1 - y0), 1.5, 1.5);

  // iç cetvel
  const ii = m * .018;
  ctx.strokeStyle = gold; ctx.lineWidth = m * .004; ctx.strokeRect(x0 + ii, y0 + ii, x1 - x0 - 2 * ii, y1 - y0 - 2 * ii);
  ctx.strokeStyle = "#1a1308"; ctx.lineWidth = Math.max(1, m * .001);
  ctx.strokeRect(x0 + ii - m * .003, y0 + ii - m * .003, x1 - x0 - 2 * ii + m * .006, y1 - y0 - 2 * ii + m * .006);

  // köşebentler
  const kr = m * .13;
  if (hasK) {
    const a = x0 + ii, b = y0 + ii, c = x1 - ii, d = y1 - ii;
    kosebent(ctx, a, b, 0, kr, gold); kosebent(ctx, c, b, Math.PI / 2, kr, gold);
    kosebent(ctx, c, d, Math.PI, kr, gold); kosebent(ctx, a, d, -Math.PI / 2, kr, gold);
  }
  return { x0, y0, x1, y1, ii, kr, hasK, m };
}
