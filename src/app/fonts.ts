// تحميل الخطوط الثلاثة من Google Fonts عن طريق next/font (تنحفظ مع الموقع، ما تنجابش من جوجل وقت الزيارة).

import { Alexandria, IBM_Plex_Sans_Arabic, Sora } from "next/font/google";

export const alexandria = Alexandria({
  subsets: ["arabic", "latin"],
  // خط متغير: ملف واحد يغطي 500/700/800 بدل ثلاث ملفات
  weight: "variable",
  display: "swap",
  variable: "--font-alexandria",
  fallback: ["Tahoma", "sans-serif"],
});

export const plexArabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic", "latin"],
  // 400 للنص و600 للأزرار والتأكيد. شلنا 500 باش الصفحة تحمّل ملفين خط أقل والعنوان يظهر أسرع (LCP).
  // لو رجعنا 500، نرجعوه هني وفي CLAUDE.md، ونشيلوا الاختبار اللي يمنع font-medium.
  weight: ["400", "600"],
  display: "swap",
  variable: "--font-plex-arabic",
  fallback: ["Tahoma", "sans-serif"],
});

export const sora = Sora({
  subsets: ["latin"],
  weight: "variable",
  // يستعمل للوقو بس، فما يستاهلش يزاحم خطوط النص العربي في التحميل الأول
  preload: false,
  display: "swap",
  variable: "--font-sora",
  fallback: ["Tahoma", "sans-serif"],
});
