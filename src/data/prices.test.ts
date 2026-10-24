// اختبار الأسعار (prices.ts) وعلاقتها بالباقات وقائمة الأسعار في src/content/{ar,en}/packages.ts

import { describe, expect, it } from "vitest";
import * as ar from "@/content/ar";
import { formatPrice, prices, sumPrices, type PriceKey } from "./prices";

const allPackages = [...ar.packages, ar.monthlyPackage];

describe("الباقات", () => {
  it.each(allPackages.map((p) => [p.name, p] as const))("%s أرخص من خدماتها لو تنشروا بروحهم", (_, p) => {
    // هذا وعد مكتوب في الموقع: الباقة بسعر أقل من مجموعهم
    expect(prices[p.priceKey]).toBeLessThan(sumPrices(p.items));
  });

  it("أسعار الباقات زي ما في CLAUDE.md", () => {
    expect([prices.safra, prices.mawid, prices.dukkan, prices.dimaMaak]).toEqual([1050, 1650, 1500, 950]);
  });

  it("كل خدمة في الباقة موجودة في قائمة الأسعار (باش اسمها يطلع)", () => {
    const listed = new Set(ar.priceGroups.flatMap((g) => g.items.map((i) => i.key)).filter(Boolean));
    for (const p of allPackages) for (const k of p.items) expect(listed.has(k), `${p.name}: ${k}`).toBe(true);
  });
});

describe("قائمة الأسعار", () => {
  it("كل سعر في prices.ts له اسم في القائمة أو هو سعر باقة (ما فيش سعر منسي)", () => {
    const used = new Set<PriceKey>([
      ...ar.priceGroups.flatMap((g) => g.items.flatMap((i) => (i.key ? [i.key] : []))),
      ...allPackages.map((p) => p.priceKey),
    ]);
    const orphans = (Object.keys(prices) as PriceKey[]).filter((k) => !used.has(k));
    expect(orphans).toEqual([]);
  });

  it("ما فيش خدمة مكررة في القائمة", () => {
    const keys = ar.priceGroups.flatMap((g) => g.items.flatMap((i) => (i.key ? [i.key] : [])));
    expect(new Set(keys).size).toBe(keys.length);
  });

  it("الخدمة اللي من غير سعر لازم عندها label بداله (مجاني، 30%...)", () => {
    for (const g of ar.priceGroups) for (const i of g.items) if (!i.key) expect(i.label, i.name).toBeTruthy();
  });

  it("المناسبات والطلبة آخر القائمة، لأنهم مش لأصحاب المشاريع", () => {
    expect(ar.priceGroups.slice(-2).map((g) => g.slug)).toEqual(["occasions", "students"]);
  });

  it("كل الأسعار أرقام صحيحة موجبة", () => {
    for (const [k, v] of Object.entries(prices)) expect(Number.isInteger(v) && v > 0, k).toBe(true);
  });
});

describe("formatPrice", () => {
  it("فاصلة للآلاف وأرقام لاتينية في اللغتين", () => {
    expect(formatPrice(1050)).toBe("1,050");
    expect(formatPrice(80)).toBe("80");
  });
});
