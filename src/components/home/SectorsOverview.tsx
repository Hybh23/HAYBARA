// قسم القطاعين (مطاعم وعيادات) في الرئيسية.

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Section } from "@/components/ui/Section";
import { Icon } from "@/components/ui/Icon";
import { getContent } from "@/content";
import { localizePath, type Lang } from "@/lib/i18n";
import { sectorIcons } from "@/data/icons";

export function SectorsOverview({ lang }: { lang: Lang }) {
  const { home, sectors } = getContent(lang);
  const t = home.sectors;
  return (
    <Section
      id="sectors"
      eyebrow={t.eyebrow}
      title={t.title}
      lead={t.lead}
    >
      <div className="grid gap-4 md:grid-cols-2">
        {sectors.map((s) => (
          <Link
            key={s.slug}
            href={localizePath(`/sectors/${s.slug}/`, lang)}
            className="group rounded-lg border border-line bg-card p-6 transition-colors hover:border-sub sm:p-8"
          >
            <div className="flex items-center gap-3">
              <span className="flex size-12 items-center justify-center rounded-md border border-line">
                <Icon icon={sectorIcons[s.slug]} className="size-6" />
              </span>
              <h3 className="text-xl font-bold text-ink">{s.title}</h3>
            </div>
            <p className="mt-4 text-[15px] text-sub">{s.short}</p>
            <ul className="mt-5 space-y-2 border-t border-line pt-5 text-[15px] text-ink">
              {s.solution.map((x) => (
                <li key={x} className="flex gap-2">
                  <span aria-hidden="true" className="mt-2.5 size-1.5 shrink-0 rounded-full bg-accent" />
                  {x}
                </li>
              ))}
            </ul>
            <span className="mt-6 inline-flex items-center gap-1 text-sm font-medium text-ink">
              {t.link}
              <ArrowLeft className="size-4 transition-transform rtl:group-hover:-translate-x-1 ltr:rotate-180 ltr:group-hover:translate-x-1" strokeWidth={1.75} aria-hidden="true" />
            </span>
          </Link>
        ))}
      </div>
    </Section>
  );
}
