// قسم «ليش HYBARA» في الرئيسية: ثلاث بطاقات للي يميزنا.

import { LayoutDashboard, Settings2, Tag } from "lucide-react";
import { getContent } from "@/content";
import type { Lang } from "@/lib/i18n";
import { Section } from "@/components/ui/Section";
import { Card } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";

const icons = [Settings2, LayoutDashboard, Tag];

export function WhyHybara({ lang }: { lang: Lang }) {
  const t = getContent(lang).home.why;
  const items = t.items.map((it, i) => ({ ...it, icon: icons[i] ?? Tag }));
  return (
    <Section
      id="why"
      eyebrow={t.eyebrow}
      title={t.title}
      lead={t.lead}
    >
      <ul className="grid gap-4 md:grid-cols-3">
        {items.map((it, i) => (
          <Card as="li" key={it.title} className="relative">
            <div className="flex items-center justify-between">
              <span className="flex size-11 items-center justify-center rounded-md border border-line">
                <Icon icon={it.icon} className="size-5" />
              </span>
              <span aria-hidden="true" className="en text-sm text-sub">
                0{i + 1}
              </span>
            </div>
            <h3 className="mt-5 text-xl font-bold text-ink">{it.title}</h3>
            <p className="mt-2 text-[15px] text-sub">{it.text}</p>
          </Card>
        ))}
      </ul>
    </Section>
  );
}
