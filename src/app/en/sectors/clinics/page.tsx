// الرابط: /en/sectors/clinics/ — القالب في src/page-templates/SectorPage.tsx

import { getContent } from "@/content";
import { pageSeo } from "@/lib/page-seo";
import { SectorPage } from "@/page-templates/SectorPage";

const lang = "en";
const c = getContent(lang);

export const metadata = pageSeo({ ...c.pages.sectors.clinics.meta, path: "/sectors/clinics/", lang });

export default function Page() {
  return <SectorPage slug="clinics" lang={lang} />;
}
