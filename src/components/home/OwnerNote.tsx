// الفقرة اللي بصوتي (من home.note): كبيرة، موقّعة، وجنبها هيبارا (شخصية الاستوديو) تشير عليها.
// هيبارا صغيرة، مايلة شوية، وتطفو بهدوء (hybara-float في globals.css)، وتحتها تتلاشى بدل ما تتقص.
// في الإنجليزي الكلام على الجنب الثاني، فنقلبوا الرسمة (ltr:-scale-x-100) باش تشير عليه برضو.
// الرسمة في public/characters، وتتولّد من docs/character/make.py

import Image from "next/image";
import { getContent } from "@/content";
import type { Lang } from "@/lib/i18n";
import { Container } from "@/components/ui/Section";
import { LogoMark } from "@/components/ui/Logo";

export function OwnerNote({ lang }: { lang: Lang }) {
  const t = getContent(lang).home.note;
  return (
    <section className="py-20 sm:py-28">
      <Container className="grid items-center gap-8 lg:grid-cols-[1fr_auto] lg:gap-14">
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

        {/* الغلاف يميل ويطفو، والصورة جواه تتقلب في الإنجليزي بس */}
        <div className="hybara-float order-first mx-auto w-[170px] sm:w-[200px] lg:order-none lg:w-[240px]">
          <Image
            src="/characters/hybara-pointing.svg"
            alt={t.characterAlt}
            width={400}
            height={520}
            className="block h-auto w-full ltr:-scale-x-100 [mask-image:linear-gradient(to_bottom,black_75%,transparent)]"
          />
        </div>
      </Container>
    </section>
  );
}
