// الرابط: /en/packages/ — القالب في src/page-templates/PackagesPage.tsx

import { getContent } from "@/content";
import { pageSeo } from "@/lib/page-seo";
import { PackagesPage } from "@/page-templates/PackagesPage";

const lang = "en";
const c = getContent(lang);

export const metadata = pageSeo({ ...c.pages.packages.meta, path: "/packages/", lang });

export default function Page() {
  return <PackagesPage lang={lang} />;
}
