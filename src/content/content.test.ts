// اختبار النصوص: العربي والإنجليزي نفس الشكل، وقواعد CLAUDE.md للمحتوى (أقسام 4 و5 و6).
// TypeScript يتأكد إن الخانات نفسها موجودة، وهني نتأكدوا من الترتيب والعدد والمفاتيح.

import { describe, expect, it } from "vitest";
import * as ar from "./ar";
import * as en from "./en";

// كل النصوص كلام واحد طويل، باش ندوروا فيه على كلمات ممنوعة
const allText = (o: unknown): string => JSON.stringify(o);

describe("العربي والإنجليزي متطابقين", () => {
  it("نفس الباقات بنفس الخدمات ونفس الترتيب", () => {
    const shape = (c: typeof ar | typeof en) => [...c.packages, c.monthlyPackage].map((p) => [p.slug, p.priceKey, p.items, p.sector ?? null]);
    expect(shape(en)).toEqual(shape(ar));
  });

  it("نفس أقسام قائمة الأسعار ونفس الخدمات فيها", () => {
    const shape = (c: typeof ar | typeof en) => c.priceGroups.map((g) => [g.slug, g.items.map((i) => i.key ?? `label:${!!i.label}`)]);
    expect(shape(en)).toEqual(shape(ar));
  });

  it("نفس عدد الخدمات والخطوات والقطاعات والملاحظات", () => {
    expect(en.services.map((s) => s.slug)).toEqual(ar.services.map((s) => s.slug));
    expect(en.sectors.map((s) => s.slug)).toEqual(ar.sectors.map((s) => s.slug));
    expect(en.processSteps).toHaveLength(ar.processSteps.length);
    expect(en.workRules).toHaveLength(ar.workRules.length);
    expect(en.pricingNotes).toHaveLength(ar.pricingNotes.length);
    expect(en.work).toHaveLength(ar.work.length);
  });
});

describe("قواعد المحتوى من CLAUDE.md", () => {
  it("خمس خدمات، والتجهيز الرقمي أول (هو اللي يميز HYBARA)", () => {
    expect(ar.services).toHaveLength(5);
    expect(ar.services[0].slug).toBe("digital-setup");
  });

  it("طريقة الشغل 7 خطوات", () => {
    expect(ar.processSteps).toHaveLength(7);
  });

  it("القطاعين: المطاعم والعيادات", () => {
    expect(ar.sectors.map((s) => s.slug)).toEqual(["restaurants", "clinics"]);
  });

  it("ما نذكروش اسم بوابة الدفع (Plutu)", () => {
    for (const c of [ar, en]) expect(allText(c)).not.toMatch(/plutu/i);
  });

  it("نذكروا شن يقدر الزبون يدفع بيه: سداد، إدفعلي، والبطاقات المحلية", () => {
    const text = allText(ar);
    expect(text).toMatch(/سداد/);
    expect(text).toMatch(/[إا]دفعلي/);
  });

  it("ما فيش صياغة جاهزة تبان مكتوبة بآلة", () => {
    const banned = [/حلول[اً]* مبتكرة/, /رحلتك الرقمية/, /ارت[قِ]+ بأعمالك/, /حلول[اً]* متكاملة/];
    const text = allText(ar);
    for (const re of banned) expect(text, String(re)).not.toMatch(re);
  });

  it("ما تنزلش أرقام داخلية (تكلفة الساعة، الهوامش، الرواتب، النموذج المالي)", () => {
    const internal = [/تكلفة الساعة/, /هامش الربح/, /الهوامش/, /رواتب/, /ميزانية الساعات/, /النموذج المالي/, /أهداف الإيراد/];
    for (const re of internal) expect(allText(ar), String(re)).not.toMatch(re);
    expect(allText(en)).not.toMatch(/hourly cost|profit margin|salar(y|ies)|revenue target/i);
  });

  it("الأعمال: ما نخترعوش. أي مشروع لازم صوره ونتائجه، والتجريبي مكتوب عليه demo", () => {
    for (const w of ar.work) {
      expect(w.images.length, w.slug).toBeGreaterThan(0);
      // مشروع حقيقي لازم فيه نتيجة بالأرقام. التجريبي ما عندوش عميل، فما عندوش نتيجة ولا شهادة
      if (w.demo) expect(w.testimonial, `${w.slug}: مشروع تجريبي بشهادة عميل`).toBeUndefined();
      else expect(w.results.length, w.slug).toBeGreaterThan(0);
    }
  });

  it("الأسعار تقول «يبدأ من»", () => {
    expect(allText(ar)).toMatch(/يبدأ من/);
  });

  it("ميزانية الإعلانات منفصلة، والدفع 50% مقدماً، والتدقيق مجاني", () => {
    const notes = ar.pricingNotes.join(" ");
    expect(notes).toMatch(/ميزانية الإعلانات/);
    expect(notes).toMatch(/50%/);
    expect(notes).toMatch(/التدقيق الرقمي مجاني/);
  });
});
