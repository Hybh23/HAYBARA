import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // نبدّلوا قائمة التجاهل الافتراضية متاع eslint-config-next
  globalIgnores([
    // اللي يتجاهله eslint-config-next من الأصل:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // سكيلز التصميم ملفات خارجية، ما نفحصوهاش
    ".claude/**",
    // بابلاين مشروع بروحه (HTML وJS عادي)، مش جزء من موقع HYBARA
    "babline/**",
    "tazdani/**",
    "daqqa/**",
    "invites/**",
    "kroutline/**",
    // فيديو الإعلان: HTML وسكربت ريندر، مش جزء من الموقع
    "promo-video/**",
  ]),
]);

export default eslintConfig;
