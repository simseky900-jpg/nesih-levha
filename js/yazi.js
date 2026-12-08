/* Yazı: metni yazı alanına sığdırıp nesih olarak dizer, ketebeyi ekler */
import { goldG } from "./tezhip.js";

/* harekeler ve Kur'an işaretleri */
const HRK = /[ً-ٰٟۖ-ۭ]/g;

/* Satırları kırarak bw×bh kutusuna sığan en büyük punto boyutunu ikili aramayla bulur,
   sonra seçilen ölçeğe (%) göre satırları o boyutta yeniden dizer: küçülen yazı yan yana sığıyorsa alt satıra inmez. */
function fit(ctx, font, lines0, bw, bh, LH, scale = 1) {
  let lo = 10, hi = bh, best = null;
  const lay = sz => {
    ctx.font = `${sz}px "${font}"`;
    const out = [];
    for (const para of lines0) {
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
  for (let i = 0; i < 18; i++) { const m = (lo + hi) / 2, r = lay(m); if (r.ok) { best = m; lo = m; } else hi = m; }
  const sz = (best || 10) * scale;
  return { sz, lines: lay(sz).out };
}

export async function drawText(ctx, S, { x0, y0, x1, y1, ii, kr, hasK, m }) {
  await document.fonts.load(`64px "${S.font}"`, "بسم الله");
  const t = (S.hrk ? S.txt : S.txt.replace(HRK, "")).trim() || "…";
  const padX = (hasK ? kr * .75 : 0) + m * .07, padY = (hasK ? kr * .55 : 0) + m * .07;
  const bw = x1 - x0 - 2 * padX, bh = y1 - y0 - 2 * padY - (S.sig ? m * .05 : 0), LH = S.hrk ? 1.75 : 1.5;

  const f = fit(ctx, S.font, t.split(/\n+/), bw, bh, LH, S.size / 100);

  ctx.font = `${f.sz}px "${S.font}"`; ctx.direction = "rtl"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillStyle = S.ink === "gold" ? goldG(ctx, 0, y0, 0, y1) : S.ink;
  const tot = f.lines.length * f.sz * LH, top = y0 + padY + (bh - tot) / 2 + f.sz * LH / 2;
  if (S.ink === "gold") { ctx.shadowColor = "rgba(60,40,0,.35)"; ctx.shadowBlur = m * .003; ctx.shadowOffsetY = m * .001; }
  f.lines.forEach((l, i) => ctx.fillText(l, (x0 + x1) / 2, top + i * f.sz * LH));
  ctx.shadowColor = "transparent";

  // ketebe
  if (S.sig) {
    ctx.font = `${Math.round(m * .026)}px "${S.font}"`; ctx.direction = "rtl"; ctx.textAlign = "left";
    ctx.fillStyle = S.ink === "gold" ? "#6b5216" : S.ink; ctx.globalAlpha = .85;
    ctx.fillText(S.sig, x0 + ii + (hasK ? kr * 1.05 : m * .04), y1 - ii - m * .04);
    ctx.globalAlpha = 1;
  }
}
