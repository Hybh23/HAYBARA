// يولّد sitemap.xml: قائمة بكل صفحات الموقع لجوجل. لو زدتي صفحة جديدة، زيديها في القائمة هني.

import type { MetadataRoute } from "next";
import { isSet, siteConfig } from "@/config/site";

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
  return routes.map((r) => ({
    url: `${base}${r.path}`,
    changeFrequency: "monthly",
    priority: r.priority,
  }));
}
