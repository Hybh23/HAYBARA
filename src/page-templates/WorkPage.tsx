// قالب صفحة الأعمال (/work و /en/work). لو قائمة work فاضية تظهر «أول أعمالنا قريب».

import { getContent } from "@/content";
import type { Lang } from "@/lib/i18n";
import { PageHero } from "@/components/ui/PageHero";
import { Container } from "@/components/ui/Section";
import { WorkCard } from "@/components/work/WorkCard";
import { WorkComingSoon } from "@/components/work/WorkComingSoon";
import { FreeAuditInvite } from "@/components/shared/FreeAuditInvite";

export function WorkPage({ lang }: { lang: Lang }) {
  const { pages, work } = getContent(lang);
  const t = pages.work;

  return (
    <>
      <PageHero eyebrow={t.eyebrow} title={t.title} lead={t.lead} />
      <section aria-label={t.eyebrow} className="pb-16 sm:pb-24">
        <Container>
          {work.length === 0 ? (
            <WorkComingSoon lang={lang} />
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {work.map((w) => (
                <WorkCard key={w.slug} item={w} lang={lang} />
              ))}
            </div>
          )}
        </Container>
      </section>
      <FreeAuditInvite lang={lang} />
    </>
  );
}
