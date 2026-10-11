// يرجّع رابط زر «التدقيق المجاني»: واتساب لو الرقم موجود، وإلا صفحة التواصل.

import { siteConfig, whatsappLink } from "@/config/site";

/** التدقيق المجاني: واتساب برسالة جاهزة لو الرقم موجود، وإلا صفحة التواصل */
export function getAuditLink() {
  return whatsappLink(siteConfig.auditMessage) ?? "/contact/#audit";
}
