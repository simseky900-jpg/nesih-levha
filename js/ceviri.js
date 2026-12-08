/* Çevrimdışı Osmanlıca çevirici: sözlük + ek tanıma + imlâ kuralları.
   Claude'un yerini tutmaz; sözlükte olmayan kelimeleri kurala göre yazar, sonuç gözden geçirilmelidir. */

/* Sık kelimeler ve Arapça/Farsça kökenli kelimeler (anahtarlar şapkasız, küçük harf). */
const SOZLUK = {
  // bağlaçlar, edatlar, zamirler
  ve: "و", bir: "بر", bu: "بو", "şu": "شو", o: "او", ne: "نه", ile: "ایله", "için": "ایچون", gibi: "گبی", kadar: "قدر",
  daha: "داها", "çok": "چوق", her: "هر", "hiç": "هیچ", ben: "بن", sen: "سن", biz: "بز", siz: "سز", onlar: "آنلر", ki: "كه",
  de: "ده", da: "ده", mi: "می", "mı": "می", mu: "می", "mü": "می", var: "وار", yok: "یوق", "değil": "دگل", ise: "ایسه",
  ama: "اما", fakat: "فقط", lakin: "لكن", "eğer": "اگر", belki: "بلكه", zira: "زیرا", hem: "هم", ya: "یا", yahut: "یاخود",
  veya: "ویا", iken: "ایكن", idi: "ایدی", "imiş": "ایمش", ol: "اول", oldu: "اولدی", olur: "اولور", olsun: "اولسون",
  bana: "بڭا", sana: "سڭا", beni: "بنی", seni: "سنی", onu: "آنی", ona: "آڭا", benim: "بنم", senin: "سنك", onun: "آنڭ",
  "şimdi": "شیمدی", sonra: "صوڭره", "önce": "اوڭجه", yine: "ینه", hep: "هپ", "artık": "آرتق", "böyle": "بویله", "şöyle": "شویله",
  "öyle": "اویله", nasıl: "ناصل", neden: "نه‌دن", "niçin": "نیچون", nerede: "نرده", kim: "كیم", hangi: "هانگی", "çünkü": "چونكه",
  // fiil kökleri
  et: "ایت", ed: "اید", eyle: "ایله", eden: "ایدن", eder: "ایدر", etti: "ایتدی", ettim: "ایتدم", etmek: "ایتمك", "etmiş": "ایتمش",
  eyler: "ایلر", eyledi: "ایلدی", "ermiş": "ایرمش", ermek: "ایرمك", erdi: "ایردی", "şey": "شی", en: "ان", gel: "گل", git: "گیت", gid: "گید", bil: "بیل", "gör": "گور", sev: "سو", yaz: "یاز",
  oku: "اوقو", yen: "یڭ", "kır": "قیر", yap: "یاپ", "al": "آل", ver: "ویر", "söyle": "سویله", "düş": "دوش", "koş": "قوش",
  "ağla": "آغلا", "gül": "گل", "yaşa": "یاشا", "öl": "اول", dur: "طور", otur: "اوطور", "kalk": "قالق", "aç": "آچ", "kapa": "قپا",
  // Türkçe adlar ve sıfatlar
  "gün": "گون", bin: "بیڭ", iki: "ایكی", "üç": "اوچ", "dört": "درت", "beş": "بش", "altı": "آلتی", yedi: "یدی", sekiz: "سكز",
  dokuz: "طقوز", on: "اون", "yüz": "یوز", "göz": "گوز", "gönül": "گوڭل", "gönl": "گوڭل", el: "ال", ev: "او", su: "صو",
  yol: "یول", "dağ": "طاغ", "taş": "طاش", deniz: "دڭیز", "gök": "گوك", yer: "یر", "baş": "باش", can: "جان", ana: "آنا",
  baba: "بابا", "oğul": "اوغل", "oğl": "اوغل", "kız": "قیز", er: "ار", at: "آت", dev: "دیو", ordu: "اوردو", "çocuk": "چوجق",
  "şen": "شن", "atlı": "آتلی", "akın": "آقین", "güzel": "گوزل", "söz": "سوز", dil: "دل", "gece": "گیجه", "kuş": "قوش",
  "ağaç": "آغاج", "çiçek": "چیچك", yaprak: "یاپراق", "kara": "قره", ak: "آق", "kızıl": "قیزل", "yeşil": "یشیل", mavi: "ماوی",
  "büyük": "بیوك", "küçük": "كوچك", "uzun": "اوزون", yeni: "یڭی", eski: "اسكی", "yıl": "ییل", ay: "آی", "yıldız": "ییلدز",
  "toprak": "طوپراق", "ateş": "آتش", "rüzgâr": "روزگار", "rüzgar": "روزگار", "derviş": "درویش", "kul": "قول", "sevgi": "سوگی",
  "sabahleyin": "صباحلین", "dünkü": "دونكی", "bugün": "بوگون", "yarın": "یارین", "ölüm": "اولوم", "hayır": "خیر",
  // Arapça ve Farsça kökenli kelimeler
  allah: "الله", "aşk": "عشق", "aşık": "عاشق", "sabır": "صبر", sabr: "صبر", murad: "مراد", murat: "مراد", hak: "حق", hakk: "حق",
  hayat: "حیات", "ömür": "عمر", "ömr": "عمر", "dünya": "دنیا", nur: "نور", iman: "ایمان", "şükür": "شكر", "şükr": "شكر",
  dua: "دعا", rahmet: "رحمت", rahman: "رحمن", rahim: "رحیم", merhamet: "مرحمت", kitap: "كتاب", kitab: "كتاب", kalem: "قلم",
  ilim: "علم", ilm: "علم", alim: "عالم", "akıl": "عقل", akl: "عقل", insan: "انسان", hikmet: "حكمت", sabah: "صباح",
  "akşam": "آقشام", vakit: "وقت", vakt: "وقت", zaman: "زمان", devlet: "دولت", millet: "ملت", vatan: "وطن", "hürriyet": "حریت",
  adalet: "عدالت", selam: "سلام", selamet: "سلامت", muhabbet: "محبت", sohbet: "صحبت", dost: "دوست", yar: "یار", "bülbül": "بلبل",
  bahar: "بهار", "bahçe": "باغچه", "şiir": "شعر", "şair": "شاعر", hat: "خط", hattat: "خطاط", levha: "لوحه", "mürekkep": "مركب",
  nesih: "نسخ", "sülüs": "ثلث", talik: "تعلیق", ebru: "ابرو", tezhip: "تذهیب", ezel: "ازل", ebed: "ابد", cennet: "جنت",
  cehennem: "جهنم", ahiret: "آخرت", "mevla": "مولا", rab: "رب", peygamber: "پیغمبر", "resul": "رسول", nebi: "نبی",
  muhammed: "محمد", mehmet: "محمد", mehmed: "محمد", ahmet: "احمد", ahmed: "احمد", ali: "علی", hasan: "حسن", "hüseyin": "حسین",
  "ömer": "عمر", osman: "عثمان", fatma: "فاطمه", "ayşe": "عائشه", mustafa: "مصطفی", istanbul: "استانبول", "türk": "ترك",
  "türkiye": "تركیه", "osmanlı": "عثمانلی", "padişah": "پادشاه", sultan: "سلطان", asker: "عسكر", zafer: "ظفر", "şehit": "شهید",
  "şehid": "شهید", gazi: "غازی", cihan: "جهان", alem: "عالم", "şer": "شر", ruh: "روح", nefs: "نفس", nefis: "نفس",
  "tevekkül": "توكل", "tövbe": "توبه", niyaz: "نیاز", namaz: "نماز", "oruç": "اوروج", hac: "حج", "zekat": "زكات", kuran: "قرآن",
  ayet: "آیت", hadis: "حدیث", mubarek: "مبارك", "mübarek": "مبارك", "maşallah": "ماشاءالله", "inşallah": "ان شاء الله",
  "elhamdülillah": "الحمد لله", bismillah: "بسم الله", efendi: "افندی", bey: "بك", "paşa": "پاشا", "hanım": "خانم",
  hoca: "خواجه", ilahi: "الهی", kader: "قدر", "kısmet": "قسمت", saadet: "سعادت", ferah: "فرح", gam: "غم", keder: "كدر",
  "hüzün": "حزن", hasret: "حسرت", firak: "فراق", visal: "وصال", cemal: "جمال", kemal: "كمال", celal: "جلال", fikir: "فكر",
  fikr: "فكر", hayal: "خیال", "rüya": "رؤیا", kainat: "كائنات", rahat: "راحت", huzur: "حضور", hal: "حال", eser: "اثر",
  sanat: "صنعت", "hüner": "هنر", kalp: "قلب", kalb: "قلب", derya: "دریا", "şefkat": "شفقت", "sadakat": "صداقت", hasta: "خسته",
  "şifa": "شفا", "devam": "دوام", "hem": "هم", "tamam": "تمام", "hayır": "خیر", "dert": "درد", derd: "درد", "deva": "دوا",
  "cihad": "جهاد", "hürmet": "حرمت", "izzet": "عزت", "nimet": "نعمت", "ilham": "الهام"
};

Object.assign(SOZLUK, {
  // insanlar ve toplum
  adam: "آدم", ad: "آد", "kardeş": "قارداش", "kardaş": "قارداش", "arkadaş": "آرقداش", "komşu": "قومشو", "kadın": "قادین",
  erkek: "ارككك", "oğlan": "اوغلان", bebek: "ببك", "genç": "گنج", ihtiyar: "اختیار", "yaşlı": "یاشلی", halk: "خلق", ulus: "اولوس",
  "düşman": "دشمن", "yabancı": "یابانجی", misafir: "مسافر", muallim: "معلم", talebe: "طلبه", sevgili: "سوگیلی", gelin: "گلین",
  "güvey": "گوگی", efendim: "افندم", "çoban": "چوبان", "köylü": "كویلی", "padişahım": "پادشاهم",
  // yerler ve yapılar
  "köy": "كوی", "şehir": "شهر", kasaba: "قصبه", sokak: "سوقاق", "kapı": "قپو", pencere: "پنجره", oda: "اوطه", masa: "ماصه",
  mektep: "مكتب", medrese: "مدرسه", cami: "جامع", mescit: "مسجد", mescid: "مسجد", tekke: "تكیه", "dergah": "درگاه",
  "türbe": "تربه", saray: "سرای", "köşk": "كوشك", han: "خان", hamam: "حمام", "çarşı": "چارشو", pazar: "بازار", kale: "قلعه",
  "köprü": "كوپری", yurt: "یورت", il: "ایل", memleket: "مملكت", diyar: "دیار", hudut: "حدود", hudud: "حدود", "bağ": "باغ",
  // yiyecek
  ekmek: "اكمك", "çay": "چای", kahve: "قهوه", "şeker": "شكر", tuz: "طوز", yemek: "یمك", elma: "الما", armut: "آرمود",
  "üzüm": "اوزوم", bal: "بال", "süt": "سود", "yağ": "یاغ",
  // tabiat
  "güneş": "گونش", bulut: "بولوت", "yağmur": "یاغمور", kar: "قار", "ırmak": "ایرماق", nehir: "نهر", "göl": "گول",
  orman: "اورمان", ova: "اووه", "çöl": "چول", "kış": "قیش", "güz": "گوز", sonbahar: "صوڭبهار", ilkbahar: "ایلكبهار",
  lale: "لاله", "sümbül": "سنبل", "menekşe": "منكشه", zambak: "زنبق", nergis: "نرگس", karanfil: "قرنفل", servi: "سرو",
  selvi: "سلوی", "çınar": "چنار", kuzu: "قوزی", koyun: "قویون", kurt: "قورد", aslan: "آرسلان", arslan: "آرسلان",
  kartal: "قارتال", "şahin": "شاهین", deve: "دوه", "balık": "بالق", turna: "طورنه", "güvercin": "گوگرجین", "şimşek": "شیمشك",
  "gölge": "گولگه", "ışık": "ایشیق", "karanlık": "قراڭلق", "sabah": "صباح", "şafak": "شفق", "seher": "سحر",
  // beden
  kulak: "قولاق", "ağız": "آغز", "diş": "دیش", "saç": "صاچ", "kaş": "قاش", "kirpik": "كرپیك", "yürek": "یورك", kan: "قان",
  kol: "قول", ayak: "آیاق", parmak: "پارماق", omuz: "اوموز", beden: "بدن", cisim: "جسم", "ten": "تن",
  // zaman
  "öğle": "اویله", ikindi: "ایكندی", "yatsı": "یاتسی", saat: "ساعت", dakika: "دقیقه", hafta: "هفته", sene: "سنه",
  "asır": "عصر", devir: "دور", an: "آن", "dün": "دون", daima: "دائما", ebedi: "ابدی", ezeli: "ازلی", bayram: "بایرام",
  ramazan: "رمضان", kurban: "قربان", kandil: "قندیل",
  // sıfatlar ve renkler
  iyi: "ایی", "kötü": "كوتو", "çirkin": "چركین", "kısa": "قیصه", "yüksek": "یوكسك", "alçak": "آلچاق", derin: "درین",
  "geniş": "گڭیش", dar: "طار", "ağır": "آغر", hafif: "خفیف", "sıcak": "صیجاق", "soğuk": "صوغوق", "tatlı": "طاتلی", "acı": "آجی",
  temiz: "تمیز", zengin: "زنگین", fakir: "فقیر", yoksul: "یوقسول", "şad": "شاد", mahzun: "محزون", garip: "غریب",
  "yalnız": "یالڭز", beyaz: "بیاض", siyah: "سیاه", "sarı": "صاری", mor: "مور", "gümüş": "گموش", "altın": "آلتون",
  demir: "دمیر", "bakır": "باقر", inci: "اینجی", elmas: "الماس", yakut: "یاقوت", "zümrüt": "زمرد", dolu: "طولو", "boş": "بوش",
  "doğru": "طوغری", "eğri": "اگری", "kutlu": "قوتلو", "ulu": "اولو", aziz: "عزیز", "şerif": "شریف", "latif": "لطیف",
  "nazik": "نازك", "zarif": "ظریف", "hoş": "خوش", "şirin": "شیرین", "taze": "تازه",
  // gönül, tasavvuf, ahlak
  marifet: "معرفت", hakikat: "حقیقت", tarikat: "طریقت", "şeriat": "شریعت", vahdet: "وحدت", kesret: "كثرت", fena: "فنا",
  beka: "بقا", zikir: "ذكر", zikr: "ذكر", "şevk": "شوق", zevk: "ذوق", lezzet: "لذت", safa: "صفا", vefa: "وفا", cefa: "جفا",
  sitem: "ستم", ah: "آه", feryat: "فریاد", feryad: "فریاد", figan: "فغان", nale: "ناله", canan: "جانان", dilber: "دلبر",
  "nigar": "نگار", mahbub: "محبوب", "maşuk": "معشوق", "ağyar": "اغیار", rakip: "رقیب", "ayrılık": "آیریلق", hicran: "هجران",
  gurbet: "غربت", "sıla": "صله", vuslat: "وصلت", emel: "امل", "ümit": "امید", "ümid": "امید", arzu: "آرزو", heves: "هوس",
  niyet: "نیت", maksat: "مقصد", maksad: "مقصد", gaye: "غایه", sevap: "ثواب", "günah": "گناه", "ayıp": "عیب", kusur: "قصور",
  hata: "خطا", af: "عفو", "lütuf": "لطف", lutf: "لطف", ihsan: "احسان", kerem: "كرم", "cömert": "جومرد", edep: "ادب",
  edeb: "ادب", terbiye: "تربیه", ahlak: "اخلاق", haya: "حیا", iffet: "عفت", namus: "ناموس", "şeref": "شرف", "şan": "شان",
  "şöhret": "شهرت", zillet: "ذلت", "saygı": "صایغی", "zulüm": "ظلم", zulm: "ظلم", zalim: "ظالم", mazlum: "مظلوم",
  insaf: "انصاف", vicdan: "وجدان", kanaat: "قناعت", "hırs": "حرص", tamah: "طمع", kibir: "كبر", gurur: "غرور",
  tevazu: "تواضع", irfan: "عرفان", "sır": "سر", "sırr": "سر", esrar: "اسرار", "nazar": "نظر", "himmet": "همت", "gayret": "غیرت",
  "sadık": "صادق", "sıdk": "صدق", "ihlas": "اخلاص", "takva": "تقوی", "hidayet": "هدایت", "inayet": "عنایت", "keramet": "كرامت",
  "mürşit": "مرشد", "mürşid": "مرشد", "mürit": "مرید", "mürid": "مرید", "şeyh": "شیخ", "veli": "ولی", "evliya": "اولیا",
  "pir": "پیر", "sufi": "صوفی", "zahit": "زاهد", "zahid": "زاهد", "abid": "عابد", "arif": "عارف", "kamil": "كامل",
  // din
  din: "دین", "ümmet": "امت", cemaat: "جماعت", imam: "امام", "müezzin": "مؤذن", ezan: "اذان", "mihrap": "محراب",
  mihrab: "محراب", minber: "منبر", minare: "مناره", kubbe: "قبه", secde: "سجده", abdest: "آبدست", salat: "صلات",
  salavat: "صلوات", tesbih: "تسبیح", tekbir: "تكبیر", "şehadet": "شهادت", melek: "ملك", "şeytan": "شیطان", cin: "جن",
  peri: "پری", "arş": "عرش", kaza: "قضا", ecel: "اجل", mezar: "مزار", kabir: "قبر", kabr: "قبر", "kıyamet": "قیامت",
  "mahşer": "محشر", "sırat": "صراط", mizan: "میزان", hesap: "حساب", hesab: "حساب", firdevs: "فردوس", huri: "حوری",
  "rızık": "رزق", "rızk": "رزق", bereket: "بركت", "sıhhat": "صحت", afiyet: "عافیت", emniyet: "امنیت", "sükun": "سكون",
  "sükut": "سكوت", "tevhid": "توحید", "tevhit": "توحید", "kelime": "كلمه", "kudret": "قدرت", "azamet": "عظمت", "rahmet": "رحمت",
  "ilah": "اله", "huda": "خدا", "hüda": "هدی", "hz": "حضرت", "hazret": "حضرت", "hazreti": "حضرتی",
  "nebi": "نبی", "resulullah": "رسول الله", "sünnet": "سنت", "farz": "فرض", "helal": "حلال", "haram": "حرام",
  // edebiyat ve yazı
  felsefe: "فلسفه", tarih: "تاریخ", edebiyat: "ادبیات", lisan: "لسان", "lügat": "لغت", harf: "حرف", "satır": "سطر",
  sahife: "صحیفه", varak: "ورق", cilt: "جلد", risale: "رساله", mektup: "مكتوب", mektub: "مكتوب", haber: "خبر",
  kelam: "كلام", beyit: "بیت", "mısra": "مصرع", gazel: "غزل", kaside: "قصیده", rubai: "رباعی", divan: "دیوان",
  hamd: "حمد", naat: "نعت", "münacat": "مناجات", mevlit: "مولد", mevlid: "مولد", "şerh": "شرح", "mana": "معنا",
  "lafız": "لفظ", "hüsnühat": "حسن خط", "kitabe": "كتابه", "murakka": "مرقع", "ketebe": "كتبه", "icazet": "اجازت",
  "üstat": "استاد", "üstad": "استاد", "talim": "تعلیم", "ders": "درس", "imla": "املا", "nesir": "نثر", "nazım": "نظم",
  // devlet ve tarih
  saltanat: "سلطنت", hilafet: "خلافت", halife: "خلیفه", vezir: "وزیر", sadrazam: "صدراعظم", "kadı": "قاضی", "ağa": "آغا",
  sancak: "سنجاق", bayrak: "بایراق", nefer: "نفر", "yeniçeri": "یڭیچری", sipahi: "سپاهی", "kılıç": "قلیچ", ok: "اوق",
  yay: "یای", kalkan: "قالقان", top: "طوپ", "tüfek": "توفنك", harp: "حرب", harb: "حرب", cenk: "جنك", "savaş": "صاواش",
  sefer: "سفر", fetih: "فتح", feth: "فتح", gaza: "غزا", kahraman: "قهرمان", cesur: "جسور", "yiğit": "ییكیت",
  "bahadır": "بهادر", "istiklal": "استقلال", "cumhuriyet": "جمهوریت", "meclis": "مجلس", "kanun": "قانون", "nizam": "نظام",
  "hükümet": "حكومت", "milli": "ملی", "mücadele": "مجادله", "kuvve": "قوه", "kuvvet": "قوت", "zafer": "ظفر",
  // fiil kökleri (eklerin doğru ayrılması için)
  "dön": "دون", bak: "باق", iste: "ایسته", sor: "صور", bekle: "بكله", "düşün": "دوشون", "anla": "آڭلا", unut: "اونوت",
  "yürü": "یورو", "uç": "اوچ", yat: "یات", uyu: "اویو", uyan: "اویان", bul: "بول", yan: "یان", yak: "یاق", "gir": "گیر",
  "çık": "چیق", dol: "طول", kork: "قورق", sevin: "سوین", "üzül": "اوزول", dinle: "دیڭله", "işit": "ایشیت", duy: "طوی",
  "göster": "گوستر", "konuş": "قونوش", sus: "صوص", "çağır": "چاغیر", "gönder": "گوندر", getir: "گتیر", "götür": "گوتور",
  "çek": "چك", "dök": "دوك", "yık": "ییق", kur: "قور", "doğ": "طوغ", "büyü": "بیو", inan: "اینان", "güven": "گوون",
  "öğren": "اوگرن", "öğret": "اوگرت", "tanı": "طانی", "çalış": "چالیش", kazan: "قازان", sakla: "صاقلا", koru: "قورو",
  kurtar: "قورتار", dile: "دیله", "yaşat": "یاشات", "öp": "اوپ", ara: "آرا", "çiz": "چیز", boya: "بویا", kes: "كس",
  "bağla": "باغلا", "yorul": "یورول", "ağlat": "آغلات", "güldür": "گولدور", "söyleş": "سویلش", "sevil": "سویل",
  // sık geçen çekimli biçimler
  geldi: "گلدی", gitti: "گیتدی", "gördüm": "گوردم", "gördü": "گوردی", dedi: "دیدی", "dedim": "دیدم", der: "دیر",
  "diye": "دیو", gelir: "گلور", gider: "گیدر", "geçer": "گچر", "geç": "گچ", olmaz: "اولماز", "bilmez": "بیلمز",
  "bilir": "بیلور", "sever": "سور", "ölür": "اولور", "kalır": "قالور", "kal": "قال", "ister": "ایستر", "yazar": "یازار",
  hey: "هی", "ey": "ای", "ah": "آه", "vah": "واه", "aman": "امان", "eyvah": "ایواه", "hu": "هو", "yahu": "یاهو"
});

/* Kısa işlev kelimeleri ek ayırmada kök sayılmaz ("deli" de+li değildir). */
const KOK_DEGIL = new Set("de da ki mi mı mu mü ve o ya bu şu ne en ed et ey ah hu an ad af il ok on er at al el".split(" "));

/* Kelime sonundaki Türkçe ekler; uzundan kısaya denenir. Osmanlı imlâsında d/t ile başlayan ekler hep د ile yazılır.
   Üçüncü öğesi true olan ekler kısa ve yanıltıcı olabildiği için yalnızca kök sözlükteyse ayrılır. */
const EKLER = [];
const ek = (latinler, yaz, sadeceSozlukte = false) => latinler.split(" ").forEach(l => EKLER.push([l, yaz, sadeceSozlukte]));
ek("lerinden larından", "لرندن"); ek("lerinde larında", "لرنده"); ek("lerini larını", "لرینی");
ek("lerden lardan", "لردن"); ek("lerde larda", "لرده"); ek("lerin ların", "لرك");
ek("leri ları", "لری"); ek("lere lara", "لره"); ek("ler lar", "لر");
ek("mışız mişiz muşuz müşüz", "مشز"); ek("mış miş muş müş", "مش");
ek("ımızdan imizden umuzdan ümüzden", "مزدن", true); ek("ımıza imize umuza ümüze", "مزه", true); ek("ımız imiz umuz ümüz", "مز", true);
ek("ından inden undan ünden", "یندن", true); ek("ında inde unda ünde", "ینده", true); ek("ına ine una üne", "ینه", true); ek("ını ini unu ünü", "ینی", true);
ek("dık dik duk dük tık tik tuk tük", "دك"); ek("dınız diniz dunuz dünüz tınız tiniz", "دڭز");
ek("dılar diler dular düler tılar tiler", "دیلر");
ek("dım dim dum düm tım tim tum tüm", "دم"); ek("dı di du dü tı ti tu tü", "دی");
ek("mak", "مق"); ek("mek", "مك"); ek("arak", "هرق"); ek("erek", "هرك");
ek("dan den tan ten", "دن"); ek("nda nde", "نده"); ek("da de ta te", "ده");
ek("nın nin nun nün", "نڭ"); ek("yla yle", "یله"); ek("yı yi yu yü", "یی"); ek("ya ye", "یه");
ek("dır dir dur dür tır tir tur tür", "در"); ek("sın sin sun sün", "سڭ");
ek("lığı luğu", "لغی"); ek("liği lüğü", "لگی"); ek("lık luk", "لق"); ek("lik lük", "لك");
ek("sız suz", "سز"); ek("siz süz", "سز"); ek("lı li lu lü", "لی", true); ek("cı ci cu cü çı çi çu çü", "جی", true);
ek("ca ce ça çe", "جه", true); ek("ken", "كن"); ek("la le", "له", true);
ek("ar", "ار", true); ek("er ır ir", "ر", true); ek("ur ür", "ور", true);
ek("ım im um üm", "م", true); ek("ın in un ün", "ڭ", true); ek("ı i u ü", "ی", true); ek("a e", "ه", true);
EKLER.sort((a, b) => b[0].length - a[0].length);
// kalın sırada biten -dık/-duk ekleri ق ile
const KALIN_EK = { "dık": "دق", "duk": "دق", "tık": "دق", "tuk": "دق" };

const SESLI = "aeıioöuü", KALIN = "aıou";
const UNSUZ = { b: "ب", c: "ج", "ç": "چ", d: "د", f: "ف", h: "ه", j: "ژ", l: "ل", m: "م", n: "ن", p: "پ", r: "ر", v: "و", y: "ی", z: "ز", "ş": "ش", w: "و", q: "ق", x: "كس" };

/* Sözlükte olmayan kökü imlâ kurallarıyla yazar. */
function kuralla(w) {
  const heceler = [...w].filter(c => SESLI.includes(c)).length;
  let out = "", hece = 0;
  for (let i = 0; i < w.length; i++) {
    const c = w[i], son = i === w.length - 1;
    if (SESLI.includes(c)) {
      hece++;
      if (i === 0) out += c === "a" ? "آ" : c === "e" ? "ا" : "ıi".includes(c) ? "ای" : "او";
      else if (SESLI.includes(w[i - 1])) out += "ıi".includes(c) ? "ئ" : "ئ" + ("ouöü".includes(c) ? "و" : "");
      else if (c === "a") out += son ? (heceler > 1 ? "ه" : "ا") : (hece <= 2 ? "ا" : "");
      else if (c === "e") out += son ? "ه" : "";
      else if ("ıi".includes(c)) out += "ی";
      else out += "و";
      continue;
    }
    // ünsüzün kalınlığı: önce sonraki, yoksa önceki ünlüye bakılır
    let v = w[i + 1] && SESLI.includes(w[i + 1]) ? w[i + 1] : null;
    if (!v) for (let j = i - 1; j >= 0; j--) if (SESLI.includes(w[j])) { v = w[j]; break; }
    if (!v) for (let j = i + 1; j < w.length; j++) if (SESLI.includes(w[j])) { v = w[j]; break; }
    const kalin = v ? KALIN.includes(v) : false;
    if (c === "k") out += kalin ? "ق" : "ك";
    else if (c === "g" || c === "ğ") out += kalin ? "غ" : "گ";
    else if (c === "s") out += kalin && i === 0 ? "ص" : "س";
    else if (c === "t") out += kalin && i === 0 ? "ط" : "ت";
    else out += UNSUZ[c] || c;
  }
  return out;
}

/* Kelimeyi önce sözlükte, sonra ekleri ayırarak arar; kalan kökü kurala göre yazar. */
function kelime(w, derinlik = 0) {
  if (SOZLUK[w]) return SOZLUK[w];
  // "sabretmek", "şükreden" gibi birleşik fiiller: sözlükteki ad + et-/ed-/eyle-
  for (const yard of ["eyle", "et", "ed"]) {
    const k = w.indexOf(yard, 2);
    if (k > 1 && SOZLUK[w.slice(0, k)]) return SOZLUK[w.slice(0, k)] + " " + kelime(w.slice(k), derinlik + 1);
  }
  if (derinlik < 4) {
    const uyan = EKLER.filter(([e]) => w.length - e.length >= 2 && w.endsWith(e));
    // önce kökü sözlükte olan ayrım ("rahmet-i", "-ti" değil), yoksa en uzun genel ek
    const kokVar = e => { const k = w.slice(0, -e.length); return SOZLUK[k] && !KOK_DEGIL.has(k); };
    const secim = uyan.find(([e]) => kokVar(e)) || uyan.find(([, , s]) => !s);
    if (secim) return kelime(w.slice(0, -secim[0].length), derinlik + 1) + (KALIN_EK[secim[0]] || secim[1]);
  }
  return kuralla(w);
}

const RAKAM = "٠١٢٣٤٥٦٧٨٩";
const NOKTALAMA = { ",": "،", "?": "؟", ";": "؛" };

export function osmanlicaya(metin) {
  return metin.split("\n").map(satir =>
    satir.replace(/[A-Za-zÇĞİIÖŞÜçğıöşüÂÎÛâîû'’]+|[0-9]|[,?;]/g, t => {
      if (/^[0-9]$/.test(t)) return RAKAM[+t];
      if (NOKTALAMA[t]) return NOKTALAMA[t];
      const w = t.toLocaleLowerCase("tr").replace(/[’']/g, "").replace(/â/g, "a").replace(/î/g, "i").replace(/û/g, "u");
      return kelime(w);
    })).join("\n");
}
