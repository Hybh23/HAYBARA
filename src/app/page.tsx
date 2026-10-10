import { Hero } from "@/components/home/Hero";
import { Differentiators } from "@/components/home/Differentiators";
import { ServicesOverview } from "@/components/home/ServicesOverview";
import { SectorsOverview } from "@/components/home/SectorsOverview";
import { WorkPreview } from "@/components/home/WorkPreview";
import { ProcessOverview } from "@/components/home/ProcessOverview";
import { FinalCta } from "@/components/home/FinalCta";

export default function HomePage() {
  return (
    <>
      <Hero />
      <Differentiators />
      <ServicesOverview />
      <SectorsOverview />
      <WorkPreview />
      <ProcessOverview />
      <FinalCta />
    </>
  );
}
