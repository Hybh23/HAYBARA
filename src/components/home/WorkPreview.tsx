// قسم الأعمال في الرئيسية: أول 3 مشاريع، أو «أول أعمالنا قريب» لو ما فيش.

import { work } from "@/data/work";
import { Section } from "@/components/ui/Section";
import { Button } from "@/components/ui/Button";
import { WorkCard } from "@/components/work/WorkCard";
import { WorkComingSoon } from "@/components/work/WorkComingSoon";
import { home } from "@/content/home";

export function WorkPreview() {
  const items = work.slice(0, 3);
  const t = home.work;
  return (
    <Section id="work" eyebrow={t.eyebrow} title={t.title}>
      {items.length === 0 ? (
        <WorkComingSoon />
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-3">
            {items.map((w) => (
              <WorkCard key={w.slug} item={w} />
            ))}
          </div>
          <div className="mt-8">
            <Button href="/work/" variant="secondary">
              {t.button}
            </Button>
          </div>
        </>
      )}
    </Section>
  );
}
