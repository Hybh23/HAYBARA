// الفقرة اللي بصوتي (من home.note): كبيرة، على خلفية غامقة، وموقّعة، وجنبها هيبارا (شخصية الاستوديو).
// هي اللي تقول طريقة تفكيرنا، فخليناها هي الحاجة الوحيدة الملونة الكبيرة في الصفحة.
// في الوضع الداكن الخلفية تولّي لون البطاقات باش تبقى مختلفة شوية عن الصفحة.
// الرسمة في public/characters، وتتولّد من docs/character/make.py

import Image from "next/image";
import { getContent } from "@/content";
import type { Lang } from "@/lib/i18n";
import { Container } from "@/components/ui/Section";
import { LogoMark } from "@/components/ui/Logo";

export function OwnerNote({ lang }: { lang: Lang }) {
  const t = getContent(lang).home.note;
  return (
    <section className="overflow-hidden bg-brand-ink pt-20 text-brand-paper sm:pt-28 dark:bg-card dark:text-ink">
      {/* على الكمبيوتر: الفقرة والرسمة جنب بعض، والرسمة لاصقة في تحت القسم (كأنها قاعدة فيه).
          على الموبايل: الرسمة تنزل تحت الفقرة. */}
      <Container className="grid items-end gap-10 lg:grid-cols-[1.5fr_1fr] lg:gap-16">
        <figure className="pb-4 lg:pb-28">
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

        <Image
          src="/characters/hybara-calm.svg"
          alt={t.characterAlt}
          width={400}
          height={520}
          className="mx-auto block h-auto w-[260px] sm:w-[320px] lg:w-full lg:max-w-[380px]"
        />
      </Container>
    </section>
  );
}
