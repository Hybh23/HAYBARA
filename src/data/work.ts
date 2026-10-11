// قائمة المشاريع المنشورة. فاضية لين يكون فيه شغل حقيقي.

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
};

export const work: WorkItem[] = [];
