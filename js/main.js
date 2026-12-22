/* Levhayı birleştirir ve arayüz kontrollerini bağlar */
import { $, KATEGORILER, PRESETS, PALS, TEZHIPLER, KAGITLAR, MUREKKEPLER, BOYALAR, SIZES, S, save, esc } from "./state.js";
import { makeEbru } from "./ebru.js";
import { drawFrame } from "./tezhip.js";
import { zeminIslemesi, sayfaDuzeni, varakSusu } from "./isleme.js";
import { drawText, yaziFontlari } from "./yazi.js";
import { osmanlicaya } from "./ceviri.js";
import { SURE_ADLARI, HAZIR_AYETLER, AZAMI_AYET, kuranYukle, kuranHazir, ayetSayisi, kuranEki, ayetAra } from "./kuran.js";
import { HADISLER } from "./hadis.js";
import { MESAJ_KATEGORILERI, MESAJLAR, BASLIK_FONTLARI, METIN_FONTLARI, BASLIK_RENKLERI, KART_TEMALARI, kartCiz, mesajYaz, mesajFontlariniYukle, levhaRenkleri } from "./mesaj.js";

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
/* hat levhası ya da mesaj kartı: her birinin kendi biçimi ve yazı boyu var */
function mesajMi() { return S.mod === "mesaj"; }
function oriAl() { return mesajMi() ? S.mOri : S.ori; }
function boyAlani() { return mesajMi() ? "mBoy" : "size"; }
$("#size").value = S[boyAlani()]; $("#sizeV").textContent = "%" + S[boyAlani()];
const durumlar = () => {
  basili("#oris .chip", b => b.dataset.o === oriAl());
  $("#telefonIpucu").hidden = oriAl() !== "telefon";
  basili("#duzen .chip", b => b.dataset.d === S.duzen);
  basili("#sayfa .chip", b => b.dataset.s === (mesajMi() && S.sayfa === "kita" ? "duz" : S.sayfa));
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
  const gorunen = sekmeler.filter(s => s.offsetParent !== null);   // mesaj kartında Kelime sekmesi yok
  const i = gorunen.indexOf(document.activeElement); if (i < 0) return;
  const n = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: gorunen.length - 1 }[e.key];
  if (n == null) return;
  e.preventDefault(); bolumAc(gorunen[(n + gorunen.length) % gorunen.length], true);
});
{ let ilk = null; try { ilk = sessionStorage.getItem("nesihBolum"); } catch (e) {}
  const t = sekmeler.find(s => s.id === ilk); if (t) bolumAc(t); }

/* --- mesaj kartı (kandil ve cuma mesajları) --- */
secenekler("#mBasFont", Object.keys(BASLIK_FONTLARI)); secenekler("#mMetFont", Object.keys(METIN_FONTLARI));
if (!BASLIK_FONTLARI[S.mBasFont]) S.mBasFont = "Great Vibes";
if (!METIN_FONTLARI[S.mMetFont]) S.mMetFont = "Cormorant Garamond";
$("#mBasFont").value = S.mBasFont; $("#mMetFont").value = S.mMetFont;
for (const k of ["mBasFont", "mMetFont"]) $("#" + k).addEventListener("change", e => { S[k] = e.target.value; redraw(); });
for (const k of ["mBaslik", "mMetin", "mImza"]) {
  $("#" + k).value = S[k];
  $("#" + k).addEventListener("input", e => { S[k] = e.target.value; mHazirCiz(); redraw(); });
}
$("#mKats").innerHTML = MESAJ_KATEGORILERI.map(k => `<button class="chip" data-k="${esc(k)}">${esc(k)}</button>`).join("");
const kisalt = t => t.length > 46 ? t.slice(0, 44).replace(/\s+\S*$/, "") + "…" : t;
function mHazirCiz() {
  basili("#mKats .chip", b => b.dataset.k === S.mKat);
  $("#mHazir").innerHTML = MESAJLAR.map((m, i) => m[0] === S.mKat
    ? `<button class="chip uzun" data-i="${i}" aria-pressed="${m[1] === S.mBaslik && m[2] === S.mMetin}">${esc(kisalt(m[2]))}</button>` : "").join("");
}
mHazirCiz();
$("#mKats").addEventListener("click", e => { const b = e.target.closest(".chip"); if (!b) return; S.mKat = b.dataset.k; mHazirCiz(); save(); });
$("#mHazir").addEventListener("click", e => {
  const b = e.target.closest(".chip"); if (!b) return;
  const m = MESAJLAR[+b.dataset.i]; S.mBaslik = m[1]; S.mMetin = m[2];
  $("#mBaslik").value = m[1]; $("#mMetin").value = m[2]; mHazirCiz(); redraw();
});
$("#mTema").innerHTML = Object.entries(KART_TEMALARI).map(([ad, k]) =>
  `<button class="chip" data-v="${esc(ad)}"><span class="sw"><i style="background:linear-gradient(${k.zemin[0]},${k.zemin[1]});width:22px"></i></span>${esc(ad)}</button>`).join("");
$("#mBasRenk").innerHTML = Object.entries(BASLIK_RENKLERI).map(([ad, v]) =>
  `<button class="chip" data-v="${esc(ad)}">${v === "oto" ? "" : `<span class="sw"><i style="background:${v === "altin" ? MADEN_RENK.altin : v};width:16px"></i></span>`}${esc(ad)}</button>`).join("");
const M_SECIMLER = [["#mIbare", "mIbare"], ["#mGorunum", "mGorunum"], ["#mMotif", "mMotif"], ["#mTema", "mTema"], ["#mBasRenk", "mBasRenk"]];
function mDurum() {
  for (const [id, alan] of M_SECIMLER) basili(id + " .chip", b => b.dataset.v === S[alan]);
  document.body.dataset.gorunum = S.mGorunum;
}
for (const [id, alan] of M_SECIMLER) $(id).addEventListener("click", e => { const b = e.target.closest(".chip"); if (!b) return; S[alan] = b.dataset.v; mDurum(); redraw(); });

/* mod geçişi: hat levhası ya da mesaj kartı */
function modUygula() {
  document.body.dataset.mod = S.mod;
  basili("#mod .chip", b => b.dataset.m === S.mod);
  $("#size").value = S[boyAlani()]; $("#sizeV").textContent = "%" + S[boyAlani()];
  if (mesajMi() && $("#t-kelime").getAttribute("aria-selected") === "true") bolumAc($("#t-metin"));
  mDurum(); durumlar();
}
$("#mod").addEventListener("click", e => { const b = e.target.closest(".chip"); if (!b || S.mod === b.dataset.m) return; S.mod = b.dataset.m; modUygula(); redraw(); });
modUygula();

/* --- metnin kaynağı: kendi metni, Kur'an-ı Kerim ya da hadis --- */
$("#sure").innerHTML = SURE_ADLARI.map((a, i) => `<option value="${i + 1}">${i + 1}. ${esc(a)}</option>`).join("");
$("#hazirAyet").innerHTML = HAZIR_AYETLER.map((h, i) => `<button class="chip" data-i="${i}">${esc(h[0])}</button>`).join("");
$("#hadisler").innerHTML = HADISLER.map((h, i) => `<button class="chip uzun" data-i="${i}">${esc(kisalt(h.tr))}</button>`).join("");
const numaralar = (a, b) => { let h = ""; for (let i = a; i <= b; i++) h += `<option value="${i}">${i}</option>`; return h; };
function ayetSecenekleri() {
  const n = ayetSayisi(S.sure);
  if (!n) return;
  S.a1 = Math.min(S.a1, n); S.a2 = Math.min(Math.max(S.a2, S.a1), n, S.a1 + AZAMI_AYET - 1);
  $("#a1").innerHTML = numaralar(1, n); $("#a2").innerHTML = numaralar(S.a1, Math.min(n, S.a1 + AZAMI_AYET - 1));
  $("#a1").value = S.a1; $("#a2").value = S.a2;
  $("#kuranDurum").textContent = `${SURE_ADLARI[S.sure - 1]} Sûresi ${n} ayettir. Bir levhaya en çok ${AZAMI_AYET} ayet yazılır.`;
}
function kaynakDurum() {
  document.body.dataset.kaynak = S.kaynak;
  basili("#kaynakSec .chip", b => b.dataset.k === S.kaynak);
  $("#sure").value = S.sure;
  basili("#mealSec .chip", b => b.dataset.v === S.meal);
  basili("#durakSec .chip", b => b.dataset.v === S.durak);
  $("#besmeleBtn").setAttribute("aria-pressed", String(S.besmele));
  $("#hadisTrBtn").setAttribute("aria-pressed", String(S.hadisTr));
  basili("#hazirAyet .chip", b => { const h = HAZIR_AYETLER[+b.dataset.i]; return h[1] === S.sure && h[2] === S.a1 && h[3] === S.a2; });
  basili("#hadisler .chip", b => +b.dataset.i === S.hadis);
  ayetSecenekleri();
}
const kuranHazirla = () => kuranHazir() ? Promise.resolve() : kuranYukle().then(kaynakDurum)
  .catch(() => { $("#kuranDurum").textContent = "Kur'an metni yüklenemedi. Sayfayı yenileyip tekrar deneyin."; });
/* metin değişince kelime ayarları sıfırlanır (kelime sırasına bağlıdırlar) */
const kaynakDegisti = () => { S.kelime = {}; secili = -1; kaynakDurum(); redraw(); };
$("#kaynakSec").addEventListener("click", e => {
  const b = e.target.closest(".chip"); if (!b || b.dataset.k === S.kaynak) return;
  S.kaynak = b.dataset.k; if (S.kaynak === "kuran") kuranHazirla(); kaynakDegisti();
});
$("#sure").addEventListener("change", e => {
  S.sure = +e.target.value; const n = ayetSayisi(S.sure);
  S.a1 = 1; S.a2 = n && n <= AZAMI_AYET ? n : 5; kaynakDegisti();
});
$("#a1").addEventListener("change", e => { S.a1 = +e.target.value; if (S.a2 < S.a1 || S.a2 >= S.a1 + AZAMI_AYET) S.a2 = S.a1; kaynakDegisti(); });
$("#a2").addEventListener("change", e => { S.a2 = +e.target.value; kaynakDegisti(); });
$("#hazirAyet").addEventListener("click", e => {
  const b = e.target.closest(".chip"); if (!b) return;
  const h = HAZIR_AYETLER[+b.dataset.i]; S.sure = h[1]; S.a1 = h[2]; S.a2 = h[3]; kaynakDegisti();
});
$("#besmeleBtn").addEventListener("click", () => { S.besmele = !S.besmele; kaynakDegisti(); });
$("#hadisTrBtn").addEventListener("click", () => { S.hadisTr = !S.hadisTr; kaynakDurum(); redraw(); });
$("#mealSec").addEventListener("click", e => { const b = e.target.closest(".chip"); if (!b) return; S.meal = b.dataset.v; kaynakDurum(); redraw(); });
$("#durakSec").addEventListener("click", e => { const b = e.target.closest(".chip"); if (!b) return; S.durak = b.dataset.v; kaynakDurum(); redraw(); });
$("#hadisler").addEventListener("click", e => { const b = e.target.closest(".chip"); if (!b) return; S.hadis = +b.dataset.i; kaynakDegisti(); });
kaynakDurum();
if (S.kaynak === "kuran") kuranHazirla();

/* ayet arama: yazarken sonuçlar gelir; bir sonuca dokununca o ayet levhaya yazılır */
let aramaSuresi;
function aramaYap() {
  const q = $("#ayetAra").value, kutu = $("#aramaSonuc"), durum = $("#aramaDurum");
  if (!q.trim()) { kutu.hidden = true; kutu.innerHTML = ""; durum.textContent = ""; return; }
  if (!kuranHazir()) { durum.textContent = "Kur'an metni yükleniyor…"; kuranHazirla().then(aramaYap); return; }
  const r = ayetAra(q);
  if (!r.liste.length) { kutu.hidden = true; kutu.innerHTML = ""; durum.textContent = q.trim().length < 2 ? "" : "Sonuç bulunamadı. Başka bir kelime deneyin."; return; }
  durum.textContent = r.toplam > r.liste.length ? `${r.toplam} ayet bulundu; ilk ${r.liste.length} tanesi gösteriliyor.` : `${r.toplam} ayet bulundu.`;
  kutu.innerHTML = r.liste.map(x => `<button class="satir sonuc" data-s="${x.s}" data-a="${x.a}" aria-pressed="${x.s === S.sure && x.a >= S.a1 && x.a <= S.a2}"><b>${esc(SURE_ADLARI[x.s - 1])} ${x.a}</b><small>${esc(x.parca)}</small></button>`).join("");
  kutu.hidden = false; kutu.scrollTop = 0;
}
$("#ayetAra").addEventListener("input", () => { clearTimeout(aramaSuresi); aramaSuresi = setTimeout(aramaYap, 200); });
$("#ayetAra").addEventListener("keydown", e => { if (e.key === "Enter") { clearTimeout(aramaSuresi); aramaYap(); e.target.blur(); } });
$("#aramaSonuc").addEventListener("click", e => {
  const b = e.target.closest(".sonuc"); if (!b) return;
  S.sure = +b.dataset.s; S.a1 = S.a2 = +b.dataset.a; kaynakDegisti();
  basili("#aramaSonuc .sonuc", x => x === b);
});

/* Kur'an ve hadis için yazının eki (meal, durak, kaynak); yüklenemezse kendi metnine düşer */
async function metinEki() {
  if (S.kaynak === "kuran") {
    try { await kuranYukle(); } catch (e) { return null; }
    return kuranEki(S);
  }
  const h = HADISLER[S.hadis] || HADISLER[0];
  return { duzen: "alt", arap: [h.ar], altMeal: S.hadisTr ? [h.tr] : [], altyazi: h.kaynak };
}
/* Kur'an ve hadis harekeleri ve işaretleriyle yalnızca nesih yazı tiplerinde doğru çıkar */
const NESIH = ["Amiri", "Scheherazade New", "Noto Naskh Arabic"];
const ozelMetin = () => !mesajMi() && S.kaynak !== "metin";

/* --- çizim --- */
let kelimeListesi = [], hazirDosya = null, cizimNo = 0, sonEbru = null;
/* Levhayı verilen tuvale çizer. K: büyütme (önizleme 1, kaydetme 2), bolen: ebru inceliği.
   Ebru arka planda hesaplanır; beklerken eski levha ekranda kalır. gecerli() yanlış dönerse
   (bu arada başka bir ayar değiştiyse) çizim yapılmaz ve null döner. */
async function cizim(c, K, bolen, gecerli = () => true) {
  // mesaj kartında levha ayarları mesajın biçimiyle kullanılır; ketebe ve kıt'a yok
  const mesaj = mesajMi(), kart = mesaj && S.mGorunum === "kart";
  let ek = null;
  if (ozelMetin()) { ek = await metinEki(); if (!gecerli()) return null; }
  const V = mesaj ? { ...S, ori: S.mOri, sig: "", sayfa: S.sayfa === "semse" ? "semse" : "duz" }
    : ek ? { ...S, hrk: true, sayfa: S.sayfa === "kita" ? "duz" : S.sayfa, font: NESIH.includes(S.font) ? S.font : "Amiri" } : S;
  const [W0, H0] = SIZES[V.ori], W = W0 * K, H = H0 * K;
  if (mesaj) { await mesajFontlari(); if (!gecerli()) return null; }
  else { await yaziFontlari(V, ek); if (!gecerli()) return null; }
  let ebru = null;
  if (!kart && S.ebru !== false) {
    ebru = await makeEbru(W, H, S, bolen);
    if (!ebru || !gecerli()) return null;
  }
  if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
  const x = c.getContext("2d");
  x.imageSmoothingEnabled = true; x.imageSmoothingQuality = "high";
  if (ebru) x.drawImage(ebru, 0, 0, W, H); else x.clearRect(0, 0, W, H);
  if (c === cv) sonEbru = ebru;
  if (kart) { const k = kartCiz(x, W, H, S); return mesajYaz(x, S, k.kutu, basRengi(k.renk), k.akis); }
  const A = drawFrame(x, W, H, V);
  zeminIslemesi(x, A, V);
  varakSusu(x, A, V);
  const kutular = sayfaDuzeni(x, A, V);
  A.kosebentler();
  if (mesaj) return mesajYaz(x, S, kutular[0], basRengi(levhaRenkleri(S, A.koyu)), null);
  return drawText(x, V, A, kutular, ek);
}
/* seçilen başlık rengi temanınkinin yerine geçer */
const basRengi = r => { const c = BASLIK_RENKLERI[S.mBasRenk]; return c && c !== "oto" ? { ...r, bas: c } : r; };
/* mesaj yazı tiplerini (Türkçe harfleriyle) çizimden önce yükle: yarıda başka bir çizim araya girmesin */
const mesajFontlari = () => document.fonts.ready.then(() => mesajFontlariniYukle(S));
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
  const [W, H] = SIZES[oriAl()];
  st.textContent = `Kaydedilecek görsel: ${W * KAYIT_K}×${H * KAYIT_K} piksel · ${mesajMi() ? S.mBasFont : ozelMetin() && !NESIH.includes(S.font) ? "Amiri" : S.font}`;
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
    // her kayda ayrı ad: aynı ad olunca telefon her seferinde "dosya zaten var" diye soruyor
    const z = new Date(), iki = n => String(n).padStart(2, "0");
    const ek = `${z.getFullYear()}${iki(z.getMonth() + 1)}${iki(z.getDate())}-${iki(z.getHours())}${iki(z.getMinutes())}${iki(z.getSeconds())}`;
    const dosya = new File([b], (mesajMi() ? "mesaj-karti-" : "nesih-levha-") + ek + ".png", { type: "image/png" });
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
$("#oris").addEventListener("click", e => { const b = e.target.closest(".chip"); if (!b) return; S[mesajMi() ? "mOri" : "ori"] = b.dataset.o; durumlar(); redraw(); });
chipGrubu("#duzen", "d", "duzen"); chipGrubu("#sayfa", "s", "sayfa");
$("#yaslaBtn").addEventListener("click", () => { S.yasla = !S.yasla; durumlar(); redraw(); });
$("#tigTur").addEventListener("click", e => { const b = e.target.closest(".chip"); if (!b) return; S.tigTur = b.dataset.t; if (!S.tig) S.tig = true; durumlar(); redraw(); });
$("#parca").addEventListener("click", e => { const b = e.target.closest(".chip"); if (!b) return; S[b.dataset.k] = !S[b.dataset.k]; durumlar(); redraw(); });
$("#cetvelBtn").addEventListener("click", () => { S.cetvel = !S.cetvel; durumlar(); redraw(); });
$("#size").addEventListener("input", e => { S[boyAlani()] = +e.target.value; $("#sizeV").textContent = "%" + e.target.value; redraw(); });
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
  if (!ov.classList.contains("on")) {
    oncekiOdak = document.activeElement;
    if (!ovGecmis()) try { history.pushState({ ov: 1 }, ""); } catch (e) {}
  }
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
/* Telefonun geri tuşu pencereyi kapatsın, uygulamadan çıkmasın: pencere açılınca geçmişe bir adım eklenir */
const ovGecmis = () => history.state && history.state.ov;
const kapat = () => {
  if (!ov.classList.contains("on")) return;
  if (ovGecmis()) { history.back(); return; }   // popstate kapatır
  ov.classList.remove("on"); oncekiOdak?.focus?.();
};
addEventListener("popstate", () => { if (ov.classList.contains("on") && !ovGecmis()) { ov.classList.remove("on"); oncekiOdak?.focus?.(); } });
ov.addEventListener("click", e => { if (e.target === ov) kapat(); });   // yalnızca boş alana dokununca kapanır
$("#ovKapat").addEventListener("click", kapat);
addEventListener("keydown", e => { if (e.key === "Escape") kapat(); });
const indir = dosya => {
  const a = document.createElement("a"); a.href = URL.createObjectURL(dosya); a.download = dosya.name || "nesih-levha.png";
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
    dls.save({ filename: dosya.name, data: dosya })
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
const SURUM = "v19";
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
