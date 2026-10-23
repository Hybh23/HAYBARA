// اللي يظهر بدل الأعمال لين يكون فيه مشروع حقيقي.
// المربعات فيها أيقونات المشاريع اللي درناها (من src/data/work-icons.ts).
// علامة HYBARA والمربعات الفاضية يكمّلوا آخر صف بس، فالشبكة ديما صفوف كاملة.

import { getAuditLink } from "@/lib/audit-link";
import { Button } from "@/components/ui/Button";
import { LogoMark } from "@/components/ui/Logo";
import { getContent } from "@/content";
import { workIcons } from "@/data/work-icons";
import type { Lang } from "@/lib/i18n";

/** الحالة الافتراضية لين يتوفر شغل حقيقي منشور */
export function WorkComingSoon({ lang }: { lang: Lang }) {
  const audit = getAuditLink(lang);
  const t = getContent(lang).shared.workComingSoon;
  // المربعات 3 في الصف. علامة HYBARA تطلع بس لو فيه مكان فاضي في آخر صف، باش الصفوف تكمل ديما
  const showMark = workIcons.length % 3 !== 0;
  const filled = workIcons.length + (showMark ? 1 : 0);
  const empty = Math.max(6, Math.ceil(filled / 3) * 3) - filled;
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
      {/* المربعات تطلع على الموبايل زادة (قبل كانت مخفية تحت md، وأغلب الزوار على موبايل) */}
      <ul aria-label={t.iconsLabel} className="grid grid-cols-3 gap-3 justify-self-center md:justify-self-auto">
        {workIcons.map((w) => (
          <li
            key={w.src}
            title={w.name}
            className="flex size-20 items-center justify-center rounded-md border border-line bg-card"
          >
            {/* الصور صغيرة ومحلية، فما نحتاجوش next/image */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={w.src} alt={w.name} width={56} height={56} loading="lazy" className="size-14 rounded-sm" />
          </li>
        ))}
        {showMark && (
          <li title="HYBARA" className="flex size-20 items-center justify-center rounded-md border border-line bg-card">
            <LogoMark className="size-8 text-accent" />
            <span className="sr-only">HYBARA</span>
          </li>
        )}
        {/* مربعات فاضية لين يكمل الصف: مكان المشروع الجاي */}
        {Array.from({ length: empty }).map((_, i) => (
          <li key={`empty-${i}`} aria-hidden="true" className="size-20 rounded-md border border-dashed border-line" />
        ))}
      </ul>
    </div>
  );
}
