import { ArrowLeft, MessageCircle } from "lucide-react";
import { whatsappLink } from "@/config/site";
import { auditHref } from "@/lib/cta";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Section";
import { WorkspacePreview } from "./WorkspacePreview";

export function Hero() {
  const wa = whatsappLink();
  const audit = auditHref();
  return (
    <section aria-labelledby="hero-title" className="overflow-hidden pb-16 pt-12 sm:pb-24 sm:pt-20">
      <Container className="grid items-center gap-12 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
        <div>
          <p className="rise mb-5 inline-flex items-center gap-2 rounded-full border border-line bg-card px-3.5 py-1.5 text-sm text-sub">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-accent" />
            استوديو إبداعي رقمي — طرابلس
          </p>
          <h1
            id="hero-title"
            className="rise rise-2 text-[34px] font-extrabold leading-[1.3] text-ink sm:text-5xl sm:leading-[1.25] lg:text-[56px]"
          >
            نبني حضوراً رقمياً يليق بمشروعك
          </h1>
          <p className="rise rise-3 mt-6 max-w-xl text-lg text-sub">
            هوية، موقع، ومحتوى. وفوقهم نرتبولك طريقة شغلك مع الزبائن: الطلبات
            والردود والحجوزات والدفع. بأسعار تعرفها من البداية.
          </p>
          <div className="rise rise-3 mt-9 flex flex-col gap-3 sm:flex-row">
            {wa && (
              <Button href={wa} external size="lg">
                <MessageCircle className="size-5" strokeWidth={1.75} aria-hidden="true" />
                ابعتلنا على واتساب
              </Button>
            )}
            <Button
              href={audit}
              external={audit.startsWith("http")}
              size="lg"
              variant={wa ? "secondary" : "primary"}
            >
              اطلب تدقيقك الرقمي المجاني
              <ArrowLeft className="size-5" strokeWidth={1.75} aria-hidden="true" />
            </Button>
          </div>
          <p className="mt-4 text-sm text-sub">
            التدقيق مجاني: نشوفوا وضعك الرقمي ونقولولك شن ناقص، بلا أي التزام.
          </p>
        </div>

        <WorkspacePreview />
      </Container>
    </section>
  );
}
