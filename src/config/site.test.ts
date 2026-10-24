// اختبار بيانات التواصل (site.ts) وزر التدقيق المجاني (audit-link.ts).
// القاعدة من CLAUDE.md: لو القيمة TODO، العنصر يتخفى، وما نعرضوش placeholder.

import { afterEach, describe, expect, it } from "vitest";
import { getAuditLink } from "@/lib/audit-link";
import { isSet, siteConfig, TODO, whatsappLink } from "./site";

const original = siteConfig.contact.whatsapp;
afterEach(() => {
  siteConfig.contact.whatsapp = original;
});

describe("isSet", () => {
  it("TODO والفاضي يعتبروا مش موجودين", () => {
    expect(isSet(TODO)).toBe(false);
    expect(isSet("")).toBe(false);
    expect(isSet(undefined)).toBe(false);
    expect(isSet("218912345678")).toBe(true);
  });
});

describe("whatsappLink", () => {
  it("لو الرقم TODO يرجع null، باش الزر يتخفى", () => {
    siteConfig.contact.whatsapp = TODO;
    expect(whatsappLink("مرحبا")).toBeNull();
  });

  it("لو الرقم موجود، رابط wa.me والرسالة مشفرة", () => {
    siteConfig.contact.whatsapp = "218912345678";
    expect(whatsappLink("نبي تدقيق & سعر")).toBe(`https://wa.me/218912345678?text=${encodeURIComponent("نبي تدقيق & سعر")}`);
  });
});

describe("getAuditLink", () => {
  it("من غير رقم واتساب يودّي لنموذج التدقيق في صفحة التواصل، بنفس اللغة", () => {
    siteConfig.contact.whatsapp = TODO;
    expect(getAuditLink("ar")).toBe("/contact/#audit");
    expect(getAuditLink("en")).toBe("/en/contact/#audit");
  });

  it("بالرقم يفتح واتساب برسالة التدقيق الجاهزة", () => {
    siteConfig.contact.whatsapp = "218912345678";
    expect(getAuditLink("ar")).toMatch(/^https:\/\/wa\.me\/218912345678\?text=/);
  });
});

describe("TODO نفسه", () => {
  it('قيمته "TODO" ديما. الرقم الحقيقي ينحط في خانته (whatsapp)، مش هني', () => {
    // لو TODO تبدل لرقم، كل خانة ناقصة تولي فيها الرقم، وisSet يقارن بيه فيخفي حتى الخانة الصحيحة
    expect(TODO).toBe("TODO");
  });
});

describe("بيانات حقيقية بس", () => {
  it("كل قيمة في التواصل والسوشيال يا TODO يا قيمة حقيقية، مش مثال", () => {
    const values = [...Object.values(siteConfig.contact), ...Object.values(siteConfig.social)];
    for (const v of values) {
      expect(v).not.toMatch(/X{3,}|example|0000000|1234567/i);
    }
  });

  it("رقم واتساب لو تحط: صيغة دولية بلا + ولا مسافات", () => {
    if (isSet(original)) expect(original).toMatch(/^2189[1-4]\d{7}$/);
  });

  it("الدومين بلا / في الآخر وبـ https", () => {
    expect(siteConfig.url).toMatch(/^https:\/\/[^/]+$/);
  });
});
