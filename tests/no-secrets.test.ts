// فحص إن ما فيش مفتاح سري ولا رقم داخلي في الملفات اللي تتنشر.
// الموقع والـ Workers كلهم ينزلوا للزوار أو لـ GitHub. ADMIN_KEY وأرقام التحويل مكانهم متغيرات Cloudflare بس.

import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = new URL("..", import.meta.url).pathname;
const SCAN = ["src", "babline", "tazdani", "kroutline", "daqqa", "invites", "public", "wrangler.jsonc"];
const SKIP = /(^|\/)\.wrangler\/|\.(png|jpe?g|webp|ico|gif|xlsx|pdf|woff2?)$|\.test\.ts$/;

function files(path: string): string[] {
  const full = join(ROOT, path);
  if (statSync(full).isFile()) return [path];
  return readdirSync(full).flatMap((name) => files(join(path, name)));
}

describe("ما فيش أسرار في الكود", () => {
  const all = SCAN.flatMap(files).filter((f) => !SKIP.test(f));

  it("لقينا ملفات نفحصوها", () => {
    expect(all.length).toBeGreaterThan(50);
  });

  it.each(all)("%s", (file) => {
    const text = readFileSync(join(ROOT, file), "utf8");
    // ADMIN_KEY لازم يجي من env، مش مكتوب
    expect(text).not.toMatch(/ADMIN_KEY\s*[:=]\s*["'`][^"'`]{6,}/);
    // مفاتيح API معروفة
    expect(text).not.toMatch(/sk-[A-Za-z0-9]{20,}|sk_live_[A-Za-z0-9]{10,}|sb_secret_[A-Za-z0-9_-]{10,}|AIza[0-9A-Za-z_-]{30,}/);
    // أرقام تحويل الرصيد (PAY_LIBYANA/PAY_MADAR) مكانها Cloudflare
    expect(text).not.toMatch(/PAY_(LIBYANA|MADAR)\s*[:=]\s*["'`]\d/);
  });
});
