// القوالب والأسعار وقوائم الاختيار. ملف واحد يستعمله المتصفح (المعرض، المحرر، الدعوة)
// والـWorker (باش السعر يتحسب عندنا مش من المتصفح).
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
    opening: "plain", // ستارة عاجية بالأسماء، وتطلع لفوق
    cover: "",
    images: {},
  },
];

export const findTemplate = (id) => TEMPLATES.find((t) => t.id === id);

// أسماء الليالي الجاهزة في المحرر (يقدر يكتب غيرهم)
export const EVENT_PRESETS = ["ليلة الحنة", "السهرية", "ليلة الزفة", "عقد القران", "العشاء", "الصبحية", "الخطوبة"];

// الموسيقى: نحطوا الملفات في public/music/ ونزيدوها هني. لو القائمة فاضية، خانة الموسيقى تختفي من المحرر.
export const MUSIC = [
  // { id: "canon", name: "كانون (هادي)", file: "music/canon.mp3" },
];

// المحتوى الافتراضي اللي يبدا بيه المحرر، ونفسه يطلع في «شوف المثال»
export function sampleContent(templateId) {
  return {
    template: templateId,
    bride: "سارة",
    groom: "محمد",
    brideFamily: "ابنة السيد علي",
    groomFamily: "ابن السيد عمر",
    intro: "بقلوبٍ يملؤها الفرح، وبفضل الله وتوفيقه، نتشرّف بدعوتكم لمشاركتنا فرحة العمر، وحضوركم يكمّل فرحتنا.",
    events: [
      { name: "ليلة الحنة", date: "", time: "19:00", venue: "", address: "", map: "" },
      { name: "ليلة الزفة", date: "", time: "21:00", venue: "", address: "", map: "" },
    ],
    countdown: 1, // رقم الليلة اللي يحسب لها العد التنازلي (من 0)
    notes: [],
    verse: true,
    dua: true,
    closing: "بانتظاركم",
    music: "",
    // كل معزوم برابط فيه اسمه: يتحدد هني قبل الدفع بس، وبعد التأكيد ما يتبدلش
    guestsOn: false,
    guests: [],
  };
}

// الحدود: نفسها في المحرر وفي الـWorker
export const LIMITS = { text: 80, long: 400, events: 6, notes: 6, guests: 300, guest: 60 };
