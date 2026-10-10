import { auditHref } from "@/lib/cta";
import { Button } from "@/components/ui/Button";
import { LogoMark } from "@/components/ui/Logo";

/** الحالة الافتراضية لين يتوفر شغل حقيقي منشور */
export function WorkComingSoon() {
  const audit = auditHref();
  return (
    <div className="grid items-center gap-8 rounded-lg border border-dashed border-line p-6 sm:p-10 md:grid-cols-[1fr_auto]">
      <div>
        <h3 className="text-xl font-bold text-ink sm:text-2xl">أول أعمالنا قريب</h3>
        <p className="mt-3 max-w-xl text-[15px] text-sub">
          ما نبوش نحطولك صور منقولة ونقولولك هذا شغلنا. أول المشاريع قاعدة تنبني
          توا، وأول ما تنطلق تلقاها هنا بالأرقام الحقيقية.
        </p>
        <p className="mt-3 max-w-xl text-[15px] text-ink">
          تبي مشروعك يكون من الأوائل؟ أول العملاء ياخذوا اهتمام كامل، وأسعار
          الإطلاق المبدئية.
        </p>
        <Button href={audit} external={audit.startsWith("http")} className="mt-6">
          اطلب تدقيقك الرقمي المجاني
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
