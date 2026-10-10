import { Check, MessageCircle } from "lucide-react";
import { whatsappLink } from "@/config/site";
import { auditHref } from "@/lib/cta";
import { Container } from "@/components/ui/Section";
import { Button } from "@/components/ui/Button";

const checks = [
  "صفحاتك على السوشيال",
  "ظهورك في خرائط جوجل",
  "واتساب والردود",
  "كيف توصلك الطلبات والحجوزات",
];

export function FinalCta() {
  const wa = whatsappLink();
  const audit = auditHref();
  return (
    <section aria-labelledby="cta-title" className="border-t border-line py-16 sm:py-24">
      <Container>
        <div className="rounded-xl border border-line bg-card p-7 sm:p-12">
          <div className="grid gap-10 lg:grid-cols-[1.3fr_1fr] lg:items-center">
            <div>
              <h2 id="cta-title" className="text-[28px] font-bold text-ink sm:text-4xl">
                خلينا نشوفوا وضعك الرقمي، مجاناً
              </h2>
              <p className="mt-4 max-w-xl text-[17px] text-sub">
                نراجعوا حضور مشروعك ونبعتولك شن ناقص وشن الأولوية. لو حبيت
                نكملوا مع بعض، عندك أساس واضح. ولو لا، خوذ الملاحظات واستعملها.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Button href={audit} external={audit.startsWith("http")} size="lg">
                  اطلب تدقيقك الرقمي المجاني
                </Button>
                {wa && (
                  <Button href={wa} external size="lg" variant="secondary">
                    <MessageCircle className="size-5" strokeWidth={1.75} aria-hidden="true" />
                    ابعتلنا على واتساب
                  </Button>
                )}
              </div>
            </div>
            <ul className="space-y-3 rounded-lg border border-line bg-bg p-6">
              <li className="text-sm font-medium text-sub">شن نراجعوا في التدقيق</li>
              {checks.map((c) => (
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
