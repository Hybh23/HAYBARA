// الرابط: /en/sectors/restaurants/ — القالب في src/page-templates/SectorPage.tsx

import { getContent } from "@/content";
import { pageSeo } from "@/lib/page-seo";
import { SectorPage } from "@/page-templates/SectorPage";

const lang = "en";
const c = getContent(lang);

export const metadata = pageSeo({ ...c.pages.sectors.restaurants.meta, path: "/sectors/restaurants/", lang });

export default function Page() {
  return <SectorPage slug="restaurants" lang={lang} />;
}
