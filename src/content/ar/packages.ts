// الباقات والاشتراكات وملاحظات الدفع (النصوص بس). الأرقام نفسها في src/data/prices.ts.

import type { PriceKey } from "@/data/prices";

export const currency = "د.ل";

export type Package = {
  slug: string;
  name: string;
  forWhom: string;
  includes: string[];
  /** مفتاح السعر في src/data/prices.ts */
  priceKey: PriceKey;
  duration: string;
  featured?: boolean;
};

export const packages: Package[] = [
  {
    slug: "launch",
    priceKey: "launch",
    name: "انطلاقة",
    forWhom: "مشروع جديد أو ما عندوش أي تنظيم",
    includes: [
      "شعار مبسط وهوية مختصرة",
      "قوالب سوشيال",
      "صفحة هبوط",
      "إعداد واتساب بيزنس وخرائط جوجل والردود الجاهزة",
    ],
    duration: "أسبوعين",
  },
  {
    slug: "presence",
    priceKey: "presence",
    name: "حضور",
    forWhom: "مشروع قائم يبي يظهر باحترافية",
    includes: [
      "هوية كاملة",
      "موقع أو PWA حتى 7 صفحات",
      "جلسة تصوير",
      "محتوى أول شهر",
    ],
    duration: "3–4 أسابيع",
    featured: true,
  },
  {
    slug: "sector",
    priceKey: "sector",
    name: "باقة قطاع",
    forWhom: "مطعم، عيادة، أو متجر",
    includes: [
      "كل اللي في «حضور»",
      "أدوات القطاع: منيو QR وطلبات، أو حجوزات وتذكير، أو متجر وربط دفع",
    ],
    duration: "4–5 أسابيع",
  },
];

export type Subscription = {
  slug: string;
  name: string;
  includes: string[];
  priceKey: PriceKey;
  suffix?: string;
};

export const subscriptions: Subscription[] = [
  {
    slug: "operate",
    priceKey: "operate",
    name: "تشغيل",
    includes: [
      "8 منشورات بقوالب هويتك",
      "صيانة الموقع",
      "متابعة الردود الآلية",
      "تقرير شهري مختصر",
    ],
  },
  {
    slug: "grow",
    priceKey: "grow",
    name: "نمو",
    includes: [
      "12 منشوراً",
      "إدارة الإعلانات الممولة",
      "بوت",
      "تقرير مفصل",
    ],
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
