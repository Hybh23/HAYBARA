// بيانات منظمة (JSON-LD) لجوجل: اسم النشاط، المدينة، الخدمات. ما تظهرش للزائر.

import { isSet, siteConfig } from "@/config/site";
import { services } from "@/data/services";

/** structured data من نوع ProfessionalService. القيم الناقصة (TODO) ما تنزلش. */
export function BusinessInfoForGoogle() {
  const { contact, social } = siteConfig;
  const url = isSet(siteConfig.url) ? siteConfig.url : undefined;
  const sameAs = [social.instagram, social.facebook, social.tiktok].filter(isSet);

  const data = {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    name: siteConfig.name,
    description: siteConfig.description,
    slogan: siteConfig.tagline,
    url,
    logo: url ? `${url}/apple-icon.png` : undefined,
    image: url ? `${url}/opengraph-image.png` : undefined,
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
    inLanguage: "ar",
    knowsAbout: services.map((s) => s.title),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
