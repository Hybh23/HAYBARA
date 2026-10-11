// الرابط: /en/contact/ — القالب في src/page-templates/ContactPage.tsx

import { getContent } from "@/content";
import { pageSeo } from "@/lib/page-seo";
import { ContactPage } from "@/page-templates/ContactPage";

const lang = "en";
const c = getContent(lang);

export const metadata = pageSeo({ ...c.pages.contact.meta, path: "/contact/", lang });

export default function Page() {
  return <ContactPage lang={lang} />;
}
