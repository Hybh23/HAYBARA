import { Check } from "lucide-react";

/**
 * رسم توضيحي لفكرة المتابعة مرحلة بمرحلة. مش لقطة من عميل حقيقي، ومكتوب عليه "مثال".
 */
const phases = [
  { name: "التدقيق والاتفاق", state: "done" },
  { name: "الهوية", state: "done" },
  { name: "الموقع والمنيو", state: "review" },
  { name: "واتساب والخرائط", state: "todo" },
  { name: "الإطلاق", state: "todo" },
] as const;

export function WorkspacePreview() {
  return (
    <figure className="rise rise-3 relative mx-auto w-full max-w-md lg:max-w-none">
      <div
        aria-hidden="true"
        className="absolute -inset-x-6 -inset-y-8 -z-10 rounded-xl border border-dashed border-line"
      />
      <div className="rounded-xl border border-line bg-card p-5 shadow-[0_24px_48px_-28px_rgb(0_0_0/.35)] sm:p-7">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs text-sub">
              مساحة المشروع — <bdi className="en">Workspace</bdi>
            </p>
            <p className="mt-1 font-heading text-lg font-bold text-ink">مقهى على البحر</p>
          </div>
          <span className="rounded-full border border-line px-2.5 py-0.5 text-xs text-sub">مثال</span>
        </div>

        <div className="mt-5">
          <div className="flex justify-between text-xs text-sub">
            <span>التقدم</span>
            <span>
              <bdi>2</bdi> من <bdi>5</bdi> مراحل
            </span>
          </div>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-line">
            <div className="h-full w-2/5 rounded-full bg-accent" />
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
                <span className="ms-auto text-xs font-medium text-ink">بانتظار اعتمادك</span>
              )}
            </li>
          ))}
        </ol>

        <div className="mt-5 flex items-center justify-between gap-3 border-t border-line pt-4">
          <p className="text-sm text-sub">نسخة المنيو جاهزة للمراجعة</p>
          <span className="rounded-sm bg-accent px-3 py-1.5 text-sm font-medium text-on-accent">
            اعتماد
          </span>
        </div>
      </div>
      <figcaption className="sr-only">
        مثال توضيحي لمتابعة مشروع مرحلة بمرحلة في مساحة العميل.
      </figcaption>
    </figure>
  );
}
