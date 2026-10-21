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

export const findTemplate = (id) => TEMPLATES.find((t) => t.id === id);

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

// سطر قصير للعناوين ورسالة واتساب: «حنة تسواهم»
export function shortTitle(c) {
  const occ = findOccasion(c.occasion);
  return occ.free ? c.title || c.name || "دعوة خاصة" : `${occ.phrase} ${c.name}`.trim();
}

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

// الموسيقى: نحطوا الملفات في public/music/ ونزيدوها هني. لو القائمة فاضية، خانة الموسيقى تختفي من المحرر.
export const MUSIC = [
  // { id: "canon", name: "كانون (هادي)", file: "/music/canon.mp3" },
];

// المحتوى اللي يبدا بيه المحرر، ونفسه يطلع في «شوف المثال»
export function sampleContent(templateId) {
  return {
    template: templateId,
    occasion: "zifaf",
    title: "أفراح عائلة عزيز", // عنوان صغير فوق (اختياري)
    hostType: "family",
    host: "طه عزيز",
    side: "bride", // bride = من أهل العروسة، groom = من أهل العريس
    gender: "f", // للتخرج وعيد الميلاد
    relation: "أميرة",
    name: "هديل",
    intro: "", // سطر شعري اختياري قبل الجملة
    body: "", // نص الدعوة العادية
    events: [{ name: "", date: "", time: "20:00", venue: "قاعة الغزالة", address: "", map: "" }],
    countdown: 0,
    notes: [NOTE_PRESETS[0], NOTE_PRESETS[1]],
    verse: true,
    dua: false,
    closing: "حضوركم يتم لنا الفرح والسرور",
    music: "",
    // كل معزوم برابط فيه اسمه: يتحدد قبل الدفع بس، وبعد التأكيد ما يتبدلش
    guestsOn: false,
    guests: [],
  };
}

// الحدود: نفسها في المحرر وفي الـWorker
export const LIMITS = { text: 80, long: 400, events: 6, notes: 8, guests: 300, guest: 60 };
