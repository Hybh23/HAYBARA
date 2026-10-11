// صفحة التواصل (/contact): زر واتساب، النموذج، والتدقيق المجاني.
// أي معلومة قيمتها TODO في src/config/site.ts ما تظهرش.

import { MapPin, MessageCircle } from "lucide-react";
import { isSet, siteConfig, whatsappLink } from "@/config/site";
import { pages } from "@/content/pages";
import { pageSeo } from "@/lib/page-seo";
import { PageHero } from "@/components/ui/PageHero";
import { Container } from "@/components/ui/Section";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { ContactForm } from "@/components/contact/ContactForm";

const t = pages.contact;

export const metadata = pageSeo({ ...t.meta, path: "/contact/" });

export default function ContactPage() {
  const { contact, social } = siteConfig;
  const wa = whatsappLink();
  const waNumber = isSet(contact.whatsapp) ? contact.whatsapp : null;
  const email = isSet(contact.email) ? contact.email : null;
  const canSend = Boolean(waNumber || email);

  const info = [
    isSet(contact.phone) && { label: t.form.phone, value: contact.phone, href: `tel:${contact.phone}`, ltr: true },
    email && { label: "البريد", value: email, href: `mailto:${email}`, ltr: true },
    isSet(social.instagram) && { label: "Instagram", value: "Instagram", href: social.instagram },
    isSet(social.facebook) && { label: "Facebook", value: "Facebook", href: social.facebook },
    isSet(social.tiktok) && { label: "TikTok", value: "TikTok", href: social.tiktok },
  ].filter(Boolean) as { label: string; value: string; href: string; ltr?: boolean }[];

  return (
    <>
      <PageHero eyebrow={t.eyebrow} title={t.title} lead={t.lead}>
        {wa && (
          <div className="mt-8">
            <Button href={wa} external size="lg" className="w-full sm:w-auto">
              <MessageCircle className="size-5" strokeWidth={1.75} aria-hidden="true" />
              {t.whatsappButton}
            </Button>
          </div>
        )}
      </PageHero>

      <section aria-label="نموذج التواصل" className="border-t border-line py-14 sm:py-20">
        <Container className="grid gap-10 lg:grid-cols-[1.4fr_1fr] lg:gap-16">
          <div className="rounded-lg border border-line bg-card p-6 sm:p-8">
            {canSend ? (
              <>
                <h2 className="mb-6 text-xl font-bold text-ink">{t.form.title}</h2>
                <ContactForm whatsappNumber={waNumber} email={email} />
              </>
            ) : (
              <p className="text-[17px] text-sub">{t.unavailable}</p>
            )}
          </div>

          <div className="space-y-6">
            <div id="audit" className="scroll-mt-24 rounded-lg border border-line bg-card p-6">
              <h2 className="text-lg font-bold text-ink">{t.auditTitle}</h2>
              <p className="mt-2 text-[15px] text-sub">{t.auditText}</p>
            </div>
            <div className="rounded-lg border border-line bg-card p-6">
              <h2 className="text-lg font-bold text-ink">{t.infoTitle}</h2>
              <ul className="mt-4 space-y-3 text-[15px]">
                {info.map((i) => (
                  <li key={i.href}>
                    <a
                      href={i.href}
                      className="text-ink underline-offset-4 hover:underline"
                      {...(i.ltr ? { dir: "ltr" } : { target: "_blank", rel: "noopener noreferrer" })}
                    >
                      {i.value}
                    </a>
                  </li>
                ))}
                <li className="flex items-start gap-2 text-sub">
                  <Icon icon={MapPin} className="mt-1 size-4 text-sub" />
                  {t.city}
                </li>
              </ul>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
