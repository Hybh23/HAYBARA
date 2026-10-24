// زر واتساب الثابت تحت على الموبايل. ما يظهرش لين يتحط الرقم في src/config/site.ts.

import { MessageCircle } from "lucide-react";
import { whatsappLink } from "@/config/site";
import { getContent } from "@/content";
import type { Lang } from "@/lib/i18n";

export function MobileWhatsApp({ lang }: { lang: Lang }) {
  const { site } = getContent(lang);
  const wa = whatsappLink(site.whatsappMessage);
  if (!wa) return null;
  return (
    <a
      href={wa}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={site.ui.whatsappLong}
      className="fixed bottom-[calc(1rem+env(safe-area-inset-bottom))] end-4 z-40 inline-flex h-13 items-center gap-2 rounded-full bg-accent px-5 font-semibold text-on-accent shadow-[0_8px_24px_-8px_rgb(0_0_0/.4)] sm:hidden"
    >
      <MessageCircle className="size-5" strokeWidth={1.75} aria-hidden="true" />
      {site.ui.whatsapp}
    </a>
  );
}
