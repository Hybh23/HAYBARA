// الرابط: /en/about/ — القالب في src/page-templates/AboutPage.tsx

import { getContent } from "@/content";
import { pageSeo } from "@/lib/page-seo";
import { AboutPage } from "@/page-templates/AboutPage";

const lang = "en";
const c = getContent(lang);

export const metadata = pageSeo({ ...c.pages.about.meta, path: "/about/", lang });

export default function Page() {
  return <AboutPage lang={lang} />;
}
