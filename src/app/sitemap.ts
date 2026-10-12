// يولّد sitemap.xml: قائمة بكل صفحات الموقع لجوجل، بالعربي والإنجليزي.
// لو زدت صفحة جديدة، نزيدها في القائمة هني (بالرابط العربي، والإنجليزي يتحسب وحده).

import type { MetadataRoute } from "next";
import { isSet, siteConfig } from "@/config/site";
import { languages, localizePath } from "@/lib/i18n";

export const dynamic = "force-static";

const routes = [
  { path: "/", priority: 1 },
  { path: "/services/", priority: 0.9 },
  { path: "/packages/", priority: 0.9 },
  { path: "/sectors/restaurants/", priority: 0.8 },
  { path: "/sectors/clinics/", priority: 0.8 },
  { path: "/process/", priority: 0.6 },
  { path: "/work/", priority: 0.6 },
  { path: "/about/", priority: 0.5 },
  { path: "/contact/", priority: 0.8 },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const base = isSet(siteConfig.url) ? siteConfig.url : "";
  // كل صفحة تطلع مرتين (عربي وإنجليزي)، وكل وحدة تشاور على أختها باللغة الثانية
  return routes.flatMap((r) =>
    languages.map((lang) => ({
      url: `${base}${localizePath(r.path, lang)}`,
      changeFrequency: "monthly" as const,
      priority: r.priority,
      alternates: {
        languages: {
          ar: `${base}${localizePath(r.path, "ar")}`,
          en: `${base}${localizePath(r.path, "en")}`,
        },
      },
    })),
  );
}
