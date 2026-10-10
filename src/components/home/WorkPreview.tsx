import { work } from "@/data/work";
import { Section } from "@/components/ui/Section";
import { Button } from "@/components/ui/Button";
import { WorkCard } from "@/components/work/WorkCard";
import { WorkComingSoon } from "@/components/work/WorkComingSoon";

export function WorkPreview() {
  const items = work.slice(0, 3);
  return (
    <Section id="work" eyebrow="الأعمال" title="شغل حقيقي، بأرقام حقيقية">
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
              كل الأعمال
            </Button>
          </div>
        </>
      )}
    </Section>
  );
}
