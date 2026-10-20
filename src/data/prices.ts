// الأسعار بالدينار الليبي. هذا المكان الوحيد اللي نبدّل فيه السعر، ويتبدل في العربي والإنجليزي مع بعض.
// الأسعار مبدئية، نراجعها بعد أول 5 عملاء. في الموقع يطلع قدام كل سعر «يبدأ من».
// أسماء الخدمات ووصفها في src/content/{ar,en}/packages.ts (نفس المفتاح).
// لو زدت خدمة جديدة: نزيدوا سعرها هني، وبعدها اسمها في الملفين.

export const prices = {
  // ===== الباقات (مرة وحدة) =====
  safra: 1050, // سفرة: للمطاعم والمقاهي
  mawid: 1650, // موعد: للعيادات
  dukkan: 1500, // دكان: للمتاجر
  // الباقة الشهرية
  dimaMaak: 950, // ديما معاك: صيانة + محتوى + إعلانات

  // ===== المواقع والأنظمة =====
  landingPage: 400,
  profileSite: 800,
  advancedSite: 1500,
  qrMenu: 350,
  orderMenu: 600,
  restaurantOrders: 1500,
  bookings: 1200,
  simpleStore: 1000,
  fullStore: 2500,
  inventoryStore: 3500,
  webApp: 2000,
  customPwa: 3000,
  loyaltyCard: 700,
  speedSeo: 300,

  // ===== إضافات للموقع =====
  pwaConvert: 300,
  push: 300,
  aiAssistant: 800,
  payments: 500,
  form: 150,
  productPreview: 250,
  domainHosting: 150,
  domainEmail: 100,
  analytics: 150,
  productEntry: 100,

  // ===== الهوية =====
  logo: 300,
  briefIdentity: 600,
  fullIdentity: 1200,
  socialTemplates: 250,
  printedMenu: 200,

  // ===== التجهيز الرقمي =====
  googleBusiness: 150,
  whatsappBusiness: 200,
  socialPages: 200,
  bot: 400,
  ordersSetup: 300,
  training: 100,
  reviewCard: 80,
  businessCard: 150,
  ideaStudy: 250, // دراسة أولية للفكرة (سعر رمزي)

  // ===== شهري ومحتوى =====
  maintenance: 150,
  contentPlan: 600,
  ads: 400,
  googleBusinessMonthly: 200,
  copywriting: 150,
  photography: 300,
  reels: 50,

  // ===== المناسبات =====
  invitation: 350,
  rsvp: 150,
  gallery: 100,
  guestName: 150,

  // ===== للطلبة (أسعار رمزية). الطالب يكتب ويبني، واحنا نراجعوا ونوجهوا =====
  studentReview: 150,
  studentSlides: 100,
  studentEditing: 80,
  studentDefense: 100,
} as const;

export type PriceKey = keyof typeof prices;

/** 5000 → "5,000" بنفس الشكل في اللغتين */
export function formatPrice(n: number) {
  return new Intl.NumberFormat("en-US").format(n);
}

/** مجموع أسعار خدمات الباقة لو الزبون ياخذهم بروحهم (باش نوريوه قداش يوفر) */
export function sumPrices(keys: readonly PriceKey[]) {
  return keys.reduce((total, k) => total + prices[k], 0);
}
