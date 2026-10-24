// إعداد الاختبارات (npm test).
// اختبارات الموقع جنب ملفاتها في src/ (*.test.ts)، واللي تمر على المشروع كامل أو على الـ Workers في tests/.
// اختبارات الـ Workers ما نحطوهاش داخل babline/ ولا tazdani/، لأن الفولدرات هذي تتنشر كما هي للزوار.

import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    // نفس @/ اللي في tsconfig.json
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  test: {
    environment: "node",
    include: ["src/**/*.test.ts", "tests/**/*.test.ts"],
    // دوال Cloudflare اللي ما هيش في Node (timingSafeEqual)
    setupFiles: ["tests/workers/cloudflare-globals.ts"],
  },
});
