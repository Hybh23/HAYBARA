// صفحة من نحن (/about). النصوص في src/content/pages.ts تحت about.

import { pages } from "@/content/pages";
import { pageSeo } from "@/lib/page-seo";
import { PageHero } from "@/components/ui/PageHero";
import { Container, Section } from "@/components/ui/Section";
import { LogoMark } from "@/components/ui/Logo";
import { FreeAuditInvite } from "@/components/shared/FreeAuditInvite";

const t = pages.about;

export const metadata = pageSeo({ ...t.meta, path: "/about/" });

export default function AboutPage() {
  return (
    <>
      <PageHero eyebrow={t.eyebrow} title={t.title} />

      <section aria-label="قصتنا" className="pb-16 sm:pb-24">
        <Container className="grid gap-12 lg:grid-cols-[1.5fr_1fr]">
          <div className="space-y-6 text-lg leading-[1.9] text-ink">
            {t.paragraphs.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
          <div aria-hidden="true" className="hidden items-start justify-center lg:flex">
            <div className="flex size-64 items-center justify-center rounded-xl border border-line bg-card">
              <LogoMark className="size-28 text-accent" />
            </div>
          </div>
        </Container>
      </section>

      <Section id="values" title={t.valuesTitle}>
        <ul className="grid gap-4 md:grid-cols-3">
          {t.values.map((v) => (
            <li key={v.title} className="rounded-lg border border-line bg-card p-6">
              <h3 className="text-lg font-bold text-ink">{v.title}</h3>
              <p className="mt-2 text-[15px] text-sub">{v.text}</p>
            </li>
          ))}
        </ul>
      </Section>

      <FreeAuditInvite />
    </>
  );
}
