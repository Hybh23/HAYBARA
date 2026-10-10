import { processSteps } from "@/data/process";
import { Section } from "@/components/ui/Section";
import { Button } from "@/components/ui/Button";

export function ProcessOverview() {
  return (
    <Section
      id="process"
      eyebrow="طريقة الشغل"
      title="سبع خطوات، وانت معانا في كل وحدة"
    >
      <ol className="grid gap-x-8 gap-y-2 md:grid-cols-2 lg:grid-cols-4">
        {processSteps.map((s, i) => (
          <li key={s.title} className="flex gap-4 border-t border-line py-5">
            <span
              aria-hidden="true"
              className="en w-6 shrink-0 text-sm font-semibold text-accent"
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
        <Button href="/process/" variant="secondary">
          تفاصيل طريقة الشغل
        </Button>
      </div>
    </Section>
  );
}
