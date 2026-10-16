// الدعوة للتدقيق المجاني اللي في آخر أغلب الصفحات. نصوصها في src/content/{ar,en}/shared.ts تحت finalCta.
// بلا إطار ولا كارت: عنوان كبير، جملة، زر، وجنبهم شن نراجعوا في التدقيق.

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
    <section aria-labelledby="cta-title" className="py-20 sm:py-28">
      <Container className="grid gap-12 lg:grid-cols-[1.4fr_1fr] lg:items-end lg:gap-20">
        <div>
          <h2 id="cta-title" className="max-w-[16ch] text-[28px] font-bold leading-[1.3] text-ink sm:text-[40px]">
            {t.title}
          </h2>
          <p className="mt-6 max-w-xl text-[17px] leading-relaxed text-ink">{t.text}</p>
          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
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

        <div>
          <p className="text-[17px] font-semibold text-ink">{t.checksTitle}</p>
          <ul className="mt-4 space-y-3">
            {t.checks.map((c) => (
              <li key={c} className="flex items-start gap-3 text-[17px] text-ink">
                <Check className="mt-1.5 size-4 shrink-0 text-accent" strokeWidth={2.25} aria-hidden="true" />
                {c}
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </section>
  );
}
