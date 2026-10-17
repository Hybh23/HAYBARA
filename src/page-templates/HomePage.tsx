// قالب الصفحة الرئيسية. ترتيب الأقسام من فوق لتحت، وكل قسم يقول حاجة وحدة:
// 1. شن نديروا (Hero)  2. الطلبات قبل وبعد (الفكرة كلها في مثال)  3. بأي ترتيب نشتغلوا
// 4. لمن، وبقداش  5. كيف نفكروا (جملتي، بعد الأسعار)  6. ابدا بالتدقيق المجاني
// يستعمله src/app/(ar)/page.tsx و src/app/en/page.tsx. النصوص في src/content/{ar,en}/home.ts

import type { Lang } from "@/lib/i18n";
import { Hero } from "@/components/home/Hero";
import { OwnerNote } from "@/components/home/OwnerNote";
import { OrdersBeforeAfter } from "@/components/home/OrdersBeforeAfter";
import { ServiceOrder } from "@/components/home/ServiceOrder";
import { SectorsAndPrices } from "@/components/home/SectorsAndPrices";
import { FreeAuditInvite } from "@/components/shared/FreeAuditInvite";

export function HomePage({ lang }: { lang: Lang }) {
  return (
    <>
      <Hero lang={lang} />
      <OrdersBeforeAfter lang={lang} />
      <ServiceOrder lang={lang} />
      <SectorsAndPrices lang={lang} />
      <OwnerNote lang={lang} />
      <FreeAuditInvite lang={lang} />
    </>
  );
}
