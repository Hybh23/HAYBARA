// كل اللي يخص اللغتين: الأنواع، وتحويل الروابط بين العربي والإنجليزي.
//
// القاعدة: العربي على الروابط العادية (/services/)، والإنجليزي نفس الرابط تحت /en (/en/services/).

export type Lang = "ar" | "en";

export const languages: Lang[] = ["ar", "en"];

/** اتجاه الكتابة لكل لغة */
export function dirOf(lang: Lang) {
  return lang === "ar" ? "rtl" : "ltr";
}

/** "/services/" → "/en/services/" في الإنجليزي، وتبقى زي ما هي في العربي */
export function localizePath(path: string, lang: Lang) {
  if (lang === "ar") return path;
  return path === "/" ? "/en/" : `/en${path}`;
}

/** يشيل /en من أول الرابط: "/en/services/" → "/services/" */
export function stripLang(pathname: string) {
  if (pathname === "/en" || pathname === "/en/") return "/";
  if (pathname.startsWith("/en/")) return pathname.slice(3);
  return pathname;
}

/** نعرفوا لغة الصفحة من رابطها */
export function langFromPath(pathname: string): Lang {
  return pathname === "/en" || pathname.startsWith("/en/") ? "en" : "ar";
}

/** رابط نفس الصفحة باللغة الثانية (لزر تبديل اللغة) */
export function switchLanguagePath(pathname: string) {
  const other: Lang = langFromPath(pathname) === "ar" ? "en" : "ar";
  return localizePath(stripLang(pathname), other);
}
