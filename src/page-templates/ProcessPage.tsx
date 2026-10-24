// قالب صفحة طريقة الشغل (/process و /en/process): الخطوات السبعة، مساحة Notion، وقواعد العمل.

import { Check } from "lucide-react";
import { getContent } from "@/content";
import type { Lang } from "@/lib/i18n";
import { PageHero } from "@/components/ui/PageHero";
import { Container, Section } from "@/components/ui/Section";
import { FreeAuditInvite } from "@/components/shared/FreeAuditInvite";

export function ProcessPage({ lang }: { lang: Lang }) {
  const { pages, processSteps, workRules } = getContent(lang);
  const t = pages.process;

  return (
    <>
      <PageHero eyebrow={t.eyebrow} title={t.title} lead={t.lead} />

      <section aria-label={t.eyebrow} className="pb-16 sm:pb-24">
        <Container>
          {/* خط عمودي على جنب (border-s)، والأرقام دواير فوقه */}
          <ol className="relative space-y-0 border-s border-line ps-8 sm:ps-12">
            {processSteps.map((s, i) => (
              <li key={s.title} className="relative pb-10 last:pb-0">
                <span
                  aria-hidden="true"
                  className="en absolute -start-[calc(2rem+15px)] top-0 flex size-[30px] items-center justify-center rounded-full border border-line bg-bg text-xs font-semibold text-ink sm:-start-[calc(3rem+15px)]"
                >
                  {i + 1}
                </span>
                <h2 className="text-lg font-bold text-ink sm:text-xl">{s.title}</h2>
                <p className="mt-1 max-w-xl text-[15px] text-sub">{s.text}</p>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      <Section id="workspace" eyebrow="Workspace" title={t.workspace.title} lead={t.workspace.text}>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {t.workspace.items.map((x) => (
            <li
              key={x}
              className="flex items-center gap-3 rounded-md border border-line bg-card px-5 py-4 text-[15px] text-ink"
            >
              <Check className="size-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
              {x}
            </li>
          ))}
        </ul>
      </Section>

      <Section id="rules" title={t.rulesTitle}>
        <ul className="grid gap-4 md:grid-cols-3">
          {workRules.map((r) => (
            <li key={r} className="border-t-2 border-accent pt-4 text-[17px] font-medium text-ink">
              {r}
            </li>
          ))}
        </ul>
      </Section>

      <FreeAuditInvite lang={lang} />
    </>
  );
}
