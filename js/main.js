/* Levhayı birleştirir ve arayüz kontrollerini bağlar */
import { $, PRESETS, PALS, SIZES, S, save, esc } from "./state.js";
import { makeEbru } from "./ebru.js";
import { drawFrame } from "./tezhip.js";
import { drawText } from "./yazi.js";
import { osmanlicaya } from "./ceviri.js";

const cv = $("#cv"), ctx = cv.getContext("2d"), st = $("#st");

/* --- kontroller --- */
$("#presets").innerHTML = PRESETS.map((p, i) => `<button class="chip" data-i="${i}">${esc(p[0])}</button>`).join("");
const palChips = () => {
  $("#pals").innerHTML = Object.keys(PALS).map(k =>
    `<button class="chip" data-p="${k}" aria-pressed="${k === S.pal}"><span class="sw">${PALS[k].slice(1, 5).map(c => `<i style="background:${c}"></i>`).join("")}</span>${k}</button>`).join("");
};
palChips();
$("#txt").value = S.txt; $("#font").value = S.font; $("#ink").value = S.ink; $("#hrk").checked = S.hrk; $("#yasla").checked = S.yasla; $("#sig").value = S.sig;
$("#pat").value = S.pat; $("#frm").value = S.frm; $("#size").value = S.size; $("#sizeV").textContent = "%" + S.size;
const oriChips = () => document.querySelectorAll("#oris .chip").forEach(b => b.setAttribute("aria-pressed", b.dataset.o === S.ori));
oriChips();

/* --- çizim --- */
async function draw() {
  const [W, H] = SIZES[S.ori];
  if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
  st.textContent = "Ebru atılıyor…";
  await new Promise(r => setTimeout(r, 20)); // durum yazısı görünsün; rAF arka plan sekmesinde hiç çalışmayabilir

  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(makeEbru(W, H, S), 0, 0, W, H);
  const area = drawFrame(ctx, W, H, S);
  await drawText(ctx, S, area);

  st.textContent = `${W}×${H} piksel · ${S.font} · ${S.pal} ebru`;
}

let tm;
const redraw = () => { save(); clearTimeout(tm); tm = setTimeout(draw, 120); };

$("#txt").addEventListener("input", e => { S.txt = e.target.value; document.querySelectorAll("#presets .chip").forEach(b => b.setAttribute("aria-pressed", "false")); redraw(); });
for (const [id, k, ev] of [["#font", "font", "change"], ["#ink", "ink", "change"], ["#pat", "pat", "change"], ["#frm", "frm", "change"], ["#sig", "sig", "input"]])
  $(id).addEventListener(ev, e => { S[k] = e.target.value; redraw(); });
$("#oris").addEventListener("click", e => { const b = e.target.closest(".chip"); if (!b) return; S.ori = b.dataset.o; oriChips(); redraw(); });
$("#size").addEventListener("input", e => { S.size = +e.target.value; $("#sizeV").textContent = "%" + S.size; redraw(); });
$("#hrk").addEventListener("change", e => { S.hrk = e.target.checked; redraw(); });
$("#yasla").addEventListener("change", e => { S.yasla = e.target.checked; redraw(); });
$("#presets").addEventListener("click", e => {
  const b = e.target.closest(".chip"); if (!b) return;
  S.txt = PRESETS[b.dataset.i][1]; $("#txt").value = S.txt;
  document.querySelectorAll("#presets .chip").forEach(x => x.setAttribute("aria-pressed", x === b));
  redraw();
});
$("#pals").addEventListener("click", e => { const b = e.target.closest(".chip"); if (!b) return; S.pal = b.dataset.p; palChips(); redraw(); });
$("#newEbru").addEventListener("click", () => { S.seed = Math.floor(Math.random() * 1e6); redraw(); });
const ovYazi = $("#ov p"), OV_VARSAYILAN = ovYazi.textContent;
const tamBoyAc = mesaj => {
  $("#ovImg").src = cv.toDataURL("image/png");
  ovYazi.textContent = mesaj || OV_VARSAYILAN;
  $("#ov").classList.add("on");
};
$("#open").addEventListener("click", () => tamBoyAc());
$("#ov").addEventListener("click", () => $("#ov").classList.remove("on"));

/* --- kaydetme ---
   Telefon paylaşma menüsünü yalnız dokunma anında açar: görsel bu yüzden beklemeden (eşzamanlı) hazırlanır.
   Menü açılamazsa görsel tam ekran açılır; uzun basınca kaydedilir. */
const pngDosyasi = () => {
  const veri = atob(cv.toDataURL("image/png").split(",")[1]);
  const baytlar = new Uint8Array(veri.length);
  for (let i = 0; i < veri.length; i++) baytlar[i] = veri.charCodeAt(i);
  return new File([baytlar], "nesih-levha.png", { type: "image/png" });
};
const UZUN_BAS = "Görsele uzun basın ve “Resmi kaydet” ya da “Fotoğraflara ekle”yi seçin. Kapatmak için dokunun.";
let dls = null, paylasimSuruyor = false;
$("#dl").addEventListener("click", () => {
  const file = pngDosyasi();
  if (dls) {
    dls.save({ filename: "nesih-levha.png", data: file })
      .then(() => { st.textContent = "Levha kaydedildi."; })
      .catch(() => { st.textContent = "Kaydedilmedi; “Görseli tam boy aç” ile de kaydedebilirsiniz."; });
    return;
  }
  const telefon = matchMedia("(pointer:coarse)").matches;
  if (telefon) {
    // Önceki paylaşım telefon açısından bitmediyse (iPhone'da ana ekran uygulamasında sık olur)
    // menü ikinci kez açılmaz: o zaman görseli tam ekran aç, uzun basarak kaydedilsin.
    if (!paylasimSuruyor && navigator.canShare?.({ files: [file] })) {
      paylasimSuruyor = true;
      const bitti = () => { paylasimSuruyor = false; };
      navigator.share({ files: [file], title: "Nesih levha" })
        .then(() => { bitti(); st.textContent = "Levha paylaşıldı / kaydedildi."; })
        .catch(e => { bitti(); if (e.name !== "AbortError") tamBoyAc(UZUN_BAS); });
    } else tamBoyAc(UZUN_BAS);
    return;
  }
  // bilgisayar: doğrudan indir
  const a = document.createElement("a"); a.href = URL.createObjectURL(file); a.download = "nesih-levha.png";
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  st.textContent = "Levha indirildi.";
});

/* --- isteğe bağlı yetenekler (yalnızca Claude içinde çalışırken) --- */
(async () => { try { dls = await window.claude?.use("downloads"); } catch (e) {} })();
/* Osmanlıca çeviri: Claude içinde açılan sayfada ziyaretçinin Claude'u çevirir;
   başka her yerde (dosya, internetsiz) sözlük ve kural tabanlı çevrimdışı çevirici çalışır. */
let sample = null, busy = false;
const trSt = $("#trSt");
const OFFLINE_HINT = "Çevrimdışı çevirici kullanılıyor: sık kelimeleri sözlükten, diğerlerini imlâ kurallarıyla yazar. Sonucu mutlaka gözden geçirin.";
if (!window.claude) trSt.textContent = OFFLINE_HINT;
(async () => { try { sample = await window.claude?.use("sample"); } catch (e) {} if (!sample) trSt.textContent = OFFLINE_HINT; })();

const setText = out => {
  S.txt = out; $("#txt").value = out;
  document.querySelectorAll("#presets .chip").forEach(b => b.setAttribute("aria-pressed", "false"));
  redraw();
};

$("#trBtn").addEventListener("click", async () => {
  const src = $("#lat").value.trim();
  if (!src) { trSt.textContent = "Önce çevrilecek metni yazın."; $("#lat").focus(); return; }
  if (busy) return;
  if (!sample) {
    setText(osmanlicaya(src));
    trSt.textContent = "Çevrimdışı çevrildi ve levhaya yazıldı. Kural tabanlı çeviridir; imlâyı yukarıdaki kutuda kontrol edip düzeltin.";
    return;
  }
  busy = true; $("#trBtn").disabled = true; trSt.textContent = "Çevriliyor…";
  try {
    const r = await sample(
`Aşağıdaki Latin harfli Türkçe metni klasik Osmanlı Türkçesi imlâsıyla Arap harflerine çevir.
Kurallar:
- Arapça ve Farsça kökenli kelimeleri aslî imlâlarıyla yaz (ör. sabır صبر, derviş درویش, murad مراد, aşk عشق).
- Türkçe kelimelerde 19. yüzyıl matbu metinlerindeki yerleşik Osmanlı imlâsını kullan (ör. ve و, bir بر, gibi گبی, geçer كچر, ermiş ارمش, gönül كوكل). Kâf ve gâf'ı yerleşik yazıma göre seç.
- Satır sonlarını aynen koru; satır eklemeyip birleştirme.
- Metindeki ayet, hadis ve dua ibarelerini harekeli Arapça asıllarıyla yaz; diğer yerlerde hareke kullanma.
- Açıklama, tırnak, başlık ya da Latin harf ekleme; yalnızca çevrilmiş metni ver.

Metin:
${src}`,
      { modelTier: "complex", onText: ({ text }) => { trSt.textContent = text ? "Çevriliyor…" : "Düşünüyor…"; } });
    const out = (r.text || "").trim();
    if (out) { setText(out); trSt.textContent = "Claude çevirdi ve levhaya yazıldı. İmlâyı kontrol edip gerekirse yukarıdaki kutuda düzeltin."; }
    else trSt.textContent = "Çeviri boş döndü; tekrar deneyin.";
  } catch (e) {
    // Claude kullanılamazsa çevrimdışı çeviriye düş
    setText(osmanlicaya(src));
    trSt.textContent = (e && e.code === "rate_limited" ? "Claude şu an meşgul" : "Claude'a ulaşılamadı")
      + "; çevrimdışı çevirici kullanıldı. İmlâyı kontrol edin.";
  } finally { busy = false; $("#trBtn").disabled = false; }
});

document.fonts.ready.then(draw);

/* Telefona kurulan uygulama (PWA): dosyaları önbelleğe alıp internetsiz çalıştırır. Yalnızca http(s) üzerinden açılınca. */
const SURUM = "v6";
const surumYeri = document.querySelector("#surum");
if (surumYeri) surumYeri.textContent = "Sürüm " + SURUM;
if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol) && !window.claude) {
  const ilkKontrol = !!navigator.serviceWorker.controller;
  // yeni sürüm devreye girince sayfayı bir kez yenile, güncel dosyalar hemen görünsün
  let yenilendi = false;
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (ilkKontrol && !yenilendi) { yenilendi = true; location.reload(); }
  });
  navigator.serviceWorker.register("sw.js", { updateViaCache: "none" })
    .then(reg => reg.update()).catch(() => {});
}
