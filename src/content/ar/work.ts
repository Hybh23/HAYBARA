// قائمة المشاريع المنشورة. توا فيها مشاريع تجريبية بس (demo: true)، لين يجي شغل حقيقي.

/**
 * الأعمال. قاعدة صارمة: ما نخترعوش عملاء ولا أرقام ولا شهادات.
 * لين يتوفر شغل حقيقي، القائمة تبقى فاضية والموقع يعرض "أول أعمالنا قريب".
 * المشاريع التجريبية لازم demo: true، وتتعرض بشارة "مشروع تجريبي".
 */
export type WorkItem = {
  slug: string;
  name: string;
  sector: string;
  goal: string;
  services: string[];
  images: { src: string; alt: string }[];
  /** النتيجة بالأرقام، مثال: { value: "+40%", label: "طلبات عن طريق الواتساب" } */
  results: { value: string; label: string }[];
  testimonial?: { quote: string; author: string; role?: string };
  demo?: boolean;
  /** رابط نتفرجوا فيه على المشروع نفسه (يتفتح في صفحة جديدة) */
  link?: { href: string; label: string };
};

export const work: WorkItem[] = [
  {
    // الدعوة نفسها في public/demo/wedding/ (صفحة HTML بروحها)
    slug: "wedding-demo",
    name: "دعوة عرس: يوسف وسارة",
    sector: "مناسبات",
    goal: "دعوة تتفتح بضغطة على القلب، بموسيقى، وعد تنازلي، وأيام الفرح، والمكان، وتأكيد الحضور.",
    services: ["دعوة رقمية للمناسبات", "تأكيد الحضور", "اسم كل ضيف في دعوته"],
    images: [{ src: "/work/wedding-demo.webp", alt: "غلاف دعوة يوسف وسارة: باب قديم وقلب في النص" }],
    results: [],
    demo: true,
    link: { href: "/demo/wedding/?guest=ضيفنا", label: "افتح الدعوة" },
  },
];
