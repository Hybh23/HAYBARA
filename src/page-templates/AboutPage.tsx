// قالب صفحة من نحن (/about و /en/about). النصوص في src/content/{ar,en}/pages.ts تحت about.

import { getContent } from "@/content";
import type { Lang } from "@/lib/i18n";
import { PageHero } from "@/components/ui/PageHero";
import { Container, Section } from "@/components/ui/Section";
import { LogoMark } from "@/components/ui/Logo";
import { FreeAuditInvite } from "@/components/shared/FreeAuditInvite";

export function AboutPage({ lang }: { lang: Lang }) {
  const t = getContent(lang).pages.about;

  return (
    <>
      <PageHero eyebrow={t.eyebrow} title={t.title} />

      <section aria-label={t.eyebrow} className="pb-16 sm:pb-24">
        <Container className="grid gap-12 lg:grid-cols-[1.5fr_1fr]">
          <div className="space-y-6 text-lg leading-[1.9] text-ink">
            {t.paragraphs.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
          {/* زينة بس: العلامة في مربع، تظهر على الشاشات الكبيرة */}
          <div aria-hidden="true" className="hidden items-start justify-center lg:flex">
            <div className="flex size-64 items-center justify-center rounded-xl border border-line bg-card">
              <LogoMark className="size-28 text-accent" />
            </div>
          </div>
        </Container>
      </section>

      <Section id="values" title={t.valuesTitle}>
        <ul className="reveal-grid grid gap-4 md:grid-cols-3">
          {t.values.map((v) => (
            <li key={v.title} className="rounded-lg border border-line bg-card p-6">
              <h3 className="text-lg font-bold text-ink">{v.title}</h3>
              <p className="mt-2 text-[15px] text-sub">{v.text}</p>
            </li>
          ))}
        </ul>
      </Section>

      <FreeAuditInvite lang={lang} />
    </>
  );
}
