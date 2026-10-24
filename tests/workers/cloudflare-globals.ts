// دوال يعطيها Cloudflare للـ Workers وما هيش في Node، باش الاختبارات تشغّل نفس الكود.
// يتحمّل قبل كل الاختبارات (setupFiles في vitest.config.ts).

import { timingSafeEqual } from "node:crypto";

// crypto.subtle.timingSafeEqual: إضافة من Cloudflare على Web Crypto
const subtle = globalThis.crypto.subtle as SubtleCrypto & { timingSafeEqual?: (a: ArrayBuffer, b: ArrayBuffer) => boolean };
if (!subtle.timingSafeEqual) {
  subtle.timingSafeEqual = (a, b) => timingSafeEqual(new Uint8Array(a), new Uint8Array(b));
}
