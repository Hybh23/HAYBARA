import { notFound } from "next/navigation";
import { sectors } from "@/data/sectors";
import { pages } from "@/content/pages";
import { pageMetadata } from "@/lib/metadata";
import { SectorPage } from "@/components/sectors/SectorPage";

export const metadata = pageMetadata({ ...pages.sectors.restaurants.meta, path: "/sectors/restaurants/" });

export default function Page() {
  const sector = sectors.find((s) => s.slug === "restaurants");
  if (!sector) notFound();
  return <SectorPage sector={sector} />;
}
