// قالب الصفحة الرئيسية. ترتيب الأقسام من فوق لتحت.
// يستعمله src/app/(ar)/page.tsx (عربي) و src/app/en/page.tsx (إنجليزي). النصوص في src/content/{ar,en}/home.ts

import type { Lang } from "@/lib/i18n";
import { Hero } from "@/components/home/Hero";
import { WhyHybara } from "@/components/home/WhyHybara";
import { ServicesOverview } from "@/components/home/ServicesOverview";
import { SectorsOverview } from "@/components/home/SectorsOverview";
import { WorkPreview } from "@/components/home/WorkPreview";
import { ProcessOverview } from "@/components/home/ProcessOverview";
import { FreeAuditInvite } from "@/components/shared/FreeAuditInvite";

export function HomePage({ lang }: { lang: Lang }) {
  return (
    <>
      <Hero lang={lang} />
      <WhyHybara lang={lang} />
      <ServicesOverview lang={lang} />
      <SectorsOverview lang={lang} />
      <WorkPreview lang={lang} />
      <ProcessOverview lang={lang} />
      <FreeAuditInvite lang={lang} />
    </>
  );
}
