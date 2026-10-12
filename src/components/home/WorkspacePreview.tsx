// الكارت التوضيحي جنب العنوان في الرئيسية (مثال لمتابعة مشروع، مش عميل حقيقي).

import { Check } from "lucide-react";
import { getContent } from "@/content";
import type { Lang } from "@/lib/i18n";

/**
 * رسم توضيحي لفكرة المتابعة مرحلة بمرحلة. مش لقطة من عميل حقيقي، ومكتوب عليه "مثال".
 */

export function WorkspacePreview({ lang }: { lang: Lang }) {
  const { home, site } = getContent(lang);
  const t = home.workspacePreview;
  const phases = t.phases;
  const done = phases.filter((p) => p.state === "done").length;
  return (
    <figure className="relative mx-auto w-full max-w-md lg:max-w-none">
      <div
        aria-hidden="true"
        className="absolute -inset-x-6 -inset-y-8 -z-10 rounded-xl border border-dashed border-line"
      />
      <div className="rounded-xl border border-line bg-card p-5 shadow-[0_24px_48px_-28px_rgb(0_0_0/.35)] sm:p-7">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs text-sub">
              {t.label} — <bdi className="en">Workspace</bdi>
            </p>
            <p className="mt-1 font-heading text-lg font-bold text-ink">{t.projectName}</p>
          </div>
          <span className="rounded-full border border-line px-2.5 py-0.5 text-xs text-sub">{t.exampleBadge}</span>
        </div>

        <div className="mt-5">
          <div className="flex justify-between text-xs text-sub">
            <span>{t.progressLabel}</span>
            <span>
              {site.ui.phasesOf(done, phases.length)}
            </span>
          </div>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-line">
            <div className="h-full rounded-full bg-accent" style={{ width: `${(done / phases.length) * 100}%` }} />
          </div>
        </div>

        <ol className="mt-5 space-y-1">
          {phases.map((p) => (
            <li
              key={p.name}
              className={`flex items-center gap-3 rounded-md px-3 py-2.5 text-[15px] ${
                p.state === "review" ? "bg-bg ring-1 ring-line" : ""
              }`}
            >
              <span
                aria-hidden="true"
                className={`flex size-6 shrink-0 items-center justify-center rounded-full ${
                  p.state === "done"
                    ? "bg-success text-on-accent"
                    : p.state === "review"
                      ? "border-2 border-warning"
                      : "border border-line"
                }`}
              >
                {p.state === "done" && <Check className="size-3.5" strokeWidth={2.5} />}
              </span>
              <span className={p.state === "todo" ? "text-sub" : "text-ink"}>{p.name}</span>
              {p.state === "review" && (
                <span className="ms-auto text-xs font-medium text-ink">{t.reviewLabel}</span>
              )}
            </li>
          ))}
        </ol>

        <div className="mt-5 flex items-center justify-between gap-3 border-t border-line pt-4">
          <p className="text-sm text-sub">{t.footerText}</p>
          <span className="rounded-sm bg-accent px-3 py-1.5 text-sm font-medium text-on-accent">
            {t.approveButton}
          </span>
        </div>
      </div>
      <figcaption className="sr-only">
        {site.ui.workspaceCaption}
      </figcaption>
    </figure>
  );
}
