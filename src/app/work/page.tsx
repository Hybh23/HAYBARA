import { work } from "@/data/work";
import { pages } from "@/content/pages";
import { pageMetadata } from "@/lib/metadata";
import { PageHero } from "@/components/ui/PageHero";
import { Container } from "@/components/ui/Section";
import { WorkCard } from "@/components/work/WorkCard";
import { WorkComingSoon } from "@/components/work/WorkComingSoon";
import { FinalCta } from "@/components/home/FinalCta";

const t = pages.work;

export const metadata = pageMetadata({ ...t.meta, path: "/work/" });

export default function WorkPage() {
  return (
    <>
      <PageHero eyebrow={t.eyebrow} title={t.title} lead={t.lead} />
      <section aria-label="المشاريع" className="pb-16 sm:pb-24">
        <Container>
          {work.length === 0 ? (
            <WorkComingSoon />
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {work.map((w) => (
                <WorkCard key={w.slug} item={w} />
              ))}
            </div>
          )}
        </Container>
      </section>
      <FinalCta />
    </>
  );
}
