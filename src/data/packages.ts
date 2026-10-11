// الأسعار والباقات والاشتراكات. السعر يتعدل من هني بس.

/**
 * الباقات والأسعار — المكان الوحيد اللي يتعدل فيه السعر.
 * الأسعار مبدئية وتتراجع بعد أول 5 عملاء.
 */

export const currency = "د.ل";

export type Package = {
  slug: string;
  name: string;
  forWhom: string;
  includes: string[];
  /** يبدأ من (بالدينار الليبي) */
  priceFrom: number;
  duration: string;
  featured?: boolean;
};

export const packages: Package[] = [
  {
    slug: "launch",
    name: "انطلاقة",
    forWhom: "مشروع جديد أو ما عندوش أي تنظيم",
    includes: [
      "شعار مبسط وهوية مختصرة",
      "قوالب سوشيال",
      "صفحة هبوط",
      "إعداد واتساب بيزنس وخرائط جوجل والردود الجاهزة",
    ],
    priceFrom: 1800,
    duration: "أسبوعين",
  },
  {
    slug: "presence",
    name: "حضور",
    forWhom: "مشروع قائم يبي يظهر باحترافية",
    includes: [
      "هوية كاملة",
      "موقع أو PWA حتى 7 صفحات",
      "جلسة تصوير",
      "محتوى أول شهر",
    ],
    priceFrom: 5000,
    duration: "3–4 أسابيع",
    featured: true,
  },
  {
    slug: "sector",
    name: "باقة قطاع",
    forWhom: "مطعم، عيادة، أو متجر",
    includes: [
      "كل اللي في «حضور»",
      "أدوات القطاع: منيو QR وطلبات، أو حجوزات وتذكير، أو متجر وربط دفع",
    ],
    priceFrom: 6500,
    duration: "4–5 أسابيع",
  },
];

export type Subscription = {
  slug: string;
  name: string;
  includes: string[];
  priceFrom: number;
  suffix?: string;
};

export const subscriptions: Subscription[] = [
  {
    slug: "operate",
    name: "تشغيل",
    includes: [
      "8 منشورات بقوالب هويتك",
      "صيانة الموقع",
      "متابعة الردود الآلية",
      "تقرير شهري مختصر",
    ],
    priceFrom: 900,
  },
  {
    slug: "grow",
    name: "نمو",
    includes: [
      "12 منشوراً",
      "إدارة الإعلانات الممولة",
      "بوت",
      "تقرير مفصل",
    ],
    priceFrom: 1500,
    suffix: "+ ميزانية الإعلانات",
  },
];

export const pricingNotes = [
  "50% مقدماً قبل البدء، و50% قبل التسليم النهائي أو الإطلاق.",
  "الاشتراكات بعقد 3 أشهر على الأقل، وخصم عند دفع 6 أو 12 شهر مقدماً.",
  "طرق الدفع: كاش، تحويل مصرفي، صك مصدق، أو المحافظ الإلكترونية المحلية.",
  "الدومين والاستضافة لمواقع العملاء برسوم سنوية منفصلة.",
  "التدقيق الرقمي مجاني للمشاريع الجادة.",
  "مشاريع خاصة (Web Apps، أنظمة، تغليف، فيديو احترافي): عرض سعر حسب المشروع.",
];

export function formatPrice(n: number) {
  return new Intl.NumberFormat("en-US").format(n);
}
