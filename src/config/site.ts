// كل معلومات التواصل الحقيقية (واتساب، هاتف، إيميل، سوشيال، الدومين)، وروابط القائمة.
// النصوص (الوصف، أسماء القائمة) مش هني: هي في src/content/ar/site.ts و src/content/en/site.ts.

/**
 * أي قيمة "TODO" تعني إنها لسا ما توفرتش: العنصر المرتبط بيها يتخفى من الواجهة.
 * ما نحطش أرقام أو إيميلات أو روابط تخمينية هني، الحقيقية بس.
 */
export const TODO = "TODO" as const;

export const siteConfig = {
  name: "HYBARA",

  /** الدومين النهائي بدون / في الآخر */
  url: "https://hybara.net.ly" as string,

  contact: {
    /** رقم واتساب بالصيغة الدولية بدون + ولا مسافات، مثال: 2189XXXXXXXX */
    whatsapp: "218942343513" as string,
    phone: TODO as string,
    email: TODO as string,
  },

  social: {
    instagram: TODO as string,
    facebook: TODO as string,
    tiktok: TODO as string,
  },
};

export function isSet(value: string | undefined | null): value is string {
  return !!value && value !== TODO;
}

/** رابط واتساب برسالة جاهزة. يرجّع null لو الرقم لسا TODO، باش الزر يتخفى */
export function whatsappLink(message: string) {
  const number = siteConfig.contact.whatsapp;
  if (!isSet(number)) return null;
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

/**
 * روابط القائمة (بالعربي). الإنجليزي ياخذ نفس الرابط تحت /en تلقائياً.
 * key = اسم الكلمة في site.nav داخل ملفات النصوص.
 */
export const navItems = [
  { path: "/services/", key: "services" },
  { path: "/packages/", key: "packages" },
  { path: "/work/", key: "work" },
  { path: "/process/", key: "process" },
  { path: "/about/", key: "about" },
  { path: "/contact/", key: "contact" },
] as const;

export const sectorLinks = [
  { path: "/sectors/restaurants/", key: "restaurants" },
  { path: "/sectors/clinics/", key: "clinics" },
] as const;
