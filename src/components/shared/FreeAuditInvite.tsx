// الدعوة للتدقيق المجاني اللي في آخر أغلب الصفحات. نصوصها في src/content/ar/shared.ts و src/content/en/shared.ts.

import { Check, MessageCircle } from "lucide-react";
import { whatsappLink } from "@/config/site";
import { getAuditLink } from "@/lib/audit-link";
import { Container } from "@/components/ui/Section";
import { Button } from "@/components/ui/Button";
import { getContent } from "@/content";
import type { Lang } from "@/lib/i18n";

export function FreeAuditInvite({ lang }: { lang: Lang }) {
  const { shared, site } = getContent(lang);
  const wa = whatsappLink(site.whatsappMessage);
  const audit = getAuditLink(lang);
  const t = shared.finalCta;
  return (
    <section aria-labelledby="cta-title" className="border-t border-line py-16 sm:py-24">
      <Container>
        <div className="rounded-xl border border-line bg-card p-7 sm:p-12">
          <div className="grid gap-10 lg:grid-cols-[1.3fr_1fr] lg:items-center">
            <div>
              <h2 id="cta-title" className="text-[28px] font-bold text-ink sm:text-4xl">
                {t.title}
              </h2>
              <p className="mt-4 max-w-xl text-[17px] text-sub">
                {t.text}
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Button href={audit} external={audit.startsWith("http")} size="lg">
                  {t.auditButton}
                </Button>
                {wa && (
                  <Button href={wa} external size="lg" variant="secondary">
                    <MessageCircle className="size-5" strokeWidth={1.75} aria-hidden="true" />
                    {t.whatsappButton}
                  </Button>
                )}
              </div>
            </div>
            <ul className="space-y-3 rounded-lg border border-line bg-bg p-6">
              <li className="text-sm font-medium text-sub">{t.checksTitle}</li>
              {t.checks.map((c) => (
                <li key={c} className="flex items-center gap-3 text-[15px] text-ink">
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-full border border-line">
                    <Check className="size-3.5" strokeWidth={2} aria-hidden="true" />
                  </span>
                  {c}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Container>
    </section>
  );
}
