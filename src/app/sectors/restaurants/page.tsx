// صفحة قطاع المطاعم (/sectors/restaurants). التصميم كله في SectorPageLayout.

import { notFound } from "next/navigation";
import { sectors } from "@/data/sectors";
import { pages } from "@/content/pages";
import { pageSeo } from "@/lib/page-seo";
import { SectorPageLayout } from "@/components/sectors/SectorPageLayout";

export const metadata = pageSeo({ ...pages.sectors.restaurants.meta, path: "/sectors/restaurants/" });

export default function Page() {
  const sector = sectors.find((s) => s.slug === "restaurants");
  if (!sector) notFound();
  return <SectorPageLayout sector={sector} />;
}
