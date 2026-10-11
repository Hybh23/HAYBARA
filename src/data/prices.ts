// الأسعار بالدينار الليبي. هذا المكان الوحيد اللي نبدّل فيه السعر، ويتبدل في العربي والإنجليزي مع بعض.
// الأسعار مبدئية، نراجعها بعد أول 5 عملاء.

export const prices = {
  // الباقات (مرة وحدة)
  launch: 1800, // انطلاقة
  presence: 5000, // حضور
  sector: 6500, // باقة قطاع

  // الاشتراكات (شهرياً)
  operate: 900, // تشغيل
  grow: 1500, // نمو
} as const;

export type PriceKey = keyof typeof prices;

/** 5000 → "5,000" بنفس الشكل في اللغتين */
export function formatPrice(n: number) {
  return new Intl.NumberFormat("en-US").format(n);
}
