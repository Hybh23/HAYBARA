import { siteConfig, whatsappLink } from "@/config/site";

/** التدقيق المجاني: واتساب برسالة جاهزة لو الرقم موجود، وإلا صفحة التواصل */
export function auditHref() {
  return whatsappLink(siteConfig.auditMessage) ?? "/contact/#audit";
}
