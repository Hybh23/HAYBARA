// قالب الصفحة الرئيسية. ترتيب الأقسام من فوق لتحت، وكل قسم يقول حاجة وحدة:
// 1. شن نديروا (Hero)  2. بأي ترتيب نشتغلوا  3. لمن، وبقداش
// 4. كيف نفكروا (جملتي، بعد الأسعار)  5. ابدا بالتدقيق المجاني
// يستعمله src/app/(ar)/page.tsx و src/app/en/page.tsx. النصوص في src/content/{ar,en}/home.ts

import type { Lang } from "@/lib/i18n";
import { Hero } from "@/components/home/Hero";
import { OwnerNote } from "@/components/home/OwnerNote";
import { ServiceOrder } from "@/components/home/ServiceOrder";
import { SectorsAndPrices } from "@/components/home/SectorsAndPrices";
import { FreeAuditInvite } from "@/components/shared/FreeAuditInvite";

export function HomePage({ lang }: { lang: Lang }) {
  return (
    <>
      <Hero lang={lang} />
      <ServiceOrder lang={lang} />
      <SectorsAndPrices lang={lang} />
      <OwnerNote lang={lang} />
      <FreeAuditInvite lang={lang} />
    </>
  );
}
