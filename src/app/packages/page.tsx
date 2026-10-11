// صفحة الباقات والأسعار (/packages). الأسعار من src/data/packages.ts.

import { Check } from "lucide-react";
import { currency, formatPrice, packages, pricingNotes, subscriptions } from "@/data/packages";
import { pages } from "@/content/pages";
import { whatsappLink } from "@/config/site";
import { getAuditLink } from "@/lib/audit-link";
import { pageSeo } from "@/lib/page-seo";
import { PageHero } from "@/components/ui/PageHero";
import { Container, Section } from "@/components/ui/Section";
import { Button } from "@/components/ui/Button";
import { FreeAuditInvite } from "@/components/shared/FreeAuditInvite";

const t = pages.packages;

export const metadata = pageSeo({ ...t.meta, path: "/packages/" });

function Price({ value, suffix }: { value: number; suffix?: string }) {
  return (
    <p className="mt-5">
      <span className="block text-sm text-sub">{t.from}</span>
      <span className="font-heading text-[34px] font-extrabold leading-tight text-ink">
        <bdi>{formatPrice(value)}</bdi> <span className="text-lg font-bold">{currency}</span>
      </span>
      {suffix && <span className="ms-1 text-sm text-sub">{suffix}</span>}
    </p>
  );
}

function Includes({ items }: { items: string[] }) {
  return (
    <ul className="mt-6 space-y-3 border-t border-line pt-6 text-[15px] text-ink">
      {items.map((x) => (
        <li key={x} className="flex gap-3">
          <Check className="mt-1 size-4 shrink-0 text-ink" strokeWidth={2} aria-hidden="true" />
          {x}
        </li>
      ))}
    </ul>
  );
}

export default function PackagesPage() {
  const cta = (name: string) => whatsappLink(t.whatsappMessage(name)) ?? getAuditLink();

  return (
    <>
      <PageHero eyebrow={t.eyebrow} title={t.title} lead={t.lead} />

      <section aria-label="الباقات" className="pb-16 sm:pb-24">
        <Container>
          <div className="grid gap-4 lg:grid-cols-3">
            {packages.map((p) => {
              const href = cta(p.name);
              return (
                <article
                  key={p.slug}
                  className={`flex flex-col rounded-lg border bg-card p-6 sm:p-8 ${
                    p.featured ? "border-accent ring-1 ring-accent" : "border-line"
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <h2 className="text-2xl font-bold text-ink">{p.name}</h2>
                    {p.featured && (
                      <span className="rounded-full bg-accent px-3 py-1 text-xs font-medium text-on-accent">
                        {t.featuredBadge}
                      </span>
                    )}
                  </div>
                  <p className="mt-2 text-[15px] text-sub">{p.forWhom}</p>
                  <Price value={p.priceFrom} />
                  <p className="mt-1 text-sm text-sub">
                    {t.durationLabel}: {p.duration}
                  </p>
                  <Includes items={p.includes} />
                  <div className="mt-auto pt-8">
                    <Button
                      href={href}
                      external={href.startsWith("http")}
                      variant={p.featured ? "primary" : "secondary"}
                      className="w-full"
                    >
                      {t.chooseButton}
                    </Button>
                  </div>
                </article>
              );
            })}
          </div>
        </Container>
      </section>

      <Section id="subscriptions" title={t.subscriptionsTitle} lead={t.subscriptionsLead}>
        <div className="grid gap-4 md:grid-cols-2">
          {subscriptions.map((s) => (
            <article key={s.slug} className="rounded-lg border border-line bg-card p-6 sm:p-8">
              <h3 className="text-xl font-bold text-ink">{s.name}</h3>
              <Price value={s.priceFrom} suffix={`${t.monthly}${s.suffix ? ` ${s.suffix}` : ""}`} />
              <Includes items={s.includes} />
            </article>
          ))}
        </div>
      </Section>

      <Section id="notes" title={t.notesTitle}>
        <ul className="grid gap-x-10 gap-y-4 text-[15px] text-ink md:grid-cols-2">
          {pricingNotes.map((n) => (
            <li key={n} className="flex gap-3 border-t border-line pt-4">
              <span aria-hidden="true" className="mt-2.5 size-1.5 shrink-0 rounded-full bg-accent" />
              {n}
            </li>
          ))}
        </ul>
      </Section>

      <FreeAuditInvite />
    </>
  );
}
