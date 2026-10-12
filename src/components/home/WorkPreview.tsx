// قسم الأعمال في الرئيسية: أول 3 مشاريع، أو «أول أعمالنا قريب» لو ما فيش.

import { Section } from "@/components/ui/Section";
import { Button } from "@/components/ui/Button";
import { WorkCard } from "@/components/work/WorkCard";
import { WorkComingSoon } from "@/components/work/WorkComingSoon";
import { getContent } from "@/content";
import { localizePath, type Lang } from "@/lib/i18n";

export function WorkPreview({ lang }: { lang: Lang }) {
  const { home, work } = getContent(lang);
  const items = work.slice(0, 3);
  const t = home.work;
  return (
    <Section id="work" eyebrow={t.eyebrow} title={t.title}>
      {items.length === 0 ? (
        <WorkComingSoon lang={lang} />
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-3">
            {items.map((w) => (
              <WorkCard key={w.slug} item={w} lang={lang} />
            ))}
          </div>
          <div className="mt-8">
            <Button href={localizePath("/work/", lang)} variant="secondary">
              {t.button}
            </Button>
          </div>
        </>
      )}
    </Section>
  );
}
