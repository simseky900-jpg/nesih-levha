/* Levhayı birleştirir ve arayüz kontrollerini bağlar */
import { $, KATEGORILER, PRESETS, PALS, TEZHIPLER, KAGITLAR, MUREKKEPLER, SIZES, S, save, esc } from "./state.js";
import { makeEbru } from "./ebru.js";
import { drawFrame } from "./tezhip.js";
import { zeminIslemesi, sayfaDuzeni } from "./isleme.js";
import { drawText } from "./yazi.js";
import { osmanlicaya } from "./ceviri.js";

const cv = $("#cv"), ctx = cv.getContext("2d"), st = $("#st");
const hepsi = s => document.querySelectorAll(s);
const basili = (s, f) => hepsi(s).forEach(b => b.setAttribute("aria-pressed", String(!!f(b))));
const secenekler = (sel, adlar, ilk) => { $(sel).innerHTML = (ilk || "") + adlar.map(k => `<option value="${esc(k)}">${esc(k)}</option>`).join(""); };

/* --- kontroller --- */
secenekler("#ink", Object.keys(MUREKKEPLER));
secenekler("#tz", Object.keys(TEZHIPLER));
secenekler("#kagit", Object.keys(KAGITLAR));
secenekler("#kRenk", Object.keys(MUREKKEPLER), `<option value="">Metinle aynı</option>`);

$("#kats").innerHTML = KATEGORILER.map(k => `<button class="chip" data-k="${esc(k)}">${esc(k)}</button>`).join("");
let seciliPreset = -1;
const presetChips = () => {
  basili("#kats .chip", b => b.dataset.k === S.kat);
  $("#presets").innerHTML = PRESETS.map((p, i) => p[0] === S.kat
    ? `<button class="chip" data-i="${i}" aria-pressed="${i === seciliPreset}">${esc(p[1])}</button>` : "").join("");
  $("#kaynak").textContent = seciliPreset >= 0 && PRESETS[seciliPreset][3] ? "Kaynak: " + PRESETS[seciliPreset][3] : "";
};
seciliPreset = PRESETS.findIndex(p => p[2] === S.txt);
if (seciliPreset >= 0) S.kat = PRESETS[seciliPreset][0];
presetChips();

const palChips = () => {
  $("#pals").innerHTML = Object.keys(PALS).map(k =>
    `<button class="chip" data-p="${esc(k)}" aria-pressed="${k === S.pal}"><span class="sw">${PALS[k].slice(1, 5).map(c => `<i style="background:${c}"></i>`).join("")}</span>${esc(k)}</button>`).join("");
};
palChips();

const ALANLAR = [["#font", "font"], ["#ink", "ink"], ["#pat", "pat"], ["#frm", "frm"], ["#tz", "tz"], ["#kagit", "kagit"], ["#isleme", "isleme"]];
for (const [id, k] of ALANLAR) $(id).value = S[k];
$("#txt").value = S.txt; $("#hrk").checked = S.hrk; $("#sig").value = S.sig;
$("#size").value = S.size; $("#sizeV").textContent = "%" + S.size;
const durumlar = () => {
  basili("#oris .chip", b => b.dataset.o === S.ori);
  basili("#duzen .chip", b => b.dataset.d === S.duzen);
  basili("#sayfa .chip", b => b.dataset.s === S.sayfa);
  $("#yaslaBtn").setAttribute("aria-pressed", String(S.yasla));
};
durumlar();

/* --- çizim --- */
let kelimeListesi = [], hazirDosya = null, cizimNo = 0;
async function draw() {
  const no = ++cizimNo;
  const [W, H] = SIZES[S.ori];
  if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
  st.textContent = "Ebru atılıyor…";
  hazirDosya = null;
  await new Promise(r => setTimeout(r, 20)); // durum yazısı görünsün; rAF arka plan sekmesinde hiç çalışmayabilir

  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(makeEbru(W, H, S), 0, 0, W, H);
  const A = drawFrame(ctx, W, H, S);
  zeminIslemesi(ctx, A, S);
  const kutular = sayfaDuzeni(ctx, A, S);
  A.kosebentler();
  kelimeListesi = await drawText(ctx, S, A, kutular);
  kelimeChips();

  st.textContent = `${W}×${H} piksel · ${S.font} · ${S.pal} ebru`;
  // Kaydet'e basıldığında beklemeden paylaşılabilsin diye PNG dosyası şimdiden hazırlanır.
  cv.toBlob(b => { if (b && no === cizimNo) hazirDosya = new File([b], "nesih-levha.png", { type: "image/png" }); }, "image/png");
}

let tm;
const redraw = () => { save(); clearTimeout(tm); tm = setTimeout(draw, 120); };

$("#txt").addEventListener("input", e => { S.txt = e.target.value; seciliPreset = -1; presetChips(); redraw(); });
for (const [id, k] of ALANLAR) $(id).addEventListener("change", e => { S[k] = e.target.value; redraw(); });
$("#sig").addEventListener("input", e => { S.sig = e.target.value; redraw(); });
const chipGrubu = (id, attr, alan) => $(id).addEventListener("click", e => {
  const b = e.target.closest(".chip"); if (!b) return; S[alan] = b.dataset[attr]; durumlar(); redraw();
});
chipGrubu("#oris", "o", "ori"); chipGrubu("#duzen", "d", "duzen"); chipGrubu("#sayfa", "s", "sayfa");
$("#yaslaBtn").addEventListener("click", () => { S.yasla = !S.yasla; durumlar(); redraw(); });
$("#size").addEventListener("input", e => { S.size = +e.target.value; $("#sizeV").textContent = "%" + S.size; redraw(); });
$("#hrk").addEventListener("change", e => { S.hrk = e.target.checked; redraw(); });
$("#kats").addEventListener("click", e => { const b = e.target.closest(".chip"); if (!b) return; S.kat = b.dataset.k; presetChips(); save(); });
$("#presets").addEventListener("click", e => {
  const b = e.target.closest(".chip"); if (!b) return;
  seciliPreset = +b.dataset.i; S.txt = PRESETS[seciliPreset][2]; $("#txt").value = S.txt; S.kelime = {}; secili = -1;
  presetChips(); redraw();
});
$("#pals").addEventListener("click", e => { const b = e.target.closest(".chip"); if (!b) return; S.pal = b.dataset.p; palChips(); redraw(); });
$("#newEbru").addEventListener("click", () => { S.seed = Math.floor(Math.random() * 1e6); redraw(); });

/* --- kelime ince ayarı --- */
let secili = -1;
const AYARLAR = [["#kBoy", "boy", 100, v => "%" + v], ["#kDy", "dy", 0, v => v], ["#kDx", "dx", 0, v => v], ["#kDon", "don", 0, v => v + "°"]];
function kelimeChips() {
  if (secili >= kelimeListesi.length) secili = -1;
  $("#kelimeler").innerHTML = kelimeListesi.map((k, i) => {
    const a = S.kelime[i], ayarli = a && a.k === k;
    return `<button class="chip" data-i="${i}" aria-pressed="${i === secili}">${esc(k)}${ayarli ? " •" : ""}</button>`;
  }).join("") || `<span class="hint">Metin yok.</span>`;
  const ac = secili >= 0;
  $("#kAyar").hidden = !ac;
  if (!ac) return;
  const a = S.kelime[secili] && S.kelime[secili].k === kelimeListesi[secili] ? S.kelime[secili] : {};
  for (const [id, k, vars, fmt] of AYARLAR) { const v = a[k] ?? vars; $(id).value = v; $(id + "V").textContent = fmt(v); }
  $("#kRenk").value = a.renk || "";
}
$("#kelimeler").addEventListener("click", e => { const b = e.target.closest(".chip"); if (!b) return; secili = +b.dataset.i === secili ? -1 : +b.dataset.i; kelimeChips(); });
const ayarYaz = (alan, deger) => {
  if (secili < 0) return;
  const k = kelimeListesi[secili];
  const a = S.kelime[secili] && S.kelime[secili].k === k ? S.kelime[secili] : { k };
  a[alan] = deger; S.kelime[secili] = a; redraw();
};
for (const [id, k, , fmt] of AYARLAR)
  $(id).addEventListener("input", e => { $(id + "V").textContent = fmt(+e.target.value); ayarYaz(k, +e.target.value); });
$("#kRenk").addEventListener("change", e => ayarYaz("renk", e.target.value));
$("#kSifirla").addEventListener("click", () => { if (secili >= 0) { delete S.kelime[secili]; redraw(); } });
$("#kHepsi").addEventListener("click", () => { S.kelime = {}; secili = -1; redraw(); });

/* --- kaydetme ---
   Telefonda paylaşma menüsü yalnızca dokunma anında açılabilir; dosya bu yüzden her çizimden sonra hazırlanır.
   Telefonda "PNG olarak kaydet" tam ekran bir pencere açar: Paylaş (Fotoğraflara kaydet), Dosya olarak indir,
   ya da görsele uzun basıp kaydetme. Her düğme yeni bir dokunuş olduğundan tekrar tekrar çalışır. */
const pngDosyasi = () => {
  if (hazirDosya) return hazirDosya;
  const veri = atob(cv.toDataURL("image/png").split(",")[1]);
  const baytlar = new Uint8Array(veri.length);
  for (let i = 0; i < veri.length; i++) baytlar[i] = veri.charCodeAt(i);
  return (hazirDosya = new File([baytlar], "nesih-levha.png", { type: "image/png" }));
};
const ov = $("#ov"), ovYazi = $("#ovYazi");
const UZUN_BAS = "Ya da görsele uzun basıp “Fotoğraflara ekle / Resmi kaydet”i seçin.";
const paylasilir = () => { try { return !!navigator.canShare?.({ files: [pngDosyasi()] }); } catch (e) { return false; } };
const tamBoyAc = () => {
  $("#ovImg").src = cv.toDataURL("image/png");
  ovYazi.textContent = matchMedia("(pointer:coarse)").matches ? UZUN_BAS : "Sağ tıklayıp “Resmi farklı kaydet” de diyebilirsiniz.";
  $("#ovPaylas").hidden = !paylasilir();
  ov.classList.add("on");
};
const kapat = () => ov.classList.remove("on");
ov.addEventListener("click", e => { if (e.target === ov) kapat(); });   // yalnızca boş alana dokununca kapanır
$("#ovKapat").addEventListener("click", kapat);
const indir = () => {
  const a = document.createElement("a"); a.href = URL.createObjectURL(pngDosyasi()); a.download = "nesih-levha.png";
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
};
$("#ovIndir").addEventListener("click", () => { indir(); ovYazi.textContent = "İndirme başlatıldı. Açılmadıysa görsele uzun basın."; });
$("#ovPaylas").addEventListener("click", () => {
  navigator.share({ files: [pngDosyasi()], title: "Nesih levha" })
    .then(() => { ovYazi.textContent = "Kaydedildi / paylaşıldı."; })
    .catch(e => { ovYazi.textContent = e.name === "AbortError" ? UZUN_BAS : "Paylaşım açılamadı. " + UZUN_BAS; });
});

let dls = null;
$("#dl").addEventListener("click", () => {
  if (dls) {
    dls.save({ filename: "nesih-levha.png", data: pngDosyasi() })
      .then(() => { st.textContent = "Levha kaydedildi."; })
      .catch(() => { st.textContent = "Kaydedilmedi; “Görseli tam boy aç” ile de kaydedebilirsiniz."; });
    return;
  }
  if (matchMedia("(pointer:coarse)").matches) { tamBoyAc(); return; }   // telefon: kaydetme penceresi
  indir(); st.textContent = "Levha indirildi.";
});
$("#open").addEventListener("click", tamBoyAc);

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
  S.txt = out; $("#txt").value = out; seciliPreset = -1; S.kelime = {};
  presetChips(); redraw();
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
const SURUM = "v7";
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
