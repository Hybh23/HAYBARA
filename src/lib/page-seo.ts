// دالة تجهز العنوان والوصف ومعاينة الرابط (Open Graph) لكل صفحة.

import type { Metadata } from "next";
import { siteConfig } from "@/config/site";

const ogImage = {
  url: "/opengraph-image.png",
  width: 1200,
  height: 630,
  alt: `${siteConfig.name} — ${siteConfig.tagline}`,
};

/**
 * title + description + Open Graph لكل صفحة.
 * Next يستبدل openGraph متاع الـlayout كامل لما الصفحة تعرّفه، فنعاودوا كل الحقول هنا.
 */
export function pageSeo({
  title,
  description,
  path,
}: {
  title?: string;
  description: string;
  path: string;
}): Metadata {
  const fullTitle = title ? `${title} — ${siteConfig.name}` : `${siteConfig.name} — ${siteConfig.tagline}`;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      locale: "ar_LY",
      siteName: siteConfig.name,
      title: fullTitle,
      description,
      url: path,
      images: [ogImage],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [ogImage.url],
    },
  };
}
