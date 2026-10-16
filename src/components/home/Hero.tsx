// أول شاشة في الرئيسية: عنوان كبير يمسك العين، جملة وحدة، وزرين (واتساب والتدقيق).
// ما فيش صورة ولا كارت جنبه. على الشاشات الكبيرة العلامة (الدايرتين المربوطتين) كبيرة في الجنب الفاضي:
// هي شكل يخص هيبارا بروحها، وتقول الفكرة (احنا وانت مربوطين) من غير كلام.

import { ArrowLeft, MessageCircle } from "lucide-react";
import { whatsappLink } from "@/config/site";
import { getContent } from "@/content";
import { getAuditLink } from "@/lib/audit-link";
import type { Lang } from "@/lib/i18n";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Section";

export function Hero({ lang }: { lang: Lang }) {
  const { home, site } = getContent(lang);
  const t = home.hero;
  const wa = whatsappLink(site.whatsappMessage);
  const audit = getAuditLink(lang);

  return (
    <section aria-labelledby="hero-title" className="overflow-hidden pb-20 pt-14 sm:pb-28 sm:pt-24">
      <Container className="relative">
        {/* نفس رسمة الشعار، بس الخط اللي في النص في <g> لروحه باش نقدروا نحركوه (hero-link في globals.css) */}
        <svg
          viewBox="0 0 100 100"
          aria-hidden="true"
          className="pointer-events-none absolute -end-24 top-1/2 hidden size-[420px] -translate-y-1/2 text-accent xl:block"
        >
          <circle cx="30" cy="30" r="15" fill="currentColor" />
          <circle cx="70" cy="70" r="15" fill="currentColor" />
          <g transform="rotate(45 50 50)">
            <rect className="hero-link" x="15" y="43" width="70" height="14" rx="7" fill="currentColor" />
          </g>
        </svg>
        {/* العنوان على عرض أقصى محدود باش يطلع في سطرين بس */}
        <h1
          id="hero-title"
          className="relative max-w-[16ch] text-[38px] ltr:max-w-[18ch] font-extrabold leading-[1.25] text-ink sm:text-7xl lg:text-[88px] lg:leading-[1.15]"
        >
          {t.title}
        </h1>
        <p className="relative mt-8 max-w-2xl text-xl leading-relaxed text-ink sm:text-[22px]">{t.text}</p>
        <div className="relative mt-10 flex flex-col gap-3 sm:flex-row">
          {wa && (
            <Button href={wa} external size="lg">
              <MessageCircle className="size-5" strokeWidth={1.75} aria-hidden="true" />
              {t.whatsappButton}
            </Button>
          )}
          <Button
            href={audit}
            external={audit.startsWith("http")}
            size="lg"
            variant={wa ? "secondary" : "primary"}
          >
            {t.auditButton}
            <ArrowLeft className="size-5 ltr:rotate-180" strokeWidth={1.75} aria-hidden="true" />
          </Button>
        </div>
      </Container>
    </section>
  );
}
