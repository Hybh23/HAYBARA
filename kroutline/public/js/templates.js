// القوالب والأسعار وأنواع الدعوات والصياغة. ملف واحد يستعمله المتصفح (المعرض، المحرر، الدعوة)
// والـWorker (باش السعر والنص يتحسبوا عندنا مش من المتصفح).
// لو زدنا قالب: نزيدوه هني، ونحطوا صوره في img/<id>/، ونزيدوا شكله في css/invite.css لو يلزم.

// صور حقيقية من Unsplash (رخصتهم تسمح بالاستعمال حتى التجاري). نعرضوها من سيرفرهم (images.unsplash.com)
// زي ما تطلب شروط الـAPI، واسم كل مصور يطلع في آخر الدعوة (credits).
// photo() تزيد المقاس والجودة. لو زدنا صورة: نجيبوا رابطها من API متاعهم، مش من الموقع.
export const photo = (u, w = 1080) => (u && u.startsWith("https://images.unsplash.com/") ? `${u}&w=${w}&q=72&auto=format` : u);

// for: المناسبات اللي يناسبها القالب (null = الكل). style: الستايل (STYLES تحت). المعرض والمحرر يفلتروا بيهم.
// variants: نفس القالب بأكثر من لون، كل لون بصوره (closed وopen) وأسماء مصوريه. الزبون يختار اللون في المحرر.
const WEDDING = ["zifaf", "henna", "sahriya", "mahdar", "jiyab", "hammam"];
export const TEMPLATES = [
  // القوالب الجديدة تتزاد هني وحدة وحدة.
  // «هادي» مخفي (retired): ما يطلعش للزبائن، بس الدعوات القديمة لو قالبها اتمسح ترجع عليه باش ما تطيحش.
  {
    id: "hadi",
    name: "هادي",
    price: 20,
    tag: "خط وبس، بلا صور",
    opening: "plain",
    images: {},
    retired: true,
  },
];
// القوالب اللي بألوان صور: الألوان هي أسماء الـvariants، والصور الأساسية من أول لون
for (const t of TEMPLATES) {
  if (t.variants) {
    t.tones = Object.keys(t.variants);
    const first = t.variants[t.tones[0]];
    t.images = { closed: first.closed, open: first.open };
    t.credits = first.credits;
  }
  // الغلاف في المعرض: الصورة الأولى من القالب
  t.cover = t.images.closed ? photo(t.images.closed, 540) : t.images.paper || "";
}
// القالب يناسب المناسبة؟ (اللي ما عندهاش for تناسب الكل)
export const fits = (t, occasion) => !t.for || t.for.includes(occasion);

// الستايلات (للفلتر في المعرض)
export const STYLES = [
  { id: "raqi", label: "راقي" },
  { id: "fakhm", label: "فخم" },
  { id: "classic", label: "كلاسيكي" },
  { id: "taqlidi", label: "تقليدي" },
  { id: "victorian", label: "فكتوري" },
  { id: "simple", label: "بسيط" },
  { id: "modern", label: "عصري" },
];

// القوالب اللي جاهزة (عندها صور). المعرض والمحرر والـWorker يشوفوا هذي بس
export const READY = TEMPLATES.filter((t) => !t.soon);
export const findTemplate = (id) => READY.find((t) => t.id === id);
// اللي يطلعوا في المعرض والمحرر (من غير القديمة)
export const GALLERY = READY.filter((t) => !t.retired);

// ===== أنواع الدعوات =====
// family: الدعوة من أهل العريس ولا أهل العروسة. marriage: يطلعلها الآية والدعاء. free: الزبون يكتب النص بروحه
export const OCCASIONS = [
  { id: "zifaf", label: "زفاف", phrase: "حفل زفاف", family: true, marriage: true },
  { id: "henna", label: "حنة", phrase: "حنة", family: true, marriage: true },
  { id: "sahriya", label: "سهرية", phrase: "سهرية", family: true, marriage: true },
  { id: "mahdar", label: "محضر", phrase: "محضر", family: true, marriage: true },
  { id: "jiyab", label: "جياب", phrase: "جياب", family: true, marriage: true },
  { id: "hammam", label: "حمّام", phrase: "حمّام", family: true, marriage: true },
  { id: "takharruj", label: "تخرج", phrase: "حفل تخرج" },
  { id: "milad", label: "عيد ميلاد", phrase: "حفل عيد ميلاد" },
  { id: "aadiya", label: "دعوة عادية", phrase: "", free: true },
];
export const findOccasion = (id) => OCCASIONS.find((o) => o.id === id) || OCCASIONS[0];

// صاحب الدعوة: «تتشرف عائلة ...» ولا «يتشرف السيد ...» ولا «تتشرف السيدة ...»
export const HOSTS = [
  { id: "family", label: "عائلة", verb: "تتشرف", suffix: "هم" },
  { id: "man", label: "السيد", verb: "يتشرف", suffix: "ه" },
  { id: "woman", label: "السيدة", verb: "تتشرف", suffix: "ها" },
];
export const findHost = (id) => HOSTS.find((h) => h.id === id) || HOSTS[0];

// صلة صاحب المناسبة بصاحب الدعوة. بنت (f) ولا ولد (m). الفاضي = بلا صلة
export const RELATIONS = { f: ["ابنة", "كريمة", "أميرة", "حفيدة"], m: ["ابن", "نجل", "حفيد"] };

// «ابنة» + «هم» = «ابنتهم»، «نجل» + «ها» = «نجلها»
export function withPronoun(rel, hostId) {
  if (!rel) return "";
  const base = rel.endsWith("ة") ? rel.slice(0, -1) + "ت" : rel;
  return base + findHost(hostId).suffix;
}

// بنت ولا ولد: في الأفراح من الجهة، في الباقي من الخانة
export const genderOf = (c) => (findOccasion(c.occasion).family ? (c.side === "groom" ? "m" : "f") : c.gender === "m" ? "m" : "f");

// الجملة الأساسية في الدعوة. ترجع ثلاث قطع: قبل الاسم، الاسم (بخط كبير)، وبعده
export function composeInvite(c) {
  const occ = findOccasion(c.occasion);
  if (occ.free) return { lead: c.body || "", name: c.name || "", tail: "" };
  const host = findHost(c.hostType);
  const who = [host.label, c.host].filter(Boolean).join(" ");
  const rel = withPronoun(c.relation, c.hostType);
  const lead = `${host.verb} ${who} بدعوتكم لحضور ${occ.phrase}${rel ? ` ${rel}` : ""}`;
  return { lead, name: c.name || "", tail: "وذلك بمشيئة الله تعالى" };
}

// سطر قصير للعناوين ورسالة واتساب: «حنة» + اسم صاحبة المناسبة
export function shortTitle(c) {
  const occ = findOccasion(c.occasion);
  return occ.free ? c.title || c.name || "دعوة خاصة" : `${occ.phrase} ${c.name}`.trim();
}

// ===== إطار العنوان («أفراح عائلة ...») =====
// الشكل: مسار SVG على مقاس 300×100 (فاضي = خطوط ذهبية بس، بلا إطار)
export const FRAME_SHAPES = [
  { id: "cartouche", label: "زخرفة", path: "M6 50 Q26 50 36 30 Q46 8 78 8 H222 Q254 8 264 30 Q274 50 294 50 Q274 50 264 70 Q254 92 222 92 H78 Q46 92 36 70 Q26 50 6 50 Z" },
  { id: "arch", label: "قوس", path: "M16 96 V60 C16 38 52 34 92 28 C122 23 140 16 150 3 C160 16 178 23 208 28 C248 34 284 38 284 60 V96 Z" },
  { id: "oval", label: "بيضاوي", path: "M150 6 C232 6 294 26 294 50 C294 74 232 94 150 94 C68 94 6 74 6 50 C6 26 68 6 150 6 Z" },
  { id: "ribbon", label: "شريطة", path: "M8 16 H292 L274 50 L292 84 H8 L26 50 Z" },
  { id: "lines", label: "خطوط بس", path: "" },
];
// اللون: تعبئة الإطار ولون الكتابة عليه (متقاربين في التباين باش العنوان يتقرا)
export const FRAME_COLORS = [
  { id: "sage", label: "زيتوني", fill: "#7F9174", ink: "#FFFFFF" },
  { id: "rose", label: "وردي عتيق", fill: "#A86B74", ink: "#FFFFFF" },
  { id: "wine", label: "عنابي", fill: "#6B2A38", ink: "#F3E2C0" },
  { id: "navy", label: "كحلي", fill: "#24324F", ink: "#F3E2C0" },
  { id: "ivory", label: "عاجي", fill: "#F7F1E6", ink: "#6E4A25" },
  { id: "blush", label: "وردي فاتح", fill: "#F3E1DF", ink: "#7A4A50" },
  { id: "emerald", label: "زمردي", fill: "#1F5A48", ink: "#F3E2C0" },
  { id: "black", label: "أسود", fill: "#1E1C1B", ink: "#E6CF9A" },
  { id: "white", label: "أبيض", fill: "#FFFFFF", ink: "#6E4A25" },
  { id: "champagne", label: "شمبانيا", fill: "#E9D9BC", ink: "#5E4422" },
  { id: "sky", label: "سماوي", fill: "#9DB4C8", ink: "#FFFFFF" },
  { id: "lilac", label: "ليلكي", fill: "#B9A6C9", ink: "#FFFFFF" },
];
// ألوان القوالب: كل قالب عنده tones (أسماء من هني)، وهي لون الأسماء والعناوين في الدعوة (ink).
// base وdeep وsoft: اللون نفسه وأغمق منه وخلفية فاتحة. dot الدائرة الصغيرة في المحرر.
const tone = (label, base, deep, soft, ink, on) => ({ label, dot: base, base, deep, soft, ink, on });
const CREAM = "#F6EBD6";
const DARK = "#3E2C22";
export const TONES = {
  wine: tone("عنابي", "#6B2A38", "#3E1620", "#F7EFEA", "#6B2A38", CREAM),
  rose: tone("وردي عتيق", "#A86B74", "#7A4550", "#FBF1F0", "#8A4F5A", "#FFFFFF"),
  blush: tone("وردي فاتح", "#EBCFCC", "#C99A97", "#FDF6F5", "#8A5560", DARK),
  sage: tone("زيتوني", "#7F9174", "#56664D", "#F5F6F0", "#4D6646", "#FFFFFF"),
  emerald: tone("زمردي", "#1F5A48", "#0F3328", "#F2F5F1", "#1F5A48", CREAM),
  navy: tone("كحلي", "#24324F", "#121A2C", "#F3F4F7", "#24324F", CREAM),
  blue: tone("أزرق", "#6E87A6", "#3E5674", "#F2F5F9", "#3E5674", "#FFFFFF"),
  sky: tone("سماوي", "#C4D4E2", "#8EA6BC", "#F5F8FB", "#4A6681", DARK),
  lilac: tone("ليلكي", "#D3C6DE", "#9C88B1", "#F8F5FA", "#6A5683", DARK),
  ivory: tone("عاجي", "#F2EADB", "#D9CBB0", "#FBF8F2", "#6E4A25", DARK),
  champagne: tone("شمبانيا", "#E3D2B2", "#BFA57A", "#FAF6EE", "#5E4422", DARK),
  gold: tone("ذهبي", "#B49660", "#8C7140", "#FAF6EE", "#6E5630", "#FFFFFF"),
  terracotta: tone("طوبي", "#A65A42", "#6E3626", "#FAF3EF", "#8A4532", CREAM),
  black: tone("أسود", "#24211F", "#0E0D0C", "#F6F3EE", "#24211F", "#E6CF9A"),
  silver: tone("فضي", "#C9CDD2", "#8E949B", "#F6F7F8", "#4A5058", DARK),
  peach: tone("خوخي", "#F2C4A8", "#D08F6B", "#FDF5F0", "#8A5236", DARK),
  white: tone("أبيض", "#FFFFFF", "#D9D6D0", "#FBFAF8", "#5E4A3A", DARK),
};
// اللون اللي يتطبق: لو اللون المختار مش من ألوان القالب، ناخذوا الأول
export const toneOf = (t, id) => (t?.tones ? TONES[t.tones.includes(id) ? id : t.tones[0]] : null);
// صور القالب بالمقاس المناسب
// لو القالب بألوان، ناخذوا صور اللون المختار
export function imagesFor(t, tone) {
  const v = t.variants?.[tone] || (t.variants && t.variants[t.tones[0]]);
  const imgs = v ? { closed: v.closed, open: v.open } : t.images || {};
  return Object.fromEntries(Object.entries(imgs).map(([k, x]) => [k, photo(x)]));
}
export const creditsFor = (t, tone) => (t.variants?.[tone] || {}).credits || t.credits || null;

// اللمسة (الحافة والختم والزخرفة): ذهبية ولا فضية. light وdark للمعة في الختم والخطوط
export const FRAME_EDGES = [
  { id: "gold", label: "ذهبية", color: "#A88A52", light: "#EAD7A4", dark: "#7A5C2A" },
  { id: "silver", label: "فضية", color: "#A3A9B1", light: "#EEF0F3", dark: "#6E747C" },
];
export const findEdge = (id) => FRAME_EDGES.find((f) => f.id === id) || FRAME_EDGES[0];
export const findShape = (id) => FRAME_SHAPES.find((f) => f.id === id) || FRAME_SHAPES[0];
export const findColor = (id) => FRAME_COLORS.find((f) => f.id === id) || FRAME_COLORS[0];

// خط الأسماء والعناوين. gf: اسمه في Google Fonts (نحملوه بس لو الزبون اختاره)
export const FONTS = [
  { id: "ruqaa", label: "رقعة", family: "Aref Ruqaa", gf: "Aref+Ruqaa:wght@700" },
  { id: "naskh", label: "نسخ", family: "Amiri", gf: "Amiri:wght@700" },
  { id: "kufi", label: "كوفي", family: "Reem Kufi", gf: "Reem+Kufi:wght@600" },
  { id: "modern", label: "عصري", family: "El Messiri", gf: "El+Messiri:wght@600" },
  { id: "fakhm", label: "فخم", family: "Rakkas", gf: "Rakkas" },
  { id: "marah", label: "مرح", family: "Marhey", gf: "Marhey:wght@600" },
];
export const findFont = (id, t) => FONTS.find((f) => f.id === id) || FONTS.find((f) => f.id === t?.font) || FONTS[0];

// الحركة اللي في الخلفية بعد ما تنفتح الدعوة
export const EFFECTS = [
  { id: "petals", label: "بتلات ورد" },
  { id: "gold", label: "لمعة ذهب" },
  { id: "stars", label: "نجوم" },
  { id: "confetti", label: "قصاصات ملونة" },
  { id: "none", label: "بلا" },
];
// القوالب القديمة بالصور كانت ديما بالورد اللي يطيح، و«هادي» بلاش
export const effectOf = (c, t) => (EFFECTS.some((e) => e.id === c.effect) ? c.effect : t?.effect || (t?.id === "hadi" ? "none" : "petals"));

// تنبيهات جاهزة (يختار منهم، ويقدر يكتب غيرهم)
export const NOTE_PRESETS = [
  "منعاً للإحراج، جنة الأطفال منازلهم",
  "التصوير ممنوع منعاً باتاً",
  "الأبيض بجميع درجاته لا يليق إلا بالعروسة",
  "الرجاء حضور المدعوين فقط",
  "نرجو الحضور قبل الموعد بنص ساعة",
];

// أسماء الليالي الجاهزة لو زاد أكثر من ليلة
export const EVENT_PRESETS = ["ليلة الحنة", "السهرية", "ليلة الزفة", "المحضر", "الجياب", "العشاء", "الصبحية"];

// الموسيقى: الزبون يختار وحدة من هني، ولا يرفع أغنيته (music = "upload"، والملف في KV عند الـWorker).
// نحطوا ملفات بلا حقوق في public/music/ ونزيدوها هني.
export const MUSIC = [
  // { id: "canon", name: "كانون (هادي)", file: "/music/canon.mp3" },
];
// حد الأغنية المرفوعة: 4 ميجا (دقيقتين لثلاث بجودة عادية)، وتبدا من الثانية اللي يختارها
export const MUSIC_MAX = 4 * 1024 * 1024;
export const MUSIC_START_MAX = 900;

// المحتوى اللي يبدا بيه المحرر: فاضي، بلا أسماء. المثال والمعاينة يحطوا [ ... ] مكان الفاضي (placeholders تحت)
export function sampleContent(templateId) {
  const t = TEMPLATES.find((x) => x.id === templateId);
  return {
    template: templateId,
    occasion: "zifaf",
    title: "", // عنوان صغير فوق (اختياري)
    frameShape: "cartouche",
    // لون الإطار يبدا بنفس لون القالب لو موجود في الإطارات
    frameColor: t?.dark ? "navy" : FRAME_COLORS.some((f) => f.id === t?.tones?.[0]) ? t.tones[0] : "sage",
    frameEdge: "gold",
    tone: t?.tones?.[0] || "", // لون القالب
    effect: t?.effect || "", // الحركة في الخلفية
    font: t?.font || "", // خط الأسماء
    hostType: "family",
    host: "",
    side: "bride", // bride = من أهل العروسة، groom = من أهل العريس
    gender: "f", // للتخرج وعيد الميلاد
    relation: "ابنة",
    name: "",
    intro: "", // سطر شعري اختياري قبل الجملة
    body: "", // نص الدعوة العادية
    events: [{ name: "", date: "", time: "20:00", venue: "", address: "", map: "" }],
    countdown: 0,
    notes: [NOTE_PRESETS[0], NOTE_PRESETS[1]],
    verse: true,
    dua: false,
    closing: "حضوركم يتم لنا الفرح والسرور",
    music: "",
    musicStart: 0,
    wishes: true, // سجل التهاني (في القوالب الكاملة)
    // كل معزوم برابط فيه اسمه: يتحدد قبل الدفع بس، وبعد التأكيد ما يتبدلش
    guestsOn: false,
    guests: [],
  };
}

// مكان الأسماء الفاضية في المثال والمعاينة: [اسم العروسة]، [اسم العائلة]... الدعوة الحقيقية ما فيهاش هذا.
// demo: «معاينة» القالب من المعرض، نعبوا حتى العنوان والقاعة باش يبان القالب كامل
export function placeholders(c, { demo = false } = {}) {
  const occ = findOccasion(c.occasion);
  const blank = (v) => typeof v !== "string" || v.trim() === "";
  const out = { ...c, events: (c.events || []).map((e) => ({ ...e })) };
  const nameLabel = occ.family ? (c.side === "groom" ? "اسم العريس" : "اسم العروسة") : "الاسم";
  if (occ.free) {
    if (blank(out.body)) out.body = "[نص الدعوة]";
  } else {
    if (blank(out.name)) out.name = `[${nameLabel}]`;
    if (blank(out.host)) out.host = c.hostType === "family" || !c.hostType ? "[اسم العائلة]" : "[الاسم]";
  }
  if (demo) {
    if (blank(out.title)) out.title = occ.family ? "أفراح [اسم العائلة]" : occ.phrase || "[عنوان صغير]";
    for (const e of out.events) {
      if (blank(e.venue)) e.venue = "[اسم القاعة]";
      if (blank(e.address)) e.address = "[المدينة]";
    }
  }
  return out;
}
export const isPlaceholder = (v) => /^\[.*\]$/.test(String(v || "").trim());

// الحدود: نفسها في المحرر وفي الـWorker
export const LIMITS = { text: 80, long: 400, events: 6, notes: 8, guests: 300, guest: 60 };
