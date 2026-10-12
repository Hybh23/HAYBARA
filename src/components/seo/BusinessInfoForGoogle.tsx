// بيانات منظمة (JSON-LD) لجوجل: اسم النشاط، المدينة، الخدمات. ما تظهرش للزائر.

import { isSet, siteConfig } from "@/config/site";
import { getContent } from "@/content";
import { localizePath, type Lang } from "@/lib/i18n";

/** structured data من نوع ProfessionalService. القيم الناقصة (TODO) ما تنزلش. */
export function BusinessInfoForGoogle({ lang }: { lang: Lang }) {
  const { site, services } = getContent(lang);
  const { contact, social } = siteConfig;
  const base = isSet(siteConfig.url) ? siteConfig.url : undefined;
  const url = base ? `${base}${localizePath("/", lang)}` : undefined;
  const sameAs = [social.instagram, social.facebook, social.tiktok].filter(isSet);

  const data = {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    name: siteConfig.name,
    description: site.description,
    slogan: site.tagline,
    url,
    logo: base ? `${base}/apple-icon.png` : undefined,
    image: base ? `${base}/opengraph-image.png` : undefined,
    telephone: isSet(contact.phone) ? contact.phone : undefined,
    email: isSet(contact.email) ? contact.email : undefined,
    sameAs: sameAs.length ? sameAs : undefined,
    priceRange: "$$",
    currenciesAccepted: "LYD",
    address: {
      "@type": "PostalAddress",
      addressLocality: "Tripoli",
      addressCountry: "LY",
    },
    areaServed: [
      { "@type": "City", name: "Tripoli" },
      { "@type": "Country", name: "Libya" },
    ],
    inLanguage: lang,
    knowsAbout: services.map((s) => s.title),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
