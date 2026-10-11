// يولّد robots.txt: يقول لجوجل يقدر يأرشف كل الموقع، ووين الـsitemap.

import type { MetadataRoute } from "next";
import { isSet, siteConfig } from "@/config/site";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: isSet(siteConfig.url) ? `${siteConfig.url}/sitemap.xml` : undefined,
  };
}
