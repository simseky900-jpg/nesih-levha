/* Ebru: boya damlaları ve tarak/biz hareketlerinin tersine eşlenmesiyle çizilir.
   Her piksel için işlemler sondan başa geri alınır; pikselin hangi damlaya düştüğü bulunur. */
import { PALS, rng } from "./state.js";

const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));

const onbellek = new Map();   // önizleme ve kaydetme boyu ayrı saklanır

/* Desenler:
   battal  – yalnız serpilmiş boya damlaları
   tarak   – damlalar + dikey tarak (iki yönlü)
   gelgit  – damlalar + biz ile dalgalı gel-git
   sal     – küçük damlalar + dikey ve yatay ince tarak + hafif dalga (şal ebrusu)
   bulbul  – damlalar + sarmal biz hareketleri (bülbül yuvası)
   hatip   – iç içe halka damlalar + hafif sarmal (hatip ebrusu) */
/* bolen: ebru, levha boyunun 1/bolen çözünürlüğünde hesaplanır (önizleme 3, kaydetme 2) */
export function makeEbru(W, H, S, bolen = 3) {
  const key = [W, H, bolen, S.pal, (PALS[S.pal] || []).join(), S.pat, S.seed].join();
  if (onbellek.has(key)) return onbellek.get(key);

  const w = Math.round(W / bolen), h = Math.round(H / bolen), R = rng(S.seed * 9973 + 1), pal = PALS[S.pal], ops = [], M = Math.max(w, h);
  const bg = rgb(pal[0]);
  const renkler = pal.slice(1).map(rgb);
  const pick = () => renkler[Math.floor(R() * renkler.length)];
  const damla = (x, y, r, c) => ops.push({ t: "d", x, y, r2: r * r, c: c || pick() });
  const pat = S.pat;

  if (pat === "hatip") {
    for (let i = 0; i < 26; i++) damla(R() * w, R() * h, (.03 + R() * R() * .1) * M);
    // iç içe halkalar: aynı merkeze sırayla atılan damlalar öncekileri dışa iter
    const n = 6 + Math.floor(R() * 4);
    for (let i = 0; i < n; i++) {
      const x = R() * w, y = R() * h, kat = 4 + Math.floor(R() * 3), r0 = (.025 + R() * .03) * M;
      const a = pick(), b = pick();
      for (let k = 0; k < kat; k++) damla(x, y, r0 * (1 - k * .12), k % 2 ? a : b);
      ops.push({ t: "v", x, y, r: r0 * 2.2, a: (R() < .5 ? -1 : 1) * (1.2 + R()) });
    }
  } else {
    const buyuk = pat === "sal" ? 30 : 46, kucuk = pat === "sal" ? 120 : 70;
    for (let i = 0; i < buyuk; i++) damla(R() * w, R() * h, (.035 + R() * R() * .16) * M);
    for (let i = 0; i < kucuk; i++) damla(R() * w, R() * h, (.01 + R() * .025) * M);
  }

  if (pat === "tarak") {
    const sp = w / 7;
    ops.push({ t: "c", ax: 0, off: R() * sp, sp, z: h * .22, l: sp * .18, dir: 1 },
             { t: "c", ax: 0, off: R() * sp + sp / 2, sp, z: h * .22, l: sp * .18, dir: -1 });
  }
  if (pat === "gelgit") ops.push({ t: "w", a: w * .05, p: h / 5 }, { t: "w2", a: h * .03, p: w / 3 });
  if (pat === "sal") {
    const sx = w / 12, sy = h / 12;
    ops.push({ t: "c", ax: 0, off: R() * sx, sp: sx, z: h * .12, l: sx * .2, dir: 1 },
             { t: "c", ax: 0, off: R() * sx + sx / 2, sp: sx, z: h * .12, l: sx * .2, dir: -1 },
             { t: "c", ax: 1, off: R() * sy, sp: sy, z: w * .1, l: sy * .2, dir: 1 },
             { t: "c", ax: 1, off: R() * sy + sy / 2, sp: sy, z: w * .1, l: sy * .2, dir: -1 },
             { t: "w", a: w * .015, p: h / 9 });
  }
  if (pat === "bulbul") {
    const n = 7 + Math.floor(R() * 4);
    for (let i = 0; i < n; i++) ops.push({ t: "v", x: R() * w, y: R() * h, r: (.07 + R() * .08) * M, a: (R() < .5 ? -1 : 1) * (3 + R() * 3) });
  }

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
        if (o.ax === 0) { const dd = ((px - o.off) % o.sp + o.sp) % o.sp, d = Math.min(dd, o.sp - dd); py -= o.dir * o.z * o.l / (d + o.l); }
        else { const dd = ((py - o.off) % o.sp + o.sp) % o.sp, d = Math.min(dd, o.sp - dd); px -= o.dir * o.z * o.l / (d + o.l); }
      } else if (o.t === "v") {
        // girdap: merkeze yakın noktalar daha çok döner; uzaklık korunduğu için tersi tam
        const dx = px - o.x, dy = py - o.y, d2 = dx * dx + dy * dy;
        const th = -o.a * Math.exp(-d2 / (o.r * o.r)), cs = Math.cos(th), sn = Math.sin(th);
        px = o.x + dx * cs - dy * sn; py = o.y + dx * sn + dy * cs;
      } else if (o.t === "w") px -= o.a * Math.sin(2 * Math.PI * py / o.p);
      else py -= o.a * Math.sin(2 * Math.PI * px / o.p);
    }
    const n = (R() - .5) * 6, i = (y * w + x) * 4;
    D[i] = col[0] + n; D[i + 1] = col[1] + n; D[i + 2] = col[2] + n; D[i + 3] = 255;
  }
  x2.putImageData(img, 0, 0);
  if (onbellek.size >= 4) onbellek.delete(onbellek.keys().next().value);
  onbellek.set(key, c);
  return c;
}
