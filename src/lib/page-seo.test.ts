// اختبار بيانات جوجل ومعاينة الروابط لكل صفحة (page-seo.ts)

import { describe, expect, it } from "vitest";
import { layoutSeo, pageSeo } from "./page-seo";

describe("pageSeo", () => {
  const ar = pageSeo({ title: "الخدمات", description: "وصف", path: "/services/", lang: "ar" });
  const en = pageSeo({ title: "Services", description: "desc", path: "/services/", lang: "en" });

  it("الرابط الأساسي (canonical) بلغة الصفحة", () => {
    expect(ar.alternates?.canonical).toBe("/services/");
    expect(en.alternates?.canonical).toBe("/en/services/");
  });

  it("كل صفحة تقول لجوجل وين أختها باللغة الثانية، والعربي هو الافتراضي", () => {
    expect(ar.alternates?.languages).toEqual({ ar: "/services/", en: "/en/services/", "x-default": "/services/" });
    expect(en.alternates?.languages).toEqual(ar.alternates?.languages);
  });

  it("معاينة الرابط بلغة الصفحة، وفيها الصورة", () => {
    expect(ar.openGraph).toMatchObject({ locale: "ar_LY", title: "الخدمات | HYBARA", url: "/services/" });
    expect(en.openGraph).toMatchObject({ locale: "en_US", url: "/en/services/" });
    expect(JSON.stringify(ar.openGraph)).toContain("/opengraph-image.png");
  });

  it("الرئيسية من غير title تاخذ العنوان الكامل كما هو، من غير «| HYBARA» مرتين", () => {
    const home = pageSeo({ description: "x", path: "/", lang: "ar" });
    expect(home.title).toEqual({ absolute: expect.stringContaining("HYBARA") });
    expect(String(home.openGraph?.title).match(/HYBARA/g)).toHaveLength(1);
  });
});

describe("layoutSeo", () => {
  it("الروابط النسبية تتحول بالدومين الحقيقي", () => {
    expect(String(layoutSeo("ar").metadataBase)).toBe("https://hybara.net.ly/");
  });
});
