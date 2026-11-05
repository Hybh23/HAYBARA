// «شن نديرولك، وبأي ترتيب»: الخدمات مقسمة على ثلاث مراحل (أول حاجة، بعدها، لما تكبر).
// الفكرة من الفقرة متاعي: نبداو باللي ينفع توا، ونأجلوا اللي مش مهم.
// أسماء الخدمات تجي من services.ts عن طريق الـslug، والترتيب نفسه في home.order.

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getContent } from "@/content";
import { localizePath, type Lang } from "@/lib/i18n";
import { Container } from "@/components/ui/Section";

export function ServiceOrder({ lang }: { lang: Lang }) {
  const { home, services } = getContent(lang);
  const t = home.order;
  const titleOf = (slug: string) => services.find((s) => s.slug === slug)?.title ?? slug;

  return (
    <section aria-labelledby="order-title" className="py-20 sm:py-28">
      <Container>
        <h2 id="order-title" className="max-w-[18ch] text-[28px] font-bold leading-[1.3] text-ink sm:text-[40px]">
          {t.title}
        </h2>

        {/* <ol> لأن الترتيب هني هو المعنى نفسه */}
        <ol className="reveal-grid mt-14 grid gap-14 lg:grid-cols-3 lg:gap-10">
          {t.steps.map((step) => (
            <li key={step.when}>
              <p className="font-heading text-[28px] font-bold text-ink">{step.when}</p>
              <ul className="mt-4 space-y-1">
                {step.services.map((slug) => (
                  <li key={slug}>
                    <Link
                      href={localizePath(`/services/#${slug}`, lang)}
                      className="text-[17px] font-semibold text-ink underline decoration-accent decoration-2 underline-offset-[6px] hover:decoration-[3px]"
                    >
                      {titleOf(slug)}
                    </Link>
                  </li>
                ))}
              </ul>
              <p className="mt-4 max-w-sm text-[17px] leading-relaxed text-ink">{step.text}</p>
            </li>
          ))}
        </ol>

        <Link
          href={localizePath("/services/", lang)}
          className="group mt-14 inline-flex items-center gap-2 text-[17px] font-semibold text-ink"
        >
          {t.link}
          <ArrowLeft
            className="size-5 transition-transform ltr:rotate-180 rtl:group-hover:-translate-x-1 ltr:group-hover:translate-x-1"
            strokeWidth={1.75}
            aria-hidden="true"
          />
        </Link>
      </Container>
    </section>
  );
}
