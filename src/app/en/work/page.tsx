// الرابط: /en/work/ — القالب في src/page-templates/WorkPage.tsx

import { getContent } from "@/content";
import { pageSeo } from "@/lib/page-seo";
import { WorkPage } from "@/page-templates/WorkPage";

const lang = "en";
const c = getContent(lang);

export const metadata = pageSeo({ ...c.pages.work.meta, path: "/work/", lang });

export default function Page() {
  return <WorkPage lang={lang} />;
}
