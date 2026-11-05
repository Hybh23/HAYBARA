// قالب صفحة الباقات والأسعار (/packages و /en/packages).
// فوق: الباقات الثلاث، وتحتهم الباقة الشهرية، وبعدها قائمة أسعار كل خدمة، وآخر شي ملاحظات الدفع.
// النصوص من src/content/{ar,en}/packages.ts، والأرقام من src/data/prices.ts

import { Check, ChevronDown } from "lucide-react";
import { whatsappLink } from "@/config/site";
import { getContent } from "@/content";
import type { Package, PriceItem } from "@/content/ar/packages";
import { formatPrice, prices, sumPrices, type PriceKey } from "@/data/prices";
import { getAuditLink } from "@/lib/audit-link";
import type { Lang } from "@/lib/i18n";
import { PageHero } from "@/components/ui/PageHero";
import { Container, Section } from "@/components/ui/Section";
import { Button } from "@/components/ui/Button";
import { FreeAuditInvite } from "@/components/shared/FreeAuditInvite";

/** اسم الخدمة من قائمة الأسعار بمفتاحها، باش الباقة تاخذ نفس الاسم */
function serviceNames(lang: Lang) {
  const names = new Map<PriceKey, string>();
  for (const group of getContent(lang).priceGroups) {
    for (const item of group.items) if (item.key) names.set(item.key, item.name);
  }
  return names;
}

/** بطاقة باقة: الاسم، لمن، السعر، قداش لو بروحهم، شن فيها، والزر */
function PackageCard({ pkg, lang }: { pkg: Package; lang: Lang }) {
  const { pages, currency } = getContent(lang);
  const t = pages.packages;
  const names = serviceNames(lang);
  const separately = `${formatPrice(sumPrices(pkg.items))} ${currency}`;
  const [before, after] = t.separately.split("{price}");
  // الزر يفتح واتساب باسم الباقة لو الرقم موجود، وإلا رابط التدقيق
  const href = whatsappLink(t.whatsappMessage(pkg.name)) ?? getAuditLink(lang);

  return (
    <article className="flex flex-col rounded-lg border border-line bg-card p-6 sm:p-8">
      <h3 className="text-[28px] font-bold leading-tight text-ink">{pkg.name}</h3>
      <p className="mt-1 text-[15px] text-sub">{pkg.forWhom}</p>

      <p className="mt-6">
        <span className="block text-sm text-sub">{t.from}</span>
        <span className="font-heading text-[34px] font-extrabold leading-tight text-ink">
          <bdi>{formatPrice(prices[pkg.priceKey])}</bdi> <span className="text-lg font-bold">{currency}</span>
        </span>
        {pkg.suffix && <span className="ms-1 text-sm text-sub">{pkg.suffix}</span>}
      </p>
      {/* المجموع لو بروحهم مشطوب: هو اللي يوري إن الباقة أرخص بجد */}
      <p className="mt-1 text-sm text-sub">
        {before}
        <s>
          <bdi>{separately}</bdi>
        </s>
        {after}
      </p>

      <ul className="mt-6 space-y-3 border-t border-line pt-6 text-[15px] text-ink">
        {pkg.items.map((key) => (
          <li key={key} className="flex gap-3">
            <Check className="mt-1 size-4 shrink-0 text-ink" strokeWidth={1.75} aria-hidden="true" />
            {names.get(key)}
          </li>
        ))}
      </ul>

      {/* mt-auto يدز الزر لتحت باش الأزرار يكونوا على نفس الخط */}
      <div className="mt-auto pt-8">
        <Button href={href} external={href.startsWith("http")} variant="secondary" className="w-full">
          {t.chooseButton}
        </Button>
      </div>
    </article>
  );
}

/** سطر في قائمة الأسعار: الاسم والوصف على جنب، والسعر على الجنب الثاني */
function PriceRow({ item, lang }: { item: PriceItem; lang: Lang }) {
  const { pages, currency } = getContent(lang);
  return (
    <li className="flex flex-col gap-1 border-t border-line py-4 sm:flex-row sm:items-baseline sm:justify-between sm:gap-8">
      <div>
        <p className="text-ink">{item.name}</p>
        {item.details && <p className="mt-0.5 text-sm text-sub">{item.details}</p>}
      </div>
      <p className="shrink-0 text-ink sm:text-end">
        {item.key ? (
          <>
            <span className="text-sm text-sub">{pages.packages.from} </span>
            <bdi className="font-heading text-lg font-bold">{formatPrice(prices[item.key])}</bdi> {currency}
          </>
        ) : (
          <span className="font-heading font-bold">{item.label}</span>
        )}
        {item.note && <span className="ms-1 text-sm text-sub">{item.note}</span>}
      </p>
    </li>
  );
}

export function PackagesPage({ lang }: { lang: Lang }) {
  const { pages, packages, monthlyPackage, priceGroups, pricingNotes, currency } = getContent(lang);
  const t = pages.packages;

  return (
    <>
      <PageHero eyebrow={t.eyebrow} title={t.title} lead={t.lead} />

      <section aria-labelledby="sector-packages-title" className="pb-16 sm:pb-24">
        <Container>
          {/* عنوان لقارئ الشاشة بس: من غيره الصفحة تقفز من h1 لأسماء الباقات (h3) */}
          <h2 id="sector-packages-title" className="sr-only">
            {t.eyebrow}
          </h2>
          <div className="reveal-grid grid gap-4 lg:grid-cols-3">
            {packages.map((p) => (
              <PackageCard key={p.slug} pkg={p} lang={lang} />
            ))}
          </div>
        </Container>
      </section>

      <Section id="monthly" title={t.monthlyTitle} lead={t.monthlyLead}>
        <div className="max-w-xl">
          <PackageCard pkg={monthlyPackage} lang={lang} />
        </div>
      </Section>

      <Section id="price-list" title={t.priceListTitle} lead={t.priceListLead}>
        {/* كل قسم يتسكر ويتفتح (details من غير JS)، باش الصفحة ما تطولش برشا على الموبايل.
            وهو مسكّر يبان عدد الخدمات وأرخص سعر فيه، باش الزائر يعرف يفتح ولا لا */}
        <div className="grid items-start gap-x-10 gap-y-4 lg:grid-cols-2">
          {priceGroups.map((g) => {
            const numbers = g.items.flatMap((item) => (item.key ? [prices[item.key]] : []));
            return (
              <details key={g.slug} id={g.slug} className="group rounded-lg border border-line bg-card">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5 sm:p-6 [&::-webkit-details-marker]:hidden">
                  <span>
                    <span className="block text-xl font-bold text-ink">{g.title}</span>
                    <span className="mt-1 block text-sm text-sub">
                      {t.servicesCount(g.items.length)}
                      {numbers.length > 0 && (
                        <>
                          {" · "}
                          {t.from} <bdi>{formatPrice(Math.min(...numbers))}</bdi> {currency}
                        </>
                      )}
                    </span>
                  </span>
                  <ChevronDown
                    className="size-5 shrink-0 text-ink transition-transform group-open:rotate-180"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                </summary>
                <ul className="px-5 pb-2 sm:px-6">
                  {g.items.map((item) => (
                    <PriceRow key={item.name} item={item} lang={lang} />
                  ))}
                </ul>
              </details>
            );
          })}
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

      <FreeAuditInvite lang={lang} />
    </>
  );
}
