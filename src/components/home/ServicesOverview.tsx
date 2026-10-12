// قسم الخدمات المختصر في الرئيسية. كل بطاقة توديك لنفس الخدمة في صفحة /services.

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Section } from "@/components/ui/Section";
import { Icon } from "@/components/ui/Icon";
import { Button } from "@/components/ui/Button";
import { getContent } from "@/content";
import { localizePath, type Lang } from "@/lib/i18n";
import { serviceIcons } from "@/data/icons";

export function ServicesOverview({ lang }: { lang: Lang }) {
  const { home, services } = getContent(lang);
  const [first, ...rest] = services;
  const t = home.services;
  return (
    <Section
      id="services"
      eyebrow={t.eyebrow}
      title={t.title}
      lead={t.lead}
    >
      <div className="grid gap-4 lg:grid-cols-3">
        <Link
          href={localizePath(`/services/#${first.slug}`, lang)}
          className="group flex flex-col rounded-lg border border-line bg-card p-6 transition-colors hover:border-sub sm:p-8 lg:row-span-2"
        >
          <span className="w-fit rounded-full bg-accent px-3 py-1 text-xs font-medium text-on-accent">
            {t.featuredBadge}
          </span>
          <Icon icon={serviceIcons[first.slug]} className="mt-6 size-7" />
          <h3 className="mt-4 text-2xl font-bold text-ink">{first.title}</h3>
          <p className="mt-3 text-[15px] text-sub">{first.summary}</p>
          <ul className="mt-6 space-y-2 text-[15px] text-ink">
            {first.includes.slice(2, 8).map((x) => (
              <li key={x} className="flex gap-2">
                <span aria-hidden="true" className="mt-2.5 size-1.5 shrink-0 rounded-full bg-accent" />
                {x}
              </li>
            ))}
          </ul>
          <span className="mt-auto inline-flex items-center gap-1 pt-6 text-sm font-medium text-ink">
            {t.featuredLink}
            <ArrowLeft className="size-4 transition-transform rtl:group-hover:-translate-x-1 ltr:rotate-180 ltr:group-hover:translate-x-1" strokeWidth={1.75} aria-hidden="true" />
          </span>
        </Link>

        {rest.map((s) => (
          <Link
            key={s.slug}
            href={localizePath(`/services/#${s.slug}`, lang)}
            className="group flex flex-col rounded-lg border border-line bg-card p-6 transition-colors hover:border-sub"
          >
            <Icon icon={serviceIcons[s.slug]} className="size-6" />
            <h3 className="mt-4 text-lg font-bold text-ink">{s.title}</h3>
            <p className="mt-2 text-[15px] text-sub">{s.summary}</p>
            <ArrowLeft
              className="mt-4 size-4 text-sub transition-transform rtl:group-hover:-translate-x-1 ltr:rotate-180 ltr:group-hover:translate-x-1"
              strokeWidth={1.75}
              aria-hidden="true"
            />
          </Link>
        ))}
      </div>
      <div className="mt-8">
        <Button href={localizePath("/packages/", lang)} variant="secondary">
          {t.button}
        </Button>
      </div>
    </Section>
  );
}
