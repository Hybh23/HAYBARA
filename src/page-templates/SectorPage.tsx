// قالب صفحة القطاع (مشترك بين المطاعم والعيادات، وبين العربي والإنجليزي): المشاكل، الحل، الباقة المناسبة.
// الباقة هي اللي sector متاعها نفس القطاع في src/content/{ar,en}/packages.ts (سفرة للمطاعم، موعد للعيادات).
// البيانات من src/content/{ar,en}/sectors.ts، والأيقونة من src/data/icons.ts

import { ArrowLeft } from "lucide-react";
import { getContent } from "@/content";
import type { Sector } from "@/content/ar/sectors";
import { sectorIcons } from "@/data/icons";
import { formatPrice, prices } from "@/data/prices";
import { localizePath, type Lang } from "@/lib/i18n";
import { PageHero } from "@/components/ui/PageHero";
import { Container } from "@/components/ui/Section";
import { Icon } from "@/components/ui/Icon";
import { BulletList } from "@/components/ui/BulletList";
import { Button } from "@/components/ui/Button";
import { FreeAuditInvite } from "@/components/shared/FreeAuditInvite";

export function SectorPage({ slug, lang }: { slug: Sector["slug"]; lang: Lang }) {
  const { pages, sectors, packages, currency } = getContent(lang);
  const t = pages.sectors;
  const copy = t[slug];
  const sector = sectors.find((s) => s.slug === slug)!;
  const pkg = packages.find((p) => p.sector === slug);

  return (
    <>
      <PageHero eyebrow={copy.eyebrow} title={copy.title} lead={copy.lead}>
        <span className="mt-8 flex size-14 items-center justify-center rounded-md border border-line bg-card">
          <Icon icon={sectorIcons[slug]} className="size-7" />
        </span>
      </PageHero>

      <section aria-labelledby="problems-title" className="border-t border-line py-14 sm:py-20">
        <Container className="grid gap-6 md:grid-cols-2">
          <div className="rounded-lg border border-line bg-card p-6 sm:p-8">
            <h2 id="problems-title" className="text-xl font-bold text-ink">
              {t.problemsTitle}
            </h2>
            <ol className="mt-5 space-y-4">
              {sector.problems.map((p, i) => (
                <li key={p} className="flex gap-3 text-[15px] text-ink">
                  <span aria-hidden="true" className="en w-5 shrink-0 text-sm font-semibold text-sub">
                    {i + 1}
                  </span>
                  {p}
                </li>
              ))}
            </ol>
          </div>
          <div className="rounded-lg border border-line bg-card p-6 sm:p-8">
            <h2 className="text-xl font-bold text-ink">{t.solutionTitle}</h2>
            <BulletList items={sector.solution} className="mt-5" />
          </div>
        </Container>
      </section>

      {pkg && (
        <section aria-labelledby="pkg-title" className="border-t border-line py-14 sm:py-20">
          <Container>
            <div className="flex flex-col gap-6 rounded-lg border border-line bg-card p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
              <div>
                <p className="text-sm text-sub">{t.packageTitle}</p>
                <h2 id="pkg-title" className="mt-1 text-2xl font-bold text-ink">
                  {pkg.name} <span className="text-base font-normal text-sub">· {pkg.forWhom}</span>
                </h2>
                <p className="mt-2 max-w-xl text-[15px] text-sub">{t.packageText}</p>
                <p className="mt-3 text-ink">
                  {pages.packages.from}{" "}
                  <bdi className="font-heading text-xl font-bold">{formatPrice(prices[pkg.priceKey])}</bdi>{" "}
                  {currency}
                </p>
              </div>
              <Button href={localizePath("/packages/", lang)} variant="secondary" className="shrink-0">
                {t.packageButton}
                <ArrowLeft className="size-4 ltr:rotate-180" strokeWidth={1.75} aria-hidden="true" />
              </Button>
            </div>
          </Container>
        </section>
      )}

      <FreeAuditInvite lang={lang} />
    </>
  );
}
