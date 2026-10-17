// جملتي (من home.note): سطر واحد كبير، وفوقه عنوان صغير بالعلامة.
// مكانها بعد الأسعار ومثال «قبل وبعد»: الزائر شاف الأرقام والفرق، فالجملة تطمّنه إننا ما نبيعولهش اللي ما يلزمهش.

import { getContent } from "@/content";
import type { Lang } from "@/lib/i18n";
import { Container } from "@/components/ui/Section";
import { LogoMark } from "@/components/ui/Logo";

export function OwnerNote({ lang }: { lang: Lang }) {
  const t = getContent(lang).home.note;
  return (
    <section className="py-20 sm:py-28">
      <Container>
        <figure className="max-w-4xl">
          <figcaption className="flex items-center gap-2 text-sm text-sub">
            <LogoMark className="size-4 text-accent" />
            {/* dir=ltr باش اسم العلامة ما يتقلبش */}
            <span dir="ltr" className="font-brand font-semibold tracking-[.2em]">
              {t.label}
            </span>
          </figcaption>
          <blockquote className="mt-5">
            <p className="font-heading text-[26px] font-bold leading-[1.5] text-ink sm:text-[40px] ltr:sm:text-[34px]">
              {t.text}
            </p>
          </blockquote>
        </figure>
      </Container>
    </section>
  );
}
