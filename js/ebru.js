/* Ebru: damla ve tarak işlemlerinin tersine eşlenmesi */
import { PALS, rng } from "./state.js";

const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));

let ebruCv = null, ebruKey = "";

/* W×H levha için ebru zeminini (1/3 çözünürlükte) üretir; aynı ayarlar için önbellekten döner. */
export function makeEbru(W, H, S) {
  const key = [W, H, S.pal, S.pat, S.seed].join();
  if (key === ebruKey) return ebruCv;

  const w = Math.round(W / 3), h = Math.round(H / 3), R = rng(S.seed * 9973 + 1), pal = PALS[S.pal], ops = [], M = Math.max(w, h);
  const bg = rgb(pal[0]);
  const pick = () => rgb(pal[1 + Math.floor(R() * (pal.length - 1))]);

  // büyük ve küçük boya damlaları
  for (let i = 0; i < 46; i++) { const r = (.035 + R() * R() * .16) * M; ops.push({ t: "d", x: R() * w, y: R() * h, r2: r * r, c: pick() }); }
  for (let i = 0; i < 70; i++) { const r = (.01 + R() * .025) * M; ops.push({ t: "d", x: R() * w, y: R() * h, r2: r * r, c: pick() }); }

  // desen işlemleri
  if (S.pat === "tarak") {
    const sp = w / 7;
    ops.push({ t: "c", off: R() * sp, sp, z: h * .22, l: sp * .18, dir: 1 },
             { t: "c", off: R() * sp + sp / 2, sp, z: h * .22, l: sp * .18, dir: -1 });
  }
  if (S.pat === "gelgit") ops.push({ t: "w", a: w * .05, p: h / 5 }, { t: "w2", a: h * .03, p: w / 3 });

  const c = document.createElement("canvas"); c.width = w; c.height = h;
  const x2 = c.getContext("2d"), img = x2.createImageData(w, h), D = img.data;

  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let px = x, py = y, col = bg;
    for (let k = ops.length - 1; k >= 0; k--) {
      const o = ops[k];
      if (o.t === "d") {
        const dx = px - o.x, dy = py - o.y, d2 = dx * dx + dy * dy;
        if (d2 < o.r2) { col = o.c; break; }
        const s = Math.sqrt(1 - o.r2 / d2); px = o.x + dx * s; py = o.y + dy * s;
      } else if (o.t === "c") {
        const dd = ((px - o.off) % o.sp + o.sp) % o.sp, d = Math.min(dd, o.sp - dd);
        py -= o.dir * o.z * o.l / (d + o.l);
      } else if (o.t === "w") px -= o.a * Math.sin(2 * Math.PI * py / o.p);
      else py -= o.a * Math.sin(2 * Math.PI * px / o.p);
    }
    const n = (R() - .5) * 10, i = (y * w + x) * 4;
    D[i] = col[0] + n; D[i + 1] = col[1] + n; D[i + 2] = col[2] + n; D[i + 3] = 255;
  }
  x2.putImageData(img, 0, 0);
  ebruCv = c; ebruKey = key;
  return c;
}
