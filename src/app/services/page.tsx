// صفحة الخدمات (/services). البيانات من src/data/services.ts والعناوين من src/content/pages.ts.

import { ArrowLeft } from "lucide-react";
import { services } from "@/data/services";
import { pages } from "@/content/pages";
import { pageSeo } from "@/lib/page-seo";
import { PageHero } from "@/components/ui/PageHero";
import { Container } from "@/components/ui/Section";
import { Icon } from "@/components/ui/Icon";
import { BulletList } from "@/components/ui/BulletList";
import { Button } from "@/components/ui/Button";
import { FreeAuditInvite } from "@/components/shared/FreeAuditInvite";

const t = pages.services;

export const metadata = pageSeo({ ...t.meta, path: "/services/" });

export default function ServicesPage() {
  return (
    <>
      <PageHero eyebrow={t.eyebrow} title={t.title} lead={t.lead}>
        <nav aria-label="الخدمات" className="mt-8 flex flex-wrap gap-2">
          {services.map((s) => (
            <a
              key={s.slug}
              href={`#${s.slug}`}
              className="rounded-full border border-line bg-card px-4 py-2 text-sm text-ink transition-colors hover:border-sub"
            >
              {s.title}
            </a>
          ))}
        </nav>
      </PageHero>

      {services.map((s, i) => (
        <section
          key={s.slug}
          id={s.slug}
          aria-labelledby={`${s.slug}-title`}
          className="scroll-mt-20 border-t border-line py-14 sm:py-20"
        >
          <Container className="grid gap-8 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
            <div>
              <div className="flex items-center gap-3">
                <span className="flex size-12 items-center justify-center rounded-md border border-line bg-card">
                  <Icon icon={s.icon} className="size-6" />
                </span>
                <span aria-hidden="true" className="en text-sm text-sub">
                  0{i + 1}
                </span>
              </div>
              <h2 id={`${s.slug}-title`} className="mt-5 text-2xl font-bold text-ink sm:text-3xl">
                {s.title}
              </h2>
              <p className="mt-3 text-[17px] text-sub">{s.summary}</p>
              {s.note && (
                <p className="mt-4 rounded-md border border-line bg-card px-4 py-3 text-sm text-ink">
                  {s.note}
                </p>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-lg border border-line bg-card p-6 sm:col-span-2">
                <h3 className="mb-4 text-sm font-bold text-sub">{t.includesTitle}</h3>
                <BulletList items={s.includes} className="sm:columns-2 sm:gap-8 sm:space-y-0 [&>li]:mb-2.5 [&>li]:break-inside-avoid" />
              </div>
              <div className="rounded-lg border border-line bg-card p-6">
                <h3 className="mb-2 text-sm font-bold text-sub">{t.forWhomTitle}</h3>
                <p className="text-[15px] text-ink">{s.forWhom}</p>
              </div>
              <div className="rounded-lg border border-line bg-card p-6">
                <h3 className="mb-2 text-sm font-bold text-sub">{t.outcomeTitle}</h3>
                <p className="text-[15px] text-ink">{s.outcome}</p>
              </div>
            </div>
          </Container>
        </section>
      ))}

      <Container className="border-t border-line pt-10">
        <Button href="/packages/" variant="secondary">
          {t.packagesButton}
          <ArrowLeft className="size-4" strokeWidth={1.75} aria-hidden="true" />
        </Button>
      </Container>

      <FreeAuditInvite />
    </>
  );
}
