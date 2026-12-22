/* Türkçe mesaj kartları: kandil ve cuma mesajları.
   İki görünüm: "levha" (ebru, tezhip ve aharlı kâğıt; çerçeveyi tezhip.js çizer) ve "kart" (sade, renk geçişli zemin ve motif).
   Yazı düzeni: [Arapça ibare] · [motif] · başlık (el yazısı) · ayraç · mesaj (okunaklı yazı) · imza */
import { rng } from "./state.js";
import { goldG, rosette } from "./tezhip.js";

export const MESAJ_KATEGORILERI = ["Cuma", "Mevlid", "Regaib", "Miraç", "Berat", "Kadir Gecesi"];

/* [kategori, başlık, mesaj] — özgün metinler */
export const MESAJLAR = [
  ["Cuma", "Hayırlı Cumalar", "Rabbim bu mübarek günün hürmetine dualarımızı kabul, gönüllerimizi huzurla doldursun."],
  ["Cuma", "Hayırlı Cumalar", "Cumanın bereketi evinize, rahmeti gönlünüze, huzuru bütün hayatınıza dolsun."],
  ["Cuma", "Cumanız Mübarek Olsun", "Sabahı nur, akşamı huzur, duası makbul bir cuma dilerim."],
  ["Cuma", "Hayırlı Cumalar", "Allah'ım; bizi, sevdiklerimizi ve bütün ümmeti affına, rahmetine ve korumasına al. Âmin."],
  ["Cuma", "Hayırlı Cumalar", "Bugün dualara açılan kapıların en güzeli; kalbinizde ne varsa hayırlısıyla nasip olsun."],

  ["Mevlid", "Mevlid Kandiliniz Mübarek Olsun", "Âlemlere rahmet olarak gönderilen Peygamber Efendimiz'in dünyaya teşrif ettiği bu gece, gönüllerimize sevgisini, hayatımıza sünnetini nasip etsin."],
  ["Mevlid", "Mevlid Kandiliniz Mübarek Olsun", "Bu mübarek gecede getirilen salavatlar dualarımıza, Efendimiz'in sevgisi kalplerimize nur olsun."],
  ["Mevlid", "Hayırlı Kandiller", "Efendimiz'in doğumunun yıl dönümünde, onun güzel ahlâkını hayatımıza taşıyabilmek duasıyla."],

  ["Regaib", "Regaib Kandiliniz Mübarek Olsun", "Üç ayların rahmeti, Regaib gecesinin bereketi gönlünüze ve hanenize dolsun."],
  ["Regaib", "Regaib Kandiliniz Mübarek Olsun", "Rağbet edilen bu gecede dualarımız kabul, tövbelerimiz makbul olsun."],
  ["Regaib", "Hayırlı Kandiller", "Rabbim Receb'i ve Şaban'ı bize mübarek kılsın, bizi Ramazan'a kavuştursun. Âmin."],

  ["Miraç", "Miraç Kandiliniz Mübarek Olsun", "Namazın müminin miracı olduğu müjdesiyle; secdelerimiz huzurlu, dualarımız makbul olsun."],
  ["Miraç", "Miraç Kandiliniz Mübarek Olsun", "Göklere yükselişin yaşandığı bu mübarek gecenin hatırına, gönüllerimiz de Rabbimize yükselsin."],
  ["Miraç", "Hayırlı Kandiller", "Bu gece açılan rahmet kapılarından sevdiklerinizle birlikte nasiplenmenizi dilerim."],

  ["Berat", "Berat Kandiliniz Mübarek Olsun", "Af ve kurtuluş gecesinde Rabbim günahlarımızı affetsin, bizi beratını alan kullarından eylesin."],
  ["Berat", "Berat Kandiliniz Mübarek Olsun", "Bu gece payınıza sağlık, huzur ve bereket düşsün; dualarınız kabul olsun."],
  ["Berat", "Hayırlı Kandiller", "Affı çok seven Rabbimiz bu mübarek gecede hepimizi affı ve mağfiretiyle kuşatsın."],

  ["Kadir Gecesi", "Kadir Geceniz Mübarek Olsun", "Bin aydan hayırlı bu gecede Kur'ân'ın nuru kalbinize, rahmeti hanenize dolsun."],
  ["Kadir Gecesi", "Kadir Geceniz Mübarek Olsun", "Allah'ım, sen affedicisin, affetmeyi seversin; bizi de affet. Âmin."],
  ["Kadir Gecesi", "Hayırlı Kadir Geceleri", "Bu gece edilen dualar semaya yükselirken sizi ve sevdiklerinizi de anıyorum."]
];

/* Yazı tipleri: css: "{s}" yerine piksel boyu yazılır. olcek: el yazılarının küçük gövdesini dengeler. */
export const BASLIK_FONTLARI = {
  "Great Vibes":        { css: '400 {s}px "Great Vibes"', olcek: 1.3 },
  "Parisienne":         { css: '400 {s}px "Parisienne"', olcek: 1.15 },
  "Dancing Script":     { css: '600 {s}px "Dancing Script"', olcek: 1.05 },
  "Lobster":            { css: '400 {s}px "Lobster"', olcek: 1 },
  "Playfair (italik)":  { css: 'italic 400 {s}px "Playfair Display"', olcek: .92 },
  "Cormorant (kalın)":  { css: '700 {s}px "Cormorant Garamond"', olcek: 1 }
};
export const METIN_FONTLARI = {
  "Cormorant Garamond": { css: '500 {s}px "Cormorant Garamond"', olcek: 1.12 },
  "Cormorant (italik)": { css: 'italic 500 {s}px "Cormorant Garamond"', olcek: 1.12 },
  "Playfair Display":   { css: '400 {s}px "Playfair Display"', olcek: .92 },
  "Playfair (italik)":  { css: 'italic 400 {s}px "Playfair Display"', olcek: .92 },
  "Dancing Script":     { css: '600 {s}px "Dancing Script"', olcek: 1.05 },
  "Sade (sistem)":      { css: '400 {s}px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif', olcek: .92 }
};
const font = (tablo, ad, s) => { const f = tablo[ad] || Object.values(tablo)[0]; return f.css.replace("{s}", Math.round(s * f.olcek)); };

/* Başlık rengi: "oto" temaya göre; "altin" parlak altın */
export const BASLIK_RENKLERI = { "Otomatik": "oto", "Altın": "altin", "Lacivert": "#1b2a5c", "Bordo": "#6e1423", "Zümrüt": "#1f5a4a", "Siyah": "#141210", "Beyaz": "#fbf7ee" };

export const IBARELER = { yok: "", besmele: "بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيمِ", bismihi: "بِسْمِهِ تَعَالَى" };

/* Sade kart temaları: zemin renk geçişi (üstten alta), metin ve süs renkleri */
export const KART_TEMALARI = {
  "Gece mavisi": { zemin: ["#0f1b3d", "#26386e"], bas: "altin", metin: "#f4ecd8", sus: "altin", koyu: true },
  "Mor gece":    { zemin: ["#1c1030", "#4b2c6e"], bas: "altin", metin: "#f3eaf8", sus: "altin", koyu: true },
  "Zümrüt":      { zemin: ["#0c3a2d", "#1e6a4a"], bas: "altin", metin: "#f4efe2", sus: "altin", koyu: true },
  "Gece":        { zemin: ["#0b0b10", "#24222c"], bas: "altin", metin: "#efe9dc", sus: "altin", koyu: true },
  "Krem":        { zemin: ["#fbf6ea", "#eee0c2"], bas: "#6e4a12", metin: "#3a2a18", sus: "altin", koyu: false },
  "Gül kurusu":  { zemin: ["#f8e9e4", "#e5bdb5"], bas: "#7a2f45", metin: "#4a2430", sus: "#a5566b", koyu: false },
  "Gök":         { zemin: ["#eef4f8", "#bcd5e7"], bas: "#173d63", metin: "#1d3348", sus: "#3d6e98", koyu: false }
};
export const MOTIFLER = { hilal: "Hilal", kandil: "Kandil", cami: "Cami", yildiz: "Yıldız", yok: "Yok" };

/* boya: renk ya da "altin" → kutuya göre parlak altın degradesi */
const boya = (ctx, c, x0, y0, x1, y1) => c === "altin" ? goldG(ctx, x0, y0, x1, y1, "altin") : c;

/* ---------- motifler ---------- */
function hilal(ctx, cx, cy, r, renk) {
  // ayrı bir tuvalde dolu daireden kaydırılmış daireyi oyar; yanına beş köşeli yıldız
  const t = document.createElement("canvas"), n = Math.ceil(r * 3.2); t.width = n; t.height = n;
  const x = t.getContext("2d"), ox = n * .42, oy = n / 2;
  x.fillStyle = boya(x, renk, 0, 0, n, n); x.beginPath(); x.arc(ox, oy, r, 0, 7); x.fill();
  x.globalCompositeOperation = "destination-out"; x.beginPath(); x.arc(ox + r * .42, oy - r * .14, r * .86, 0, 7); x.fill();
  x.globalCompositeOperation = "source-over";
  yildiz5(x, ox + r * .78, oy - r * .1, r * .3, boya(x, renk, 0, 0, n, n));
  ctx.drawImage(t, cx - ox, cy - oy);
}
function yildiz5(ctx, cx, cy, r, renk) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .42 : r; ctx.lineTo(cx + rr * Math.cos(a), cy + rr * Math.sin(a)); }
  ctx.closePath(); ctx.fillStyle = renk; ctx.fill();
}
function selcukluYildizi(ctx, cx, cy, r, renk, zemin) {
  ctx.save(); ctx.translate(cx, cy); ctx.fillStyle = boya(ctx, renk, -r, -r, r, r);
  for (const a of [0, Math.PI / 4]) { ctx.save(); ctx.rotate(a); ctx.fillRect(-r * .7, -r * .7, r * 1.4, r * 1.4); ctx.restore(); }
  ctx.fillStyle = zemin;
  for (const a of [0, Math.PI / 4]) { ctx.save(); ctx.rotate(a); ctx.fillRect(-r * .56, -r * .56, r * 1.12, r * 1.12); ctx.restore(); }
  rosette(ctx, 0, 0, r * .72, boya(ctx, renk, -r, -r, r, r), zemin);
  ctx.restore();
}
/* tepeden zincirle sarkan kandil; alevi hafif ışıklı */
function kandil(ctx, cx, ustY, boy, renk) {
  const g = boya(ctx, renk, cx - boy * .3, ustY, cx + boy * .3, ustY + boy);
  const zincir = boy * .38, by = ustY + zincir, w = boy * .26;
  ctx.save();
  ctx.strokeStyle = g; ctx.lineWidth = Math.max(1, boy * .012);
  ctx.beginPath(); ctx.moveTo(cx, ustY); ctx.lineTo(cx, by); ctx.stroke();
  for (let i = 1; i < 6; i++) { ctx.beginPath(); ctx.ellipse(cx, ustY + zincir * i / 6, boy * .012, boy * .022, 0, 0, 7); ctx.stroke(); }
  // ışık
  const isik = ctx.createRadialGradient(cx, by + boy * .3, 0, cx, by + boy * .3, boy * .55);
  isik.addColorStop(0, "rgba(255,214,120,.45)"); isik.addColorStop(1, "rgba(255,214,120,0)");
  ctx.fillStyle = isik; ctx.beginPath(); ctx.arc(cx, by + boy * .3, boy * .55, 0, 7); ctx.fill();
  ctx.fillStyle = g;
  // üst kubbe, gövde, alt topuz
  ctx.beginPath(); ctx.ellipse(cx, by + boy * .06, w * .45, boy * .07, 0, Math.PI, 0); ctx.fill();
  ctx.fillRect(cx - w * .5, by + boy * .05, w, boy * .03);
  ctx.beginPath(); ctx.moveTo(cx - w * .5, by + boy * .08); ctx.bezierCurveTo(cx - w * .95, by + boy * .3, cx - w * .4, by + boy * .5, cx, by + boy * .52);
  ctx.bezierCurveTo(cx + w * .4, by + boy * .5, cx + w * .95, by + boy * .3, cx + w * .5, by + boy * .08); ctx.closePath();
  ctx.globalAlpha = .9; ctx.fill(); ctx.globalAlpha = 1;
  // gövdedeki pencereler (ışık sızar)
  ctx.fillStyle = "rgba(255,226,150,.85)";
  for (const k of [-1, 0, 1]) { ctx.beginPath(); ctx.ellipse(cx + k * w * .3, by + boy * .27, w * .07, boy * .07, 0, 0, 7); ctx.fill(); }
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(cx - w * .12, by + boy * .5); ctx.lineTo(cx + w * .12, by + boy * .5); ctx.lineTo(cx, by + boy * .62); ctx.fill();
  ctx.restore();
}
/* alt kenarda cami silueti: ana kubbe, yan kubbeler, iki minare */
function cami(ctx, cx, altY, gen, renk, opak) {
  const h = gen * .42, g = boya(ctx, renk, cx - gen / 2, altY - h, cx + gen / 2, altY);
  ctx.save(); ctx.globalAlpha = opak; ctx.fillStyle = g;
  const tY = altY - h * .3;   // gövde üstü
  ctx.fillRect(cx - gen * .3, tY, gen * .6, h * .3);
  // ana kubbe ve alemi
  ctx.beginPath(); ctx.ellipse(cx, tY, gen * .17, h * .42, 0, Math.PI, 0); ctx.fill();
  ctx.fillRect(cx - gen * .005, tY - h * .52, gen * .01, h * .12);
  ctx.beginPath(); ctx.arc(cx, tY - h * .54, gen * .012, 0, 7); ctx.fill();
  // yan yarım kubbeler
  for (const k of [-1, 1]) { ctx.beginPath(); ctx.ellipse(cx + k * gen * .2, tY, gen * .09, h * .2, 0, Math.PI, 0); ctx.fill(); }
  // minareler: gövde, şerefe, külah
  for (const k of [-1, 1]) {
    const mx = cx + k * gen * .38, mw = gen * .028, mTop = altY - h * 1.05;
    ctx.fillRect(mx - mw / 2, mTop, mw, altY - mTop);
    ctx.fillRect(mx - mw * .9, mTop + h * .28, mw * 1.8, h * .03);
    ctx.beginPath(); ctx.moveTo(mx - mw * .6, mTop); ctx.lineTo(mx, mTop - h * .22); ctx.lineTo(mx + mw * .6, mTop); ctx.fill();
  }
  ctx.restore();
}

/* ---------- sade kart zemini ---------- */
export function kartCiz(ctx, W, H, S) {
  const t = KART_TEMALARI[S.mTema] || KART_TEMALARI["Gece mavisi"], m = Math.min(W, H);
  const zg = ctx.createLinearGradient(0, 0, W * .3, H); zg.addColorStop(0, t.zemin[0]); zg.addColorStop(1, t.zemin[1]);
  ctx.fillStyle = zg; ctx.fillRect(0, 0, W, H);
  const isik = ctx.createRadialGradient(W / 2, H * .35, 0, W / 2, H * .35, Math.max(W, H) * .6);
  isik.addColorStop(0, t.koyu ? "rgba(255,236,200,.14)" : "rgba(255,255,255,.45)"); isik.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = isik; ctx.fillRect(0, 0, W, H);
  if (t.koyu) {   // koyu temalarda silik yıldızlar
    const R = rng(41);
    for (let i = 0; i < 140; i++) { ctx.globalAlpha = .15 + R() * .45; ctx.fillStyle = "#fff6dc"; ctx.beginPath(); ctx.arc(R() * W, R() * H, m * (.0008 + R() * .0022), 0, 7); ctx.fill(); }
    ctx.globalAlpha = 1;
  }
  // ince çift çerçeve ve köşe gülleri
  const sus = boya(ctx, t.sus, 0, 0, W, H), e = m * .045;
  ctx.strokeStyle = sus; ctx.lineWidth = m * .0035; ctx.strokeRect(e, e, W - 2 * e, H - 2 * e);
  ctx.lineWidth = m * .0012; ctx.strokeRect(e + m * .012, e + m * .012, W - 2 * e - m * .024, H - 2 * e - m * .024);
  for (const [x, y] of [[e, e], [W - e, e], [e, H - e], [W - e, H - e]]) rosette(ctx, x, y, m * .03, sus, t.zemin[1]);

  // kutu: telefon duvar kâğıdında saat ve düğmeler için pay
  const tel = S.mOri === "telefon";
  let y0 = e + m * .07 + (tel ? H * .14 : 0), y1 = H - e - m * .07 - (tel ? H * .06 : 0);
  const x0 = e + m * .08, x1 = W - e - m * .08;
  const motif = S.mMotif || "hilal";
  if (motif === "kandil") {   // telefonda saatin altından sarkar; yazı kandilin bittiği yerden başlar
    const boy = m * .24, ust = e + m * .012 + (tel ? H * .12 : 0);
    kandil(ctx, W / 2, ust, boy, t.sus); y0 = Math.max(y0, ust + boy * 1.02 + m * .03);
  }
  if (motif === "cami") { const gen = Math.min(W * .62, m * .7); cami(ctx, W / 2, H - e - m * .012, gen, t.sus, t.koyu ? .55 : .4); y1 = Math.min(y1, H - e - gen * .42 * 1.15 - m * .02); }
  const akis = motif === "hilal" ? (c, cx, cy, r) => hilal(c, cx, cy, r, t.sus)
    : motif === "yildiz" ? (c, cx, cy, r) => selcukluYildizi(c, cx, cy, r, t.sus, t.zemin[0]) : null;
  return { kutu: { x0, y0, x1, y1 }, renk: { bas: t.bas, metin: t.metin, sus: t.sus }, koyu: t.koyu, akis, m };
}

/* ---------- yazı düzeni ---------- */
function satirlara(ctx, metin, genislik) {
  const sonuc = [];
  for (const paragraf of metin.split(/\n/)) {
    const kel = paragraf.trim().split(/\s+/).filter(Boolean);
    if (!kel.length) { sonuc.push(""); continue; }
    let s = kel[0];
    for (const k of kel.slice(1)) { const d = s + " " + k; if (ctx.measureText(d).width <= genislik) s = d; else { sonuc.push(s); s = k; } }
    sonuc.push(s);
  }
  return sonuc;
}
function ayrac(ctx, cx, cy, w, renk, s) {
  ctx.save(); ctx.fillStyle = renk; ctx.strokeStyle = renk; ctx.lineWidth = Math.max(1, s * .06);
  for (const k of [-1, 1]) { ctx.beginPath(); ctx.moveTo(cx + k * s * .9, cy); ctx.lineTo(cx + k * w / 2, cy); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx + k * (w / 2 + s * .25), cy, s * .1, 0, 7); ctx.fill(); }
  ctx.beginPath(); ctx.moveTo(cx, cy - s * .38); ctx.lineTo(cx + s * .38, cy); ctx.lineTo(cx, cy + s * .38); ctx.lineTo(cx - s * .38, cy); ctx.closePath(); ctx.fill();
  ctx.restore();
}

/* Mesajı kutuya yerleştirip çizer. renk: {bas, metin, sus}; akis: akış içindeki motif (hilal/yıldız) */
/* Mesajın yazı tiplerini (Türkçe harfler dahil, yalnızca gereken alt kümeler) yükler */
const IMZA_FONTU = mf => mf === "Sade (sistem)" ? mf : "Cormorant (italik)";
export function mesajFontlariniYukle(S) {
  const ibare = IBARELER[S.mIbare] || "";
  return Promise.all([
    document.fonts.load(font(BASLIK_FONTLARI, S.mBasFont, 40), S.mBaslik || "Aa"),
    document.fonts.load(font(METIN_FONTLARI, S.mMetFont, 40), S.mMetin || "Aa"),
    document.fonts.load(font(METIN_FONTLARI, IMZA_FONTU(S.mMetFont), 40), S.mImza || "Aa"),
    ibare ? document.fonts.load("40px Amiri", ibare) : null
  ].filter(Boolean)).catch(() => {});
}

export async function mesajYaz(ctx, S, kutu, renk, akis) {
  const baslik = (S.mBaslik || "").trim(), metin = (S.mMetin || "").trim(), imza = (S.mImza || "").trim(), ibare = IBARELER[S.mIbare] || "";
  const bf = S.mBasFont, mf = S.mMetFont;
  // yazı tipleri çizimden önce main.js'te yüklenir (mesajFontlari); burada beklenirse araya giren çizimin üstüne yazılır

  const W = kutu.x1 - kutu.x0, H = kutu.y1 - kutu.y0, cx = (kutu.x0 + kutu.x1) / 2;
  // s: mesaj yazısının boyu; diğer her şey ona göre
  const plan = s => {
    const b = s * 2.5;
    ctx.font = font(BASLIK_FONTLARI, bf, b); const bs = baslik ? satirlara(ctx, baslik, W) : [];
    const bw = Math.max(0, ...bs.map(t => ctx.measureText(t).width));
    ctx.font = font(METIN_FONTLARI, mf, s); const ms = metin ? satirlara(ctx, metin, W * .94) : [];
    const parcalar = [];
    if (ibare) parcalar.push({ tur: "ibare", h: s * 2.1 });
    if (akis) parcalar.push({ tur: "akis", h: s * 3.4 });
    if (bs.length) parcalar.push({ tur: "baslik", h: bs.length * b * 1.22, satirlar: bs, b, w: bw });
    if (bs.length && ms.length) parcalar.push({ tur: "ayrac", h: s * 1.9 });
    if (ms.length) parcalar.push({ tur: "metin", h: ms.length * s * 1.5, satirlar: ms, s });
    if (imza) parcalar.push({ tur: "imza", h: s * 2.4, s });
    return { parcalar, toplam: parcalar.reduce((t, p) => t + p.h, 0), bw };
  };
  // sığan en büyük boy (ikili arama), sonra kullanıcının "yazı boyu" oranı
  let lo = 4, hi = Math.min(W, H) * .09;
  for (let i = 0; i < 18; i++) { const md = (lo + hi) / 2, p = plan(md); if (p.toplam <= H && p.bw <= W) lo = md; else hi = md; }
  const s = lo * (S.mBoy || 100) / 100, P = plan(s);
  let y = kutu.y0 + (H - P.toplam) / 2;

  ctx.save(); ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.direction = "ltr";
  for (const p of P.parcalar) {
    const ort = y + p.h / 2;
    if (p.tur === "ibare") {
      ctx.direction = "rtl"; ctx.font = `${Math.round(s * 1.35)}px Amiri`; ctx.fillStyle = boya(ctx, renk.sus, cx - W / 3, ort - s, cx + W / 3, ort + s);
      ctx.fillText(ibare, cx, ort); ctx.direction = "ltr";
    } else if (p.tur === "akis") akis(ctx, cx, ort, s * 1.3);
    else if (p.tur === "baslik") {
      ctx.font = font(BASLIK_FONTLARI, bf, p.b);
      const c = renk.bas;
      // altın yazı açık zeminde okunsun diye hafif gölge
      if (c === "altin") { ctx.shadowColor = "rgba(40,25,0,.35)"; ctx.shadowBlur = p.b * .06; ctx.shadowOffsetY = p.b * .02; }
      p.satirlar.forEach((t, i) => {
        const ly = y + p.b * 1.22 * (i + .5), w = ctx.measureText(t).width;
        ctx.fillStyle = boya(ctx, c, cx - w / 2, ly - p.b / 2, cx + w / 2, ly + p.b / 2); ctx.fillText(t, cx, ly);
      });
      ctx.shadowColor = "transparent"; ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
    } else if (p.tur === "ayrac") ayrac(ctx, cx, ort, Math.min(W * .5, s * 12), boya(ctx, renk.sus, cx - W / 4, ort - s, cx + W / 4, ort + s), s);
    else if (p.tur === "metin") {
      ctx.font = font(METIN_FONTLARI, mf, s); ctx.fillStyle = renk.metin;
      p.satirlar.forEach((t, i) => ctx.fillText(t, cx, y + s * 1.5 * (i + .5)));
    } else if (p.tur === "imza") {
      ctx.font = font(METIN_FONTLARI, IMZA_FONTU(mf), s * .95); ctx.fillStyle = renk.metin; ctx.textAlign = "right";
      ctx.fillText(imza, kutu.x1 - W * .04, y + s * 1.55); ctx.textAlign = "center";
    }
    y += p.h;
  }
  ctx.restore();
  return [];
}

/* Levha görünümünde renkler: kâğıt koyuysa açık yazı */
export function levhaRenkleri(S, koyu) {
  return { bas: koyu ? "altin" : "#1b2a5c", metin: koyu ? "#f2ead8" : "#2a2118", sus: "altin" };
}
