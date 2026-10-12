// دالة تجهز العنوان والوصف ومعاينة الرابط (Open Graph) لكل صفحة، وتقول لجوجل وين نسختها باللغة الثانية.

import type { Metadata } from "next";
import { isSet, siteConfig } from "@/config/site";
import { getContent } from "@/content";
import { localizePath, type Lang } from "@/lib/i18n";

/**
 * path = رابط الصفحة بالعربي (مثلاً "/services/"). الدالة تحسب رابط الإنجليزي وحدها.
 * Next يستبدل openGraph متاع الـlayout كامل لما الصفحة تعرّفه، فنعاودوا كل الحقول هنا.
 */
export function pageSeo({
  title,
  description,
  path,
  lang,
}: {
  title?: string;
  description: string;
  path: string;
  lang: Lang;
}): Metadata {
  const site = getContent(lang).site;
  const fullTitle = title ? `${title} — ${siteConfig.name}` : site.defaultTitle;
  const ogImage = {
    url: "/opengraph-image.png",
    width: 1200,
    height: 630,
    alt: `${siteConfig.name} — ${site.tagline}`,
  };

  return {
    // بدون title: تاخذ defaultTitle كامل (للرئيسية)
    title: title ?? { absolute: site.defaultTitle },
    description,
    alternates: {
      canonical: localizePath(path, lang),
      languages: {
        ar: localizePath(path, "ar"),
        en: localizePath(path, "en"),
        "x-default": localizePath(path, "ar"),
      },
    },
    openGraph: {
      type: "website",
      locale: lang === "ar" ? "ar_LY" : "en_US",
      siteName: siteConfig.name,
      title: fullTitle,
      description,
      url: localizePath(path, lang),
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

/**
 * الإعدادات العامة لكل الموقع بلغة معينة (تنحط في الـlayout).
 * metadataBase: باش الروابط النسبية (زي صورة المعاينة) تولّي روابط كاملة بالدومين.
 */
export function layoutSeo(lang: Lang): Metadata {
  const site = getContent(lang).site;
  return {
    metadataBase: new URL(isSet(siteConfig.url) ? siteConfig.url : "http://localhost:3000"),
    applicationName: siteConfig.name,
    title: { default: site.defaultTitle, template: `%s — ${siteConfig.name}` },
    description: site.description,
  };
}
