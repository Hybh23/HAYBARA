// الفقرة اللي بصوتي (من home.note): كبيرة، على خلفية غامقة، وموقّعة.
// هي اللي تقول طريقة تفكيرنا، فخليناها هي الحاجة الوحيدة الملونة الكبيرة في الصفحة.
// في الوضع الداكن الخلفية تولّي لون البطاقات باش تبقى مختلفة شوية عن الصفحة.

import { getContent } from "@/content";
import type { Lang } from "@/lib/i18n";
import { Container } from "@/components/ui/Section";
import { LogoMark } from "@/components/ui/Logo";

export function OwnerNote({ lang }: { lang: Lang }) {
  const t = getContent(lang).home.note;
  return (
    <section className="bg-brand-ink py-20 text-brand-paper sm:py-28 dark:bg-card dark:text-ink">
      <Container>
        <figure className="max-w-4xl">
          <blockquote>
            <p className="font-heading text-[28px] font-medium leading-[1.6] lg:text-[34px] lg:leading-[1.6] ltr:lg:text-[30px]">
              {t.text}
            </p>
          </blockquote>
          <figcaption className="mt-10 flex items-center gap-3 text-[22px]">
            <LogoMark className="size-7 text-brand-paper dark:text-accent" />
            <span className="font-brand font-bold tracking-[.05em]">{t.signature}</span>
          </figcaption>
        </figure>
      </Container>
    </section>
  );
}
