// الفقرة اللي بصوتي (من home.note): كبيرة وموقّعة، بروحها.
// هيبارا (الشخصية) شلناها من هني لين تترسم صح على إيد رسّام. ملفاتها قاعدة في docs/character.

import { getContent } from "@/content";
import type { Lang } from "@/lib/i18n";
import { Container } from "@/components/ui/Section";
import { LogoMark } from "@/components/ui/Logo";

export function OwnerNote({ lang }: { lang: Lang }) {
  const t = getContent(lang).home.note;
  return (
    <section className="py-20 sm:py-28">
      <Container>
        <figure className="max-w-3xl">
          <blockquote>
            <p className="font-heading text-[28px] font-medium leading-[1.6] text-ink lg:text-[34px] ltr:lg:text-[30px]">
              {t.text}
            </p>
          </blockquote>
          <figcaption className="mt-8 flex items-center gap-3 text-[22px] text-ink">
            <LogoMark className="size-7 text-accent" />
            <span className="font-brand font-bold tracking-[.05em]">{t.signature}</span>
          </figcaption>
        </figure>
      </Container>
    </section>
  );
}
