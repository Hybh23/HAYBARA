// نقطة الدخول للنصوص: نعطيها اللغة، ترجعلنا كل نصوص اللغة هذي.
//
// مثال: const t = getContent(lang); t.home.hero.title

import * as ar from "./ar";
import * as en from "./en";
import type { Lang } from "@/lib/i18n";

export function getContent(lang: Lang) {
  return lang === "en" ? en : ar;
}

export type Content = ReturnType<typeof getContent>;
