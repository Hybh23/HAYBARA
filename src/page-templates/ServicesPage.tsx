// قالب صفحة الخدمات (/services و /en/services).
// الخدمات من src/content/{ar,en}/services.ts، والعناوين من pages.ts، والأيقونات من src/data/icons.ts

import { ArrowLeft } from "lucide-react";
import { getContent } from "@/content";
import { serviceIcons } from "@/data/icons";
import { localizePath, type Lang } from "@/lib/i18n";
import { PageHero } from "@/components/ui/PageHero";
import { Container } from "@/components/ui/Section";
import { Icon } from "@/components/ui/Icon";
import { BulletList } from "@/components/ui/BulletList";
import { Button } from "@/components/ui/Button";
import { FreeAuditInvite } from "@/components/shared/FreeAuditInvite";

export function ServicesPage({ lang }: { lang: Lang }) {
  const { pages, services } = getContent(lang);
  const t = pages.services;

  return (
    <>
      <PageHero eyebrow={t.eyebrow} title={t.title} lead={t.lead}>
        {/* روابط سريعة لكل خدمة في نفس الصفحة */}
        <nav aria-label={t.eyebrow} className="mt-8 flex flex-wrap gap-2">
          {services.map((s) => (
            <a
              key={s.slug}
              href={`#${s.slug}`}
              className="inline-flex min-h-11 items-center rounded-full border border-line bg-card px-4 text-sm text-ink transition-colors hover:border-sub"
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
                  <Icon icon={serviceIcons[s.slug]} className="size-6" />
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
                {/* على الشاشات الكبيرة القائمة تنقسم عمودين */}
                <BulletList
                  items={s.includes}
                  className="sm:columns-2 sm:gap-8 sm:space-y-0 [&>li]:mb-2.5 [&>li]:break-inside-avoid"
                />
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
        <Button href={localizePath("/packages/", lang)} variant="secondary">
          {t.packagesButton}
          <ArrowLeft className="size-4 ltr:rotate-180" strokeWidth={1.75} aria-hidden="true" />
        </Button>
      </Container>

      <FreeAuditInvite lang={lang} />
    </>
  );
}
