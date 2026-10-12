// اللي يظهر بدل الأعمال لين يكون فيه مشروع حقيقي.

import { getAuditLink } from "@/lib/audit-link";
import { Button } from "@/components/ui/Button";
import { LogoMark } from "@/components/ui/Logo";
import { getContent } from "@/content";
import type { Lang } from "@/lib/i18n";

/** الحالة الافتراضية لين يتوفر شغل حقيقي منشور */
export function WorkComingSoon({ lang }: { lang: Lang }) {
  const audit = getAuditLink(lang);
  const t = getContent(lang).shared.workComingSoon;
  return (
    <div className="grid items-center gap-8 rounded-lg border border-dashed border-line p-6 sm:p-10 md:grid-cols-[1fr_auto]">
      <div>
        <h3 className="text-xl font-bold text-ink sm:text-2xl">{t.title}</h3>
        <p className="mt-3 max-w-xl text-[15px] text-sub">
          {t.text}
        </p>
        <p className="mt-3 max-w-xl text-[15px] text-ink">
          {t.invite}
        </p>
        <Button href={audit} external={audit.startsWith("http")} className="mt-6">
          {t.button}
        </Button>
      </div>
      <div aria-hidden="true" className="hidden grid-cols-3 gap-3 md:grid">
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className="flex size-20 items-center justify-center rounded-md border border-line bg-card"
          >
            {i === 4 && <LogoMark className="size-8 text-accent" />}
          </div>
        ))}
      </div>
    </div>
  );
}
