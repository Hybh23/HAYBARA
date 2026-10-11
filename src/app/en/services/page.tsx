// الرابط: /en/services/ — القالب في src/page-templates/ServicesPage.tsx

import { getContent } from "@/content";
import { pageSeo } from "@/lib/page-seo";
import { ServicesPage } from "@/page-templates/ServicesPage";

const lang = "en";
const c = getContent(lang);

export const metadata = pageSeo({ ...c.pages.services.meta, path: "/services/", lang });

export default function Page() {
  return <ServicesPage lang={lang} />;
}
