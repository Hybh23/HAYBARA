// الرابط: /process/ — القالب في src/page-templates/ProcessPage.tsx

import { getContent } from "@/content";
import { pageSeo } from "@/lib/page-seo";
import { ProcessPage } from "@/page-templates/ProcessPage";

const lang = "ar";
const c = getContent(lang);

export const metadata = pageSeo({ ...c.pages.process.meta, path: "/process/", lang });

export default function Page() {
  return <ProcessPage lang={lang} />;
}
