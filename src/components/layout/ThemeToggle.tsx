// زر تبديل الوضع الفاتح/الداكن. يحفظ الاختيار في المتصفح (localStorage).

"use client";

import { Moon, Sun } from "lucide-react";

/** يقلب بين الفاتح والداكن ويحفظ الاختيار. الأيقونة تتبدل بـCSS باش ما يصيرش اختلاف hydration. */
export function ThemeToggle({ label }: { label: string }) {
  function toggle() {
    const root = document.documentElement;
    const isDark =
      root.dataset.theme === "dark" ||
      (!root.dataset.theme &&
        window.matchMedia("(prefers-color-scheme: dark)").matches);
    const next = isDark ? "light" : "dark";
    root.dataset.theme = next;
    try {
      localStorage.setItem("theme", next);
    } catch {}
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={label}
      className="inline-flex size-11 items-center justify-center rounded-md text-ink transition-colors hover:bg-line/60"
    >
      <Moon className="size-5 dark:hidden" strokeWidth={1.75} aria-hidden="true" />
      <Sun className="hidden size-5 dark:block" strokeWidth={1.75} aria-hidden="true" />
    </button>
  );
}
