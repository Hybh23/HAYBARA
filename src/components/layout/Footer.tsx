import Link from "next/link";
import { isSet, navItems, sectorLinks, siteConfig, whatsappLink } from "@/config/site";
import { Logo } from "@/components/ui/Logo";
import { Container } from "@/components/ui/Section";

export function Footer() {
  const { contact, social } = siteConfig;
  const wa = whatsappLink();
  const contactItems = [
    wa && { label: "واتساب", href: wa, external: true },
    isSet(contact.phone) && { label: contact.phone, href: `tel:${contact.phone}`, ltr: true },
    isSet(contact.email) && { label: contact.email, href: `mailto:${contact.email}`, ltr: true },
  ].filter(Boolean) as { label: string; href: string; external?: boolean; ltr?: boolean }[];

  const socialItems = [
    { label: "Instagram", href: social.instagram },
    { label: "Facebook", href: social.facebook },
    { label: "TikTok", href: social.tiktok },
  ].filter((s) => isSet(s.href));

  return (
    <footer className="border-t border-line pb-24 pt-14 sm:pb-10">
      <Container>
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-1">
            <Logo />
            <p className="mt-4 max-w-xs text-[15px] text-sub">
              {siteConfig.descriptor} في {siteConfig.city}. {siteConfig.tagline}.
            </p>
          </div>

          <nav aria-label="روابط الموقع">
            <h2 className="mb-3 text-sm font-bold text-ink">الموقع</h2>
            <ul className="space-y-2 text-[15px]">
              {navItems.map((i) => (
                <li key={i.href}>
                  <Link href={i.href} className="text-sub hover:text-ink">
                    {i.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="القطاعات">
            <h2 className="mb-3 text-sm font-bold text-ink">القطاعات</h2>
            <ul className="space-y-2 text-[15px]">
              {sectorLinks.map((i) => (
                <li key={i.href}>
                  <Link href={i.href} className="text-sub hover:text-ink">
                    {i.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h2 className="mb-3 text-sm font-bold text-ink">تواصل</h2>
            <ul className="space-y-2 text-[15px]">
              {contactItems.map((c) => (
                <li key={c.href}>
                  <a
                    href={c.href}
                    className="text-sub hover:text-ink"
                    {...(c.ltr ? { dir: "ltr" } : {})}
                    {...(c.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  >
                    {c.label}
                  </a>
                </li>
              ))}
              {socialItems.map((s) => (
                <li key={s.label}>
                  <a href={s.href} className="en text-sub hover:text-ink" target="_blank" rel="noopener noreferrer">
                    {s.label}
                  </a>
                </li>
              ))}
              <li>
                <Link href="/contact/" className="text-sub hover:text-ink">
                  صفحة التواصل
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <p className="mt-12 border-t border-line pt-6 text-sm text-sub">
          © {new Date().getFullYear()} <bdi className="en">HYBARA</bdi>. كل الحقوق محفوظة.
        </p>
      </Container>
    </footer>
  );
}
