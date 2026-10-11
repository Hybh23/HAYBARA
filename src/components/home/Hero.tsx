// أول قسم في الرئيسية: العنوان الكبير، السطر الشارح، وزري واتساب والتدقيق.

import { ArrowLeft, MessageCircle } from "lucide-react";
import { whatsappLink } from "@/config/site";
import { getAuditLink } from "@/lib/audit-link";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Section";
import { WorkspacePreview } from "./WorkspacePreview";
import { getContent } from "@/content";
import type { Lang } from "@/lib/i18n";

export function Hero({ lang }: { lang: Lang }) {
  const { home, site } = getContent(lang);
  const wa = whatsappLink(site.whatsappMessage);
  const audit = getAuditLink(lang);
  const t = home.hero;
  return (
    <section aria-labelledby="hero-title" className="overflow-hidden pb-16 pt-12 sm:pb-24 sm:pt-20">
      <Container className="grid items-center gap-12 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
        <div>
          <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-line bg-card px-3.5 py-1.5 text-sm text-sub">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-accent" />
            {t.badge}
          </p>
          <h1
            id="hero-title"
            className="text-[34px] font-extrabold leading-[1.3] text-ink sm:text-5xl sm:leading-[1.25] lg:text-[56px]"
          >
            {t.title}
          </h1>
          <p className="mt-6 max-w-xl text-lg text-sub">
            {t.text}
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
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
          <p className="mt-4 text-sm text-sub">
            {t.note}
          </p>
        </div>

        <WorkspacePreview lang={lang} />
      </Container>
    </section>
  );
}
