// الرابط: /en/ — القالب في src/page-templates/HomePage.tsx

import { getContent } from "@/content";
import { pageSeo } from "@/lib/page-seo";
import { HomePage } from "@/page-templates/HomePage";

const lang = "en";
const c = getContent(lang);

export const metadata = pageSeo({ ...{ description: c.site.description }, path: "/", lang });

export default function Page() {
  return <HomePage lang={lang} />;
}
