// الصفحة الرئيسية (/). ترتيب أقسامها من فوق لتحت. النصوص نفسها في src/content/home.ts.

import { Hero } from "@/components/home/Hero";
import { WhyHybara } from "@/components/home/WhyHybara";
import { ServicesOverview } from "@/components/home/ServicesOverview";
import { SectorsOverview } from "@/components/home/SectorsOverview";
import { WorkPreview } from "@/components/home/WorkPreview";
import { ProcessOverview } from "@/components/home/ProcessOverview";
import { FreeAuditInvite } from "@/components/shared/FreeAuditInvite";

export default function HomePage() {
  return (
    <>
      <Hero />
      <WhyHybara />
      <ServicesOverview />
      <SectorsOverview />
      <WorkPreview />
      <ProcessOverview />
      <FreeAuditInvite />
    </>
  );
}
