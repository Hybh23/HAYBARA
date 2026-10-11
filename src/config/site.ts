// كل معلومات التواصل الحقيقية: واتساب، هاتف، إيميل، سوشيال، الدومين.

/**
 * كل البيانات الحقيقية لـHYBARA في مكان واحد.
 * أي قيمة "TODO" تعني إنها لسا ما توفرتش: العنصر المرتبط بيها يتخفى من الواجهة.
 * ما نحطش أرقام أو إيميلات أو روابط تخمينية هني، الحقيقية بس.
 */
export const TODO = "TODO" as const;

export const siteConfig = {
  name: "HYBARA",
  tagline: "نصنع حضوراً يشبهك",
  descriptor: "استوديو إبداعي رقمي",
  description:
    "استوديو إبداعي رقمي في طرابلس. نبنيلك هوية وموقع ومحتوى، ونرتبولك طريقة استقبال الطلبات والحجوزات والدفع، بأسعار معلنة من البداية.",
  city: "طرابلس، ليبيا",

  /** الدومين النهائي بدون / في الآخر، مثال: https://example.ly */
  url: "https://hybara.net.ly" as string,

  contact: {
    /** رقم واتساب بالصيغة الدولية بدون + ولا مسافات، مثال: 2189XXXXXXXX */
    whatsapp: TODO as string,
    phone: TODO as string,
    email: TODO as string,
  },

  social: {
    instagram: TODO as string,
    facebook: TODO as string,
    tiktok: TODO as string,
  },

  /** الرسالة الجاهزة اللي تنفتح في واتساب */
  whatsappMessage: "السلام عليكم، نبي نعرف أكثر على خدمات HYBARA لمشروعي.",
  auditMessage: "السلام عليكم، نبي نطلب التدقيق الرقمي المجاني لمشروعي.",
};

export function isSet(value: string | undefined | null): value is string {
  return !!value && value !== TODO;
}

export function whatsappLink(message: string = siteConfig.whatsappMessage) {
  const number = siteConfig.contact.whatsapp;
  if (!isSet(number)) return null;
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

export const navItems = [
  { href: "/services/", label: "الخدمات" },
  { href: "/packages/", label: "الباقات والأسعار" },
  { href: "/work/", label: "الأعمال" },
  { href: "/process/", label: "طريقة الشغل" },
  { href: "/about/", label: "من نحن" },
  { href: "/contact/", label: "تواصل" },
] as const;

export const sectorLinks = [
  { href: "/sectors/restaurants/", label: "المطاعم والمقاهي" },
  { href: "/sectors/clinics/", label: "العيادات" },
] as const;
