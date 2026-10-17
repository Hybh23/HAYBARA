// قسم «قبل وبعد» في الرئيسية: على جنب رسايل مخلطة جاية من كل مكان، وعلى الجنب الثاني طلب واحد مرتب.
// بينهم خط الشعار (دايرتين وخط) هو اللي يربطهم: هذي فكرة HYBARA كلها، من الفوضى للترتيب.
// كله مبني بالكود (مش صورة)، وواضح إنه «مثال». النصوص في home.beforeAfter داخل src/content/{ar,en}/home.ts

import { CircleCheck, MessageCircle, PhoneMissed } from "lucide-react";
import { getContent } from "@/content";
import type { Lang } from "@/lib/i18n";
import { Container } from "@/components/ui/Section";

// كل رسالة مايلة ومزحزحة شوية بطريقة مختلفة، باش تبان مخلطة. الترتيب هني نفس ترتيب الرسايل
const MESSY = [
  "-rotate-2 ms-0",
  "rotate-1 ms-6",
  "-rotate-1 ms-2",
  "rotate-2 ms-8",
];

/** الشارة الصغيرة «مثال» فوق كل جنب */
function ExampleBadge({ children }: { children: string }) {
  return (
    <span className="rounded-full border border-line px-2.5 py-0.5 text-xs text-sub">{children}</span>
  );
}

/** خط الشعار بين الجنبين: أفقي على الكمبيوتر، عمودي على الموبايل */
function Connector() {
  return (
    <div aria-hidden="true" className="flex items-center justify-center py-2 lg:py-0">
      <div className="flex flex-col items-center gap-1 lg:flex-row">
        <span className="size-3 rounded-full bg-accent" />
        <span className="connect-line h-10 w-[3px] rounded-full bg-accent lg:h-[3px] lg:w-14" />
        <span className="size-3 rounded-full bg-accent" />
      </div>
    </div>
  );
}

export function OrdersBeforeAfter({ lang }: { lang: Lang }) {
  const t = getContent(lang).home.beforeAfter;

  return (
    <section aria-labelledby="before-after-title" className="py-20 sm:py-28">
      <Container>
        <h2 id="before-after-title" className="text-[28px] font-bold leading-[1.3] text-ink sm:text-[40px]">
          {t.title}
        </h2>
        <p className="mt-3 max-w-xl text-[17px] text-sub">{t.lead}</p>

        <div className="mt-12 grid items-stretch gap-2 lg:grid-cols-[1fr_auto_1fr] lg:gap-6">
          {/* ===== قبل ===== */}
          <div className="rounded-lg border border-line bg-card p-5 sm:p-7">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-xl font-bold text-ink">{t.before.label}</h3>
              <ExampleBadge>{t.exampleBadge}</ExampleBadge>
            </div>
            <p className="mt-1 text-sm text-sub">{t.before.caption}</p>

            <ul className="mt-6 space-y-3">
              {t.before.messages.map((m, i) => (
                <li
                  key={m.channel}
                  className={`flex max-w-[88%] items-start gap-3 rounded-md border border-line bg-bg p-3 ${MESSY[i % MESSY.length]}`}
                >
                  {m.kind === "call" ? (
                    <PhoneMissed className="mt-0.5 size-4 shrink-0 text-danger" strokeWidth={1.75} aria-hidden="true" />
                  ) : (
                    <MessageCircle className="mt-0.5 size-4 shrink-0 text-ink" strokeWidth={1.75} aria-hidden="true" />
                  )}
                  <div className="min-w-0">
                    <p className="text-xs text-sub">
                      {m.channel} · {m.time}
                    </p>
                    <p className="mt-0.5 text-[15px] text-ink">{m.text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <Connector />

          {/* ===== بعد ===== */}
          <div className="rounded-lg border border-accent bg-card p-5 ring-1 ring-accent sm:p-7">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-xl font-bold text-ink">{t.after.label}</h3>
              <ExampleBadge>{t.exampleBadge}</ExampleBadge>
            </div>
            <p className="mt-1 text-sm text-sub">{t.after.caption}</p>

            <div className="mt-6 rounded-md border border-line p-4 sm:p-5">
              <p className="flex items-baseline justify-between gap-3">
                <span className="font-bold text-ink">{t.after.orderTitle}</span>
                <bdi className="font-brand text-sm text-sub">#{t.after.orderNumber}</bdi>
              </p>
              <dl className="mt-4 divide-y divide-line">
                {t.after.rows.map((r) => (
                  <div key={r.label} className="flex justify-between gap-4 py-2.5 text-[15px]">
                    <dt className="text-sub">{r.label}</dt>
                    <dd className="text-end font-medium text-ink">{r.value}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-4 flex items-center gap-2 text-sm text-ink">
                <CircleCheck className="size-4 shrink-0 text-success" strokeWidth={1.75} aria-hidden="true" />
                {t.after.status}
              </p>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
