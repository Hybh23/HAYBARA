// القوالب والأسعار وأنواع الدعوات والصياغة. ملف واحد يستعمله المتصفح (المعرض، المحرر، الدعوة)
// والـWorker (باش السعر والنص يتحسبوا عندنا مش من المتصفح).
// لو زدنا قالب: نزيدوه هني، ونحطوا صوره في img/<id>/، ونزيدوا شكله في css/invite.css لو يلزم.

export const TEMPLATES = [
  {
    id: "bab",
    name: "باب المدينة",
    price: 50,
    tag: "صور حقيقية وفتحة باب",
    opening: "door", // الضغطة تبدل صورة الباب المقفول بالمفتوح
    hint: "اضغطوا على الباب",
    alt: "باب خشب محفور داير بيه ورد",
    cover: "/img/bab/door-closed.webp",
    images: { closed: "/img/bab/door-closed.webp", open: "/img/bab/door-open.webp", paper: "/img/shared/paper.webp" },
  },
  {
    id: "waraqa",
    name: "ورقة الويستيريا",
    price: 30,
    tag: "بطاقة ورق بالورد",
    opening: "paper", // البطاقة تطلع وفيها اسم المعزوم، وتتفتح بضغطة
    cover: "/img/shared/paper.webp",
    images: { paper: "/img/shared/paper.webp" },
  },
  // ===== قوالب جاهز كودها، تستنى صورها. soon: true يخبيها من المعرض والمحرر والـWorker =====
  // لما نحطوا الصور في img/<id>/ بنفس الأسماء، نشيلوا soon ويطلعوا وحدهم.
  {
    id: "zarf",
    name: "ظرف الدانتيل",
    price: 40,
    tag: "ظرف بختم شمع أحمر يتفتح",
    opening: "envelope",
    hint: "اضغطوا على الختم",
    alt: "ظرف دانتيل أبيض عليه ختم شمع أحمر",
    cover: "/img/zarf/closed.webp",
    images: { closed: "/img/zarf/closed.webp", open: "/img/zarf/open.webp", paper: "/img/shared/paper.webp" },
    soon: true,
  },
  // الوردة: الضغطة تكبّر الوردة لين تختفي، وتبان من وراها الجنينة بنفس اللون
  {
    id: "warda-wardi",
    name: "وردة وردية",
    price: 40,
    tag: "وردة تتفتح على جنينة ورد",
    opening: "bloom",
    hint: "اضغطوا على الوردة",
    alt: "وردة وردية كبيرة",
    cover: "/img/warda-wardi/rose.webp",
    images: { closed: "/img/warda-wardi/rose.webp", open: "/img/warda-wardi/garden.webp" },
  },
  {
    id: "warda-beida",
    name: "وردة بيضاء",
    price: 40,
    tag: "وردة تتفتح على جنينة ورد",
    opening: "bloom",
    hint: "اضغطوا على الوردة",
    alt: "وردة بيضاء كبيرة",
    cover: "/img/warda-beida/rose.webp",
    images: { closed: "/img/warda-beida/rose.webp", open: "/img/warda-beida/garden.webp" },
  },
  // الغلاف: كرت بجناحين مربوطين بشريطة وختم شمع. الضغطة على الختم تفتح الجناحين.
  // نفس الصور بخمس ألوان (tools/recolor.py)، والزبون يختار. {tone} يتبدل باللون المختار.
  {
    id: "ghilaf",
    name: "الغلاف",
    price: 40,
    tag: "كرت بختم شمع، بخمس ألوان",
    opening: "gatefold",
    hint: "اضغطوا على الختم",
    alt: "كرت دعوة بجناحين مربوطين بشريطة وختم شمع",
    cover: "/img/ghilaf/closed-wine.webp",
    tones: ["wine", "rose", "sage", "blue", "gold"],
    images: {
      closed: "/img/ghilaf/closed-{tone}.webp",
      open: "/img/ghilaf/open-{tone}.webp",
      paper: "/img/ghilaf/frame-{tone}.webp",
      verse: "/img/ghilaf/columns-{tone}.webp",
    },
    soon: true, // نستنوا صور متاعنا (الصور اللي جربنا بيها شغل مصمم ثاني)
  },
  // ===== قوالب مرسومة بالكود (بلا صور): الحركة كلها CSS، والألوان من TONES، واللمسة ذهبي ولا فضي =====
  // tones: الألوان اللي يختار منهم الزبون (أول واحد هو الأساسي). effect وfont: اللي يبدا بيهم المحرر.
  {
    id: "maktoob",
    name: "الظرف المختوم",
    price: 40,
    tag: "ظرف يتفتح وتطلع منه البطاقة، واسم المعزوم على الظرف",
    opening: "envelope3d",
    hint: "اضغطوا على الختم",
    cover: "/img/covers/maktoob.webp",
    tones: ["wine", "navy", "emerald", "sage", "rose", "blush", "ivory", "black"],
    effect: "petals",
    font: "ruqaa",
  },
  {
    id: "qaws",
    name: "القوس الأندلسي",
    price: 50,
    tag: "باب بقوس وزخرفة أندلسية، يتفتح على نور",
    opening: "doors",
    hint: "اضغطوا على الباب",
    cover: "/img/covers/qaws.webp",
    tones: ["emerald", "navy", "wine", "terracotta", "sage", "black"],
    effect: "gold",
    font: "naskh",
  },
  {
    id: "layla",
    name: "ليلة",
    price: 40,
    tag: "سما ونجوم وهلال، للسهرية والحنة",
    opening: "night",
    hint: "اضغطوا على الهلال",
    cover: "/img/covers/layla.webp",
    tones: ["navy", "black", "wine", "emerald"],
    effect: "stars",
    font: "ruqaa",
    dark: true, // الدعوة كاملة على خلفية غامقة
  },
  {
    id: "sitara",
    name: "الستارة",
    price: 40,
    tag: "ستارة مخمل تنفتح على المسرح",
    opening: "curtain",
    hint: "اضغطوا باش تنفتح الستارة",
    cover: "/img/covers/sitara.webp",
    tones: ["wine", "emerald", "navy", "rose", "black"],
    effect: "gold",
    font: "naskh",
  },
  {
    id: "bitaqa",
    name: "البطاقة",
    price: 30,
    tag: "كرت ورق ينقلب، والأسماء بلمعة ذهب",
    opening: "flip",
    hint: "اضغطوا على البطاقة",
    cover: "/img/covers/bitaqa.webp",
    tones: ["ivory", "blush", "sage", "sky", "lilac", "champagne", "black"],
    effect: "none",
    font: "ruqaa",
  },
  {
    id: "lafafa",
    name: "اللفافة",
    price: 30,
    tag: "مخطوطة مختومة تنفرد قدامك",
    opening: "scroll",
    hint: "اضغطوا على الختم",
    cover: "/img/covers/lafafa.webp",
    tones: ["champagne", "ivory", "wine", "navy", "emerald"],
    effect: "none",
    font: "naskh",
  },
  {
    id: "hdiya",
    name: "الهدية",
    price: 20,
    tag: "علبة هدية تتفتح بقصاصات ملونة، للميلاد والتخرج",
    opening: "gift",
    hint: "اضغطوا على الهدية",
    cover: "/img/covers/hdiya.webp",
    tones: ["blush", "sky", "lilac", "sage", "champagne", "navy"],
    effect: "confetti",
    font: "modern",
  },
  {
    id: "hadi",
    name: "هادي",
    price: 20,
    tag: "خط وبس، بلا صور",
    opening: "plain", // ستارة عاجية بالاسم
    cover: "",
    images: {},
  },
];

// القوالب اللي جاهزة (عندها صور). المعرض والمحرر والـWorker يشوفوا هذي بس
export const READY = TEMPLATES.filter((t) => !t.soon);
export const findTemplate = (id) => READY.find((t) => t.id === id);

// ===== أنواع الدعوات =====
// family: الدعوة من أهل العريس ولا أهل العروسة. marriage: يطلعلها الآية والدعاء. free: الزبون يكتب النص بروحه
export const OCCASIONS = [
  { id: "zifaf", label: "زفاف", phrase: "حفل زفاف", family: true, marriage: true },
  { id: "henna", label: "حنة", phrase: "حنة", family: true, marriage: true },
  { id: "sahriya", label: "سهرية", phrase: "سهرية", family: true, marriage: true },
  { id: "mahdar", label: "محضر", phrase: "محضر", family: true, marriage: true },
  { id: "jiyab", label: "جياب", phrase: "جياب", family: true, marriage: true },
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
// ألوان القوالب: كل قالب عنده tones (أسماء من هني). القوالب بالصور تاخذ صورة باللون (ghilaf)،
// والقوالب المرسومة تاخذ القيم هذي كـCSS: base اللون نفسه، deep أغمق، soft خلفية فاتحة، ink لون الاسم الكبير،
// on لون الكتابة فوق base (فاتحة على الغامق، وغامقة على الفاتح). dot الدائرة الصغيرة في المحرر.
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
};
// اللون اللي يتطبق: لو اللون المختار مش من ألوان القالب، ناخذوا الأول
export const toneOf = (t, id) => (t?.tones ? TONES[t.tones.includes(id) ? id : t.tones[0]] : null);
// صور القالب باللون المختار
export function imagesFor(t, tone) {
  const pick = t.tones?.includes(tone) ? tone : t.tones?.[0];
  return Object.fromEntries(Object.entries(t.images || {}).map(([k, v]) => [k, pick ? v.replace("{tone}", pick) : v]));
}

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
    frameColor: FRAME_COLORS.some((f) => f.id === t?.tones?.[0]) ? t.tones[0] : "sage",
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
    if (blank(out.title)) out.title = occ.family ? "أفراح [اسم العائلة]" : "[عنوان صغير]";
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
