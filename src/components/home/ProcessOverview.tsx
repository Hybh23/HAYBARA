// قسم طريقة الشغل المختصر في الرئيسية (الخطوات السبعة).

import { Section } from "@/components/ui/Section";
import { Button } from "@/components/ui/Button";
import { getContent } from "@/content";
import { localizePath, type Lang } from "@/lib/i18n";

export function ProcessOverview({ lang }: { lang: Lang }) {
  const { home, processSteps } = getContent(lang);
  const t = home.process;
  return (
    <Section
      id="process"
      eyebrow={t.eyebrow}
      title={t.title}
    >
      <ol className="grid gap-x-8 gap-y-2 md:grid-cols-2 lg:grid-cols-4">
        {processSteps.map((s, i) => (
          <li key={s.title} className="flex gap-4 border-t border-line py-5">
            <span
              aria-hidden="true"
              // ‏--accent في الوضع الداكن تباينه 3:1 بس على الخلفية، فالرقم ياخذ --sub (القاعدة: الإندكو مش لون نص)
              className="en w-6 shrink-0 text-sm font-semibold text-sub"
            >
              0{i + 1}
            </span>
            <div>
              <h3 className="text-base font-bold text-ink">{s.title}</h3>
              <p className="mt-1 text-sm text-sub">{s.text}</p>
            </div>
          </li>
        ))}
      </ol>
      <div className="mt-8">
        <Button href={localizePath("/process/", lang)} variant="secondary">
          {t.button}
        </Button>
      </div>
    </Section>
  );
}
