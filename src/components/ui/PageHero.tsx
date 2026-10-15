// رأس الصفحات الداخلية (كل صفحة غير الرئيسية): عنوان h1 وسطر شارح.

import type { ReactNode } from "react";
import { Container } from "./Section";

/** رأس الصفحات الداخلية: h1 + سطر شارح */
export function PageHero({
  title,
  lead,
  children,
}: {
  /** ما يتعرضش توا (شوف التعليق تحت)، بس نخلوه باش الصفحات ما تتغيرش */
  eyebrow?: string;
  title: string;
  lead?: string;
  children?: ReactNode;
}) {
  return (
    <section className="pb-12 pt-12 sm:pb-16 sm:pt-20">
      <Container>
        <div className="max-w-3xl">
          {/* نفس الشي في Section.tsx: ما نعرضوش السطر الصغير فوق العنوان */}
          <h1 className="text-[32px] font-extrabold leading-[1.3] text-ink sm:text-5xl sm:leading-[1.25]">
            {title}
          </h1>
          {lead && <p className="mt-5 text-lg text-sub">{lead}</p>}
          {children}
        </div>
      </Container>
    </section>
  );
}
