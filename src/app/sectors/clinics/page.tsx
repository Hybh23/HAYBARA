// صفحة قطاع العيادات (/sectors/clinics). التصميم كله في SectorPageLayout.

import { notFound } from "next/navigation";
import { sectors } from "@/data/sectors";
import { pages } from "@/content/pages";
import { pageSeo } from "@/lib/page-seo";
import { SectorPageLayout } from "@/components/sectors/SectorPageLayout";

export const metadata = pageSeo({ ...pages.sectors.clinics.meta, path: "/sectors/clinics/" });

export default function Page() {
  const sector = sectors.find((s) => s.slug === "clinics");
  if (!sector) notFound();
  return <SectorPageLayout sector={sector} />;
}
