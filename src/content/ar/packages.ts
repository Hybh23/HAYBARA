// الباقات وقائمة الأسعار وملاحظات الدفع (النصوص بس). الأرقام نفسها في src/data/prices.ts.
// الباقة ما فيهاش أسماء خدمات مكتوبة: تاخذ مفاتيح من قائمة الأسعار، والاسم يجي من القائمة تحت.
// هكي لو بدلنا اسم خدمة، يتبدل في الباقة برضو.

import type { PriceKey } from "@/data/prices";

export const currency = "د.ل";

export type Package = {
  slug: "safra" | "mawid" | "dukkan" | "dimaMaak";
  priceKey: PriceKey;
  name: string;
  /** السطر اللي تحت الاسم */
  forWhom: string;
  /** الخدمات اللي في الباقة (مفاتيح من priceGroups) */
  items: PriceKey[];
  /** لو الباقة تخص صفحة قطاع، تطلع فيها */
  sector?: "restaurants" | "clinics";
  /** يطلع بعد السعر، مثلاً «في الشهر» */
  suffix?: string;
};

export const packages: Package[] = [
  {
    slug: "safra",
    priceKey: "safra",
    name: "سفرة",
    forWhom: "للمطاعم والمقاهي",
    items: ["orderMenu", "googleBusiness", "whatsappBusiness", "socialTemplates", "reviewCard"],
    sector: "restaurants",
  },
  {
    slug: "mawid",
    priceKey: "mawid",
    name: "موعد",
    forWhom: "للعيادات",
    items: ["bookings", "googleBusiness", "whatsappBusiness", "bot"],
    sector: "clinics",
  },
  {
    slug: "dukkan",
    priceKey: "dukkan",
    name: "دكان",
    forWhom: "للمتاجر",
    items: ["simpleStore", "whatsappBusiness", "productPreview", "socialTemplates", "productEntry"],
  },
];

/** الباقة الشهرية: تجمع الخدمات الشهرية الثلاث بسعر أقل */
export const monthlyPackage: Package = {
  slug: "dimaMaak",
  priceKey: "dimaMaak",
  name: "ديما معاك",
  forWhom: "بعد الإطلاق، نقعدوا معاك كل شهر",
  items: ["maintenance", "contentPlan", "ads"],
  suffix: "في الشهر + ميزانية الإعلان",
};

export type PriceItem = {
  /** مفتاح السعر في src/data/prices.ts. لو ما فيش، يطلع label بداله */
  key?: PriceKey;
  name: string;
  details?: string;
  /** يطلع بعد السعر: «في الشهر»، «للجلسة»... */
  note?: string;
  /** بدل الرقم: «مجاني»، «30% من سعر الموقع» */
  label?: string;
};

export type PriceGroup = {
  slug: string;
  title: string;
  items: PriceItem[];
};

// قائمة الأسعار كاملة، مقسمة لأقسام. الترتيب هني هو ترتيبها في الصفحة.
export const priceGroups: PriceGroup[] = [
  {
    slug: "sites",
    title: "المواقع والأنظمة",
    items: [
      { key: "landingPage", name: "صفحة هبوط", details: "صفحة وحدة، زر واتساب، مناسبة للجوال" },
      { key: "profileSite", name: "موقع تعريفي", details: "3 لين 5 صفحات، تواصل، خريطة" },
      { key: "advancedSite", name: "موقع شركة أو عيادة متقدم", details: "لين 10 صفحات، لغتين، وضع داكن، SEO كامل" },
      { key: "qrMenu", name: "منيو إلكتروني QR", details: "أقسام وأصناف وأسعار، وكود QR للطاولات" },
      { key: "orderMenu", name: "منيو بطلبات", details: "المنيو + سلة + الطلب يوصل واتساب" },
      { key: "restaurantOrders", name: "نظام طلبات مطعم", details: "منيو + طلبات + لوحة تحكم + إشعار بالطلب" },
      { key: "bookings", name: "نظام حجوزات", details: "مواعيد للعيادة أو الصالون + لوحة + تذكير" },
      { key: "simpleStore", name: "متجر بسيط", details: "منتجات + سلة + الطلب على واتساب" },
      { key: "fullStore", name: "متجر كامل", details: "حسابات، تتبع، لوحة تحكم، مدن وتوصيل" },
      { key: "inventoryStore", name: "متجر بمخزون وتقارير", details: "دفعات وصلاحية وربح وتقارير" },
      { key: "webApp", name: "نظام داخلي (Web App)", details: "مخزون، أو طلبات، أو تقارير لشغل الشركة" },
      { key: "customPwa", name: "تطبيق مخصص (PWA)", details: "يتثبت على التلفون، يشتغل أوفلاين، وفيه تنبيهات" },
      { key: "loyaltyCard", name: "بطاقة ولاء رقمية", details: "ختم مع كل زيارة، والعاشرة مجاناً" },
      { name: "إعادة تصميم موقع قديم", details: "عندك موقع بس قديم وما يخدمش", label: "70% من سعر الموقع الجديد" },
      { key: "speedSeo", name: "تسريع وتحسين موقع موجود", details: "سرعة وSEO، ونوروك الفرق بالأرقام" },
    ],
  },
  {
    slug: "addons",
    title: "إضافات للموقع",
    items: [
      { key: "pwaConvert", name: "تحويل الموقع لتطبيق يتثبت (PWA)" },
      { key: "push", name: "إشعارات Push", details: "للزبائن أو للأدمن" },
      { key: "aiAssistant", name: "مساعد ذكي (AI) داخل الموقع" },
      { key: "payments", name: "الدفع الإلكتروني في موقعك", details: "سداد، إدفعلي، والبطاقات المحلية" },
      { name: "نسخة بلغة ثانية", label: "30% من سعر الموقع" },
      { key: "form", name: "نموذج تواصل أو حجز" },
      { key: "productPreview", name: "منتجاتك تطلع بصورتها وسعرها في واتساب وجوجل" },
      { key: "domainHosting", name: "إعداد دومين واستضافة" },
      { key: "domainEmail", name: "إيميل باسم مشروعك", details: "مثلاً info@مشروعك.ly" },
      { key: "analytics", name: "ربط Meta Pixel وGoogle Analytics", details: "عشان تعرف الإعلان جابلك زبائن ولا لا" },
      { key: "productEntry", name: "إدخال المنتجات للمتجر", details: "صور وأسعار وأقسام", note: "لكل 50 منتج" },
    ],
  },
  {
    slug: "identity",
    title: "الهوية",
    items: [
      { key: "logo", name: "شعار" },
      { key: "briefIdentity", name: "هوية مختصرة", details: "شعار، ألوان، خطوط" },
      { key: "fullIdentity", name: "هوية كاملة + دليل استخدام" },
      { key: "socialTemplates", name: "قوالب سوشيال", details: "10 قوالب" },
      { key: "printedMenu", name: "منيو مطبوع" },
    ],
  },
  {
    slug: "setup",
    title: "التجهيز الرقمي",
    items: [
      { name: "تدقيق رقمي", details: "نشوفوا وضع مشروعك ونقولولك شن ينفعك توا", label: "مجاني" },
      {
        key: "ideaStudy",
        name: "دراسة أولية للفكرة",
        details: "الزبون المستهدف، المنافسين، التكاليف التقريبية، السعر، نقطة التعادل، وخطة الحضور الرقمي. مش دراسة بنكية ولا رسمية",
      },
      { key: "googleBusiness", name: "Google Business وخرائط جوجل" },
      { key: "whatsappBusiness", name: "واتساب بيزنس", details: "كتالوج، ردود سريعة، رسائل تلقائية" },
      { key: "socialPages", name: "ترتيب صفحات السوشيال" },
      { key: "bot", name: "بوت ردود آلية", details: "ماسنجر أو واتساب" },
      { key: "ordersSetup", name: "تنظيم استقبال الطلبات" },
      { key: "reviewCard", name: "كرت تقييم QR", details: "على الطاولة أو الكاونتر، يفتح صفحة التقييم في جوجل" },
      { key: "businessCard", name: "كرت أعمال رقمي", details: "QR أو NFC يحفظ رقمك وروابطك" },
      { key: "training", name: "تدريب ليك ولموظفينك", note: "للجلسة" },
    ],
  },
  {
    slug: "monthly",
    title: "شهري ومحتوى",
    items: [
      { key: "maintenance", name: "صيانة موقع وتعديلات صغيرة", note: "في الشهر" },
      { key: "contentPlan", name: "خطة محتوى + 8 منشورات", note: "في الشهر" },
      { key: "ads", name: "إدارة إعلانات ممولة", note: "في الشهر + ميزانية الإعلان" },
      { key: "googleBusinessMonthly", name: "إدارة Google Business", details: "الرد على التقييمات، منشورات، صور", note: "في الشهر" },
      { key: "copywriting", name: "كتابة محتوى موقع أو وصف 10 منتجات" },
      { key: "photography", name: "تصوير منتجات", details: "مع مصور مستقل" },
      { key: "reels", name: "مونتاج ريلز", details: "من فيديوهاتك", note: "للريل" },
    ],
  },
  {
    // هذي للناس مش للمشاريع، فتقعد آخر القائمة باش ما تلخبطش الباقي
    slug: "occasions",
    title: "المناسبات",
    items: [
      {
        key: "invitation",
        name: "دعوة رقمية للمناسبات",
        details: "صفحة متحركة بموسيقى، عد تنازلي، الوقت والمكان والخريطة، ورابط واحد ينبعت على واتساب",
      },
      { key: "rsvp", name: "إضافة: تأكيد الحضور", details: "الضيف يرد، وانت تشوف القائمة" },
      { key: "gallery", name: "إضافة: معرض صور", details: "صور الديكور والتنسيق في الدعوة نفسها" },
      { key: "guestName", name: "إضافة: اسم كل ضيف في دعوته", details: "كل ضيف يوصله رابط باسمه" },
    ],
  },
  {
    // للطلبة: نساعدوا ونراجعوا، ما نكتبوش ولا نبنيوا المشروع بدل الطالب (هذا غش أكاديمي)
    slug: "students",
    title: "للطلبة",
    items: [
      { key: "studentReview", name: "مراجعة وإشراف على مشروع التخرج (IT)", details: "انت تبني، واحنا نراجعوا الكود والتصميم ونوجهوك" },
      { key: "studentSlides", name: "تصميم العرض التقديمي", details: "من محتواك انت، بشكل مرتب وواضح" },
      { key: "studentEditing", name: "تنسيق وتدقيق لغوي للبحث", details: "للبحث اللي كتبته انت" },
      { key: "studentDefense", name: "تجهيز للمناقشة", details: "تدريب على العرض والأسئلة المتوقعة" },
    ],
  },
];

export const pricingNotes = [
  "50% مقدماً قبل ما نبداو، و50% قبل التسليم أو الإطلاق.",
  "طرق الدفع: كاش، تحويل مصرفي، أو المحافظ الإلكترونية المحلية.",
  "الخدمات الشهرية بعقد 3 أشهر على الأقل، وفيه خصم لو تدفع 6 أو 12 شهر مقدماً.",
  "ميزانية الإعلانات ديما منفصلة على سعر الخدمة.",
  "الدومين والاستضافة لموقعك برسوم سنوية منفصلة.",
  "التدقيق الرقمي مجاني للمشاريع الجادة.",
  "مشاريع خاصة (أنظمة كبيرة، فيديو احترافي): عرض سعر حسب المشروع.",
];
