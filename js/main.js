/* Levhayı birleştirir ve arayüz kontrollerini bağlar */
import { $, KATEGORILER, PRESETS, PALS, TEZHIPLER, KAGITLAR, MUREKKEPLER, BOYALAR, SIZES, S, save, esc } from "./state.js";
import { makeEbru } from "./ebru.js";
import { drawFrame } from "./tezhip.js";
import { zeminIslemesi, sayfaDuzeni, varakSusu } from "./isleme.js";
import { drawText } from "./yazi.js";
import { osmanlicaya } from "./ceviri.js";

const cv = $("#cv"), ctx = cv.getContext("2d"), st = $("#st");
const hepsi = s => document.querySelectorAll(s);
const basili = (s, f) => hepsi(s).forEach(b => b.setAttribute("aria-pressed", String(!!f(b))));
const secenekler = (sel, adlar, ilk) => { $(sel).innerHTML = (ilk || "") + adlar.map(k => `<option value="${esc(k)}">${esc(k)}</option>`).join(""); };

/* --- kontroller --- */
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

/* mürekkep ve tezhip renkleri: renk örnekli düğmeler */
const MADEN_RENK = { altin: "linear-gradient(135deg,#8a6a1f,#f3dc8a 50%,#94701f)", sim: "linear-gradient(135deg,#7d8389,#f6f7f8 50%,#868c93)" };
const inkChips = () => {
  $("#inkler").innerHTML = Object.entries(MUREKKEPLER).map(([ad, v]) =>
    `<button class="chip" data-v="${esc(ad)}" aria-pressed="${ad === S.ink}"><span class="sw"><i style="background:${MADEN_RENK[v] || v};width:16px"></i></span>${esc(ad)}</button>`).join("");
};
const tzChips = () => {
  $("#tezhipler").innerHTML = Object.entries(TEZHIPLER).map(([ad, t]) =>
    `<button class="chip" data-v="${esc(ad)}" aria-pressed="${ad === S.tz}"><span class="sw"><i style="background:${t.zemin}"></i><i style="background:${MADEN_RENK[t.maden]}"></i>${(t.renkler || []).slice(0, 2).map(c => `<i style="background:${c}"></i>`).join("")}</span>${esc(ad)}</button>`).join("");
};
inkChips(); tzChips();
$("#inkler").addEventListener("click", e => { const b = e.target.closest(".chip"); if (!b) return; S.ink = b.dataset.v; inkChips(); redraw(); });
$("#tezhipler").addEventListener("click", e => { const b = e.target.closest(".chip"); if (!b) return; S.tz = b.dataset.v; tzChips(); redraw(); });

const ALANLAR = [["#font", "font"], ["#pat", "pat"], ["#kagit", "kagit"], ["#isleme", "isleme"]];
for (const [id, k] of ALANLAR) $(id).value = S[k];
$("#txt").value = S.txt; $("#hrk").checked = S.hrk; $("#sig").value = S.sig;
$("#size").value = S.size; $("#sizeV").textContent = "%" + S.size;
const durumlar = () => {
  basili("#oris .chip", b => b.dataset.o === S.ori);
  $("#telefonIpucu").hidden = S.ori !== "telefon";
  basili("#duzen .chip", b => b.dataset.d === S.duzen);
  basili("#sayfa .chip", b => b.dataset.s === S.sayfa);
  $("#yaslaBtn").setAttribute("aria-pressed", String(S.yasla));
  $("#cetvelBtn").setAttribute("aria-pressed", String(!!S.cetvel));
  basili("#maden .chip", b => b.dataset.m === S.ozelTz.maden);
  basili("#parca .chip", b => S[b.dataset.k] !== false && !!S[b.dataset.k]);
  basili("#tigTur .chip", b => b.dataset.t === (S.tigTur || "klasik"));
};
durumlar();

/* --- özel renkler: renk kutuları, × ile silme, "+ Renk ekle" her basışta başka bir boya --- */
let boyaSirasi = 0;
function yeniRenk(dizi) {
  const var_ = new Set(dizi.map(c => c.toLowerCase()));
  for (let i = 0; i < BOYALAR.length; i++) {
    const c = BOYALAR[(boyaSirasi + i) % BOYALAR.length];
    if (!var_.has(c)) { boyaSirasi += i + 1; return c; }
  }
  // hepsi kullanıldıysa rastgele, doygunluğu orta bir ton
  const h = Math.floor(Math.random() * 360), s = 45 + Math.random() * 30, l = 30 + Math.random() * 35;
  const f = n => { const k = (n + h / 30) % 12, a = s / 100 * Math.min(l / 100, 1 - l / 100); return Math.round(255 * (l / 100 - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, "0"); };
  return "#" + f(0) + f(8) + f(4);
}
function renkEditoru(kap, al, ver, enAz, zeminAdi, degisti) {
  const ciz = () => {
    const d = al();
    $(kap).innerHTML = d.map((c, i) =>
      `<span class="renk${i ? "" : " zemin"}"><input type="color" value="${c}" data-i="${i}" aria-label="${i ? "Renk " + i : zeminAdi}">${i && d.length > enAz ? `<button data-sil="${i}" aria-label="Rengi sil">×</button>` : ""}</span>`).join("")
      + `<button class="ekle">+ Renk ekle</button>`;
  };
  $(kap).addEventListener("input", e => { if (e.target.dataset.i == null) return; const d = al(); d[+e.target.dataset.i] = e.target.value; ver(d); degisti(); });
  $(kap).addEventListener("click", e => {
    const d = al();
    if (e.target.dataset.sil) { d.splice(+e.target.dataset.sil, 1); ver(d); ciz(); degisti(); }
    else if (e.target.classList.contains("ekle")) { if (d.length >= 12) return; d.push(yeniRenk(d)); ver(d); ciz(); degisti(); }
  });
  ciz();
  return ciz;
}
renkEditoru("#ozelPal", () => S.ozelPal, d => { S.ozelPal.splice(0, S.ozelPal.length, ...d); }, 2, "Zemin",
  () => { S.pal = "Özel"; palChips(); redraw(); });
renkEditoru("#ozelTz", () => [S.ozelTz.zemin, ...S.ozelTz.renkler], d => { S.ozelTz.zemin = d[0]; S.ozelTz.renkler = d.slice(1); }, 1, "Bordür zemini",
  () => { S.tz = "Özel"; tzChips(); redraw(); });
$("#maden").addEventListener("click", e => {
  const b = e.target.closest(".chip"); if (!b) return;
  S.ozelTz.maden = b.dataset.m; S.tz = "Özel"; tzChips(); durumlar(); redraw();
});

/* eski sürümde yüklenen yazı tipi seçili kaldıysa Amiri'ye dön */
if (![...$("#font").options].some(o => o.value === S.font)) { S.font = "Amiri"; $("#font").value = "Amiri"; }

/* --- yüzen küçük önizleme: ayarlar arasında aşağı inince levha köşede görünür --- */
const mini = $("#mini"), miniCv = $("#miniCv"), ortam = $("#ortam");
const miniGuncelle = () => {
  const w = 300, h = Math.round(300 * cv.height / cv.width);
  if (miniCv.width !== w || miniCv.height !== h) { miniCv.width = w; miniCv.height = h; }
  const c = miniCv.getContext("2d"); c.imageSmoothingQuality = "high"; c.drawImage(cv, 0, 0, w, h);
  // levhanın arkasındaki renkli ışık: levhanın ebrusunun (ebru kapalıysa levhanın) küçük, bulanık bir kopyası;
  // dikey levhanın yanlarındaki boşluğu levhanın kendi renkleriyle doldurur
  const ow = 30, oh = Math.round(30 * cv.height / cv.width);
  if (ortam.width !== ow || ortam.height !== oh) { ortam.width = ow; ortam.height = oh; }
  ortam.getContext("2d").drawImage(sonEbru || cv, 0, 0, ow, oh);
  // geniş ekranda levha sütunu levhanın kendi oranına göre daralır
  cv.style.setProperty("--oran", (cv.height / cv.width).toFixed(4));
};
if ("IntersectionObserver" in window)
  new IntersectionObserver(([g]) => { mini.hidden = g.intersectionRatio > .25; if (mini.hidden) mini.classList.remove("buyuk"); }, { threshold: [0, .25, .5] }).observe(cv);
miniCv.addEventListener("click", () => mini.classList.toggle("buyuk"));
$("#miniUst").addEventListener("click", () => { mini.classList.remove("buyuk"); cv.scrollIntoView({ behavior: "smooth", block: "start" }); });

/* --- ayar bölümleri (sekmeler): dar ekranda levha üstte sabit kalır, sekmeler onun hemen altına yapışır --- */
const sahne = $(".stage"), sekmeKutusu = $("#sekmeler"), sekmeler = [...hepsi("#sekmeler [role=tab]")];
const sahneBoyu = () => document.documentElement.style.setProperty("--sahne-h", (getComputedStyle(sahne).position === "sticky" && innerWidth < 900 ? sahne.offsetHeight : 0) + "px");
if ("ResizeObserver" in window) new ResizeObserver(sahneBoyu).observe(sahne);
addEventListener("resize", sahneBoyu); sahneBoyu();
function bolumAc(t, odak) {
  for (const s of sekmeler) {
    const on = s === t;
    s.setAttribute("aria-selected", String(on)); s.tabIndex = on ? 0 : -1;
    $("#" + s.getAttribute("aria-controls")).hidden = !on;
  }
  if (odak) t.focus();
  try { sessionStorage.setItem("nesihBolum", t.id); } catch (e) {}
  // sekmeler yapışık durumdaysa yeni bölümün başına dön
  const ust = $(".ctl").getBoundingClientRect().top + scrollY - (parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--sahne-h")) || 0) - 12;
  if (scrollY > ust) scrollTo({ top: ust });
}
sekmeKutusu.addEventListener("click", e => { const t = e.target.closest("[role=tab]"); if (t) bolumAc(t); });
sekmeKutusu.addEventListener("keydown", e => {
  const i = sekmeler.indexOf(document.activeElement); if (i < 0) return;
  const n = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: sekmeler.length - 1 }[e.key];
  if (n == null) return;
  e.preventDefault(); bolumAc(sekmeler[(n + sekmeler.length) % sekmeler.length], true);
});
{ let ilk = null; try { ilk = sessionStorage.getItem("nesihBolum"); } catch (e) {}
  const t = sekmeler.find(s => s.id === ilk); if (t) bolumAc(t); }

/* --- çizim --- */
let kelimeListesi = [], hazirDosya = null, cizimNo = 0, sonEbru = null;
/* Levhayı verilen tuvale çizer. K: büyütme (önizleme 1, kaydetme 2), bolen: ebru inceliği.
   Ebru arka planda hesaplanır; beklerken eski levha ekranda kalır. gecerli() yanlış dönerse
   (bu arada başka bir ayar değiştiyse) çizim yapılmaz ve null döner. */
async function cizim(c, K, bolen, gecerli = () => true) {
  const [W0, H0] = SIZES[S.ori], W = W0 * K, H = H0 * K;
  let ebru = null;
  if (S.ebru !== false) {
    ebru = await makeEbru(W, H, S, bolen);
    if (!ebru || !gecerli()) return null;
  }
  if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
  const x = c.getContext("2d");
  x.imageSmoothingEnabled = true; x.imageSmoothingQuality = "high";
  if (ebru) x.drawImage(ebru, 0, 0, W, H); else x.clearRect(0, 0, W, H);
  if (c === cv) sonEbru = ebru;
  const A = drawFrame(x, W, H, S);
  zeminIslemesi(x, A, S);
  varakSusu(x, A, S);
  const kutular = sayfaDuzeni(x, A, S);
  A.kosebentler();
  return drawText(x, S, A, kutular);
}
const KAYIT_K = 2;
async function draw() {
  const no = ++cizimNo;
  hazirDosya = null; yuksek = null;
  // ebru önbellekte değilse hesaplanırken bilgi ver (bir an sonra; hızlı biten çizimlerde yanıp sönmesin)
  const bilgi = setTimeout(() => { if (no === cizimNo) st.textContent = "Ebru atılıyor…"; }, 150);
  const sonuc = await cizim(cv, 1, 3, () => no === cizimNo);
  clearTimeout(bilgi);
  if (sonuc === null || no !== cizimNo) return;   // bu arada yeni bir ayar geldi
  kelimeListesi = sonuc;
  kelimeChips();
  miniGuncelle();
  const [W, H] = SIZES[S.ori];
  st.textContent = `Kaydedilecek görsel: ${W * KAYIT_K}×${H * KAYIT_K} piksel · ${S.font}`;
  // kullanıcı bir süre dokunmazsa kaydetme dosyasını sessizce hazırla (ebru arka planda; ana iş parçacığı ~0,1 sn)
  clearTimeout(onHazirlik);
  onHazirlik = setTimeout(() => { if (no === cizimNo) dosyaHazir(); }, 1500);
}
let onHazirlik;
/* Yüksek çözünürlüklü PNG yalnızca Kaydet ya da Tam boy istenince hazırlanır (eskiden her ayardan sonra
   hazırlanıyordu ve telefonda arayüzü saniyelerce donduruyordu). İki kat büyük, ebru daha ince hesaplanmış. */
let yuksek = null;   // { no, p }: o anki levhanın hazırlanmakta olan dosyası
function dosyaHazir() {
  if (hazirDosya) return Promise.resolve(hazirDosya);
  if (yuksek && yuksek.no === cizimNo) return yuksek.p;
  const no = cizimNo;
  const p = (async () => {
    const buyuk = document.createElement("canvas");
    const r = await cizim(buyuk, KAYIT_K, 2, () => no === cizimNo);
    if (r === null || no !== cizimNo) { if (yuksek && yuksek.no === no) yuksek = null; return dosyaHazir(); }   // ayar değişti: yeniden
    const b = await new Promise(ok => buyuk.toBlob(ok, "image/png"));
    const dosya = new File([b], "nesih-levha.png", { type: "image/png" });
    if (no === cizimNo) hazirDosya = dosya;
    return dosya;
  })();
  yuksek = { no, p };
  return p;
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
$("#tigTur").addEventListener("click", e => { const b = e.target.closest(".chip"); if (!b) return; S.tigTur = b.dataset.t; if (!S.tig) S.tig = true; durumlar(); redraw(); });
$("#parca").addEventListener("click", e => { const b = e.target.closest(".chip"); if (!b) return; S[b.dataset.k] = !S[b.dataset.k]; durumlar(); redraw(); });
$("#cetvelBtn").addEventListener("click", () => { S.cetvel = !S.cetvel; durumlar(); redraw(); });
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
const ov = $("#ov"), ovYazi = $("#ovYazi");
const UZUN_BAS = "Ya da görsele uzun basıp “Fotoğraflara ekle / Resmi kaydet”i seçin.";
let ovUrl = null;
/* Kaydetme penceresi: önce önizleme görünür, yüksek çözünürlüklü görsel hazır olunca onunla değişir */
const tamBoyAc = async () => {
  $("#ovImg").src = cv.toDataURL("image/png");
  if (!ov.classList.contains("on")) oncekiOdak = document.activeElement;
  ov.classList.add("on"); $("#ovKapat").focus();
  for (const b of ["#ovPaylas", "#ovIndir"]) $(b).disabled = true;
  ovYazi.textContent = "Yüksek çözünürlüklü görsel hazırlanıyor…";
  const dosya = await dosyaHazir();
  if (ovUrl) URL.revokeObjectURL(ovUrl);
  ovUrl = URL.createObjectURL(dosya); $("#ovImg").src = ovUrl;
  let paylas = false; try { paylas = !!navigator.canShare?.({ files: [dosya] }); } catch (e) {}
  $("#ovPaylas").hidden = !paylas;
  for (const b of ["#ovPaylas", "#ovIndir"]) $(b).disabled = false;
  ovYazi.textContent = matchMedia("(pointer:coarse)").matches ? UZUN_BAS : "Sağ tıklayıp “Resmi farklı kaydet” de diyebilirsiniz.";
};
let oncekiOdak = null;
const kapat = () => { if (!ov.classList.contains("on")) return; ov.classList.remove("on"); oncekiOdak?.focus?.(); };
ov.addEventListener("click", e => { if (e.target === ov) kapat(); });   // yalnızca boş alana dokununca kapanır
$("#ovKapat").addEventListener("click", kapat);
addEventListener("keydown", e => { if (e.key === "Escape") kapat(); });
const indir = dosya => {
  const a = document.createElement("a"); a.href = URL.createObjectURL(dosya); a.download = "nesih-levha.png";
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
};
$("#ovIndir").addEventListener("click", () => { if (!hazirDosya) return; indir(hazirDosya); ovYazi.textContent = "İndirme başlatıldı. Açılmadıysa görsele uzun basın."; });
$("#ovPaylas").addEventListener("click", () => {
  if (!hazirDosya) return;
  navigator.share({ files: [hazirDosya], title: "Nesih levha" })
    .then(() => { ovYazi.textContent = "Kaydedildi / paylaşıldı."; })
    .catch(e => { ovYazi.textContent = e.name === "AbortError" ? UZUN_BAS : "Paylaşım açılamadı. " + UZUN_BAS; });
});

let dls = null;
$("#dl").addEventListener("click", async () => {
  if (matchMedia("(pointer:coarse)").matches && !dls) { tamBoyAc(); return; }   // telefon: kaydetme penceresi
  if (!hazirDosya) st.textContent = "Yüksek çözünürlüklü görsel hazırlanıyor…";
  const dosya = await dosyaHazir();
  if (dls) {
    dls.save({ filename: "nesih-levha.png", data: dosya })
      .then(() => { st.textContent = "Levha kaydedildi."; })
      .catch(() => { st.textContent = "Kaydedilmedi; “Görseli tam boy aç” ile de kaydedebilirsiniz."; });
    return;
  }
  indir(dosya); st.textContent = "Levha indirildi.";
});
$("#open").addEventListener("click", tamBoyAc);
cv.addEventListener("click", tamBoyAc);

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
const SURUM = "v14";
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
