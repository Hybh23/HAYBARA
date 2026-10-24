// زر تبديل اللغة في الهيدر: من العربي للإنجليزي والعكس، على نفس الصفحة.
// مثال: في /services/ يودّي لـ /en/services/ ، وفي /en/services/ يرجّع لـ /services/

"use client";

import { Languages } from "lucide-react";
import { usePathname } from "next/navigation";
import { langFromPath, switchLanguagePath } from "@/lib/i18n";

export function LanguageSwitch({ label, ariaLabel }: { label: string; ariaLabel: string }) {
  const pathname = usePathname();
  const href = switchLanguagePath(pathname);
  // لغة الصفحة اللي الزر يودّيلها (باش قارئ الشاشة ينطق الكلمة صح)
  const targetLang = langFromPath(pathname) === "ar" ? "en" : "ar";

  // <a> عادي مش <Link>: كل لغة عندها layout مستقل (اتجاه الصفحة وخطوطها)، فنبوا تحميل صفحة كامل.
  return (
    <a
      href={href}
      aria-label={ariaLabel}
      lang={targetLang}
      className="inline-flex h-11 items-center gap-1.5 rounded-md px-3 text-sm font-semibold text-ink transition-colors hover:bg-line/60"
    >
      <Languages className="size-4" strokeWidth={1.75} aria-hidden="true" />
      {label}
    </a>
  );
}
