// يرجّع رابط زر «التدقيق المجاني»: واتساب برسالة جاهزة لو الرقم موجود، وإلا صفحة التواصل بنفس اللغة.

import { whatsappLink } from "@/config/site";
import { getContent } from "@/content";
import { localizePath, type Lang } from "@/lib/i18n";

export function getAuditLink(lang: Lang) {
  return whatsappLink(getContent(lang).site.auditMessage) ?? localizePath("/contact/#audit", lang);
}
