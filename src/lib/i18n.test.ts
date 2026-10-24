// اختبار روابط اللغتين (i18n.ts) ومعرفة الصفحة الحالية في القائمة (is-current-page.ts)

import { describe, expect, it } from "vitest";
import { dirOf, langFromPath, localizePath, stripLang, switchLanguagePath } from "./i18n";
import { isCurrentPage } from "./is-current-page";

describe("i18n", () => {
  it("العربي على الرابط العادي، والإنجليزي تحت /en", () => {
    expect(localizePath("/services/", "ar")).toBe("/services/");
    expect(localizePath("/services/", "en")).toBe("/en/services/");
    expect(localizePath("/", "en")).toBe("/en/");
  });

  it("stripLang يرجع الرابط العربي", () => {
    expect(stripLang("/en/services/")).toBe("/services/");
    expect(stripLang("/en/")).toBe("/");
    expect(stripLang("/en")).toBe("/");
    expect(stripLang("/services/")).toBe("/services/");
  });

  it("صفحة اسمها يبدا بـ en (مثلاً /energy/) ما تتحسبش إنجليزي", () => {
    expect(langFromPath("/energy/")).toBe("ar");
    expect(stripLang("/energy/")).toBe("/energy/");
  });

  it("زر اللغة يودّي لنفس الصفحة باللغة الثانية، ويرجع لنفس المكان", () => {
    expect(switchLanguagePath("/packages/")).toBe("/en/packages/");
    expect(switchLanguagePath("/en/packages/")).toBe("/packages/");
    expect(switchLanguagePath("/")).toBe("/en/");
    expect(switchLanguagePath(switchLanguagePath("/sectors/clinics/"))).toBe("/sectors/clinics/");
  });

  it("الاتجاه", () => {
    expect(dirOf("ar")).toBe("rtl");
    expect(dirOf("en")).toBe("ltr");
  });
});

describe("isCurrentPage", () => {
  it("بالـ / في الآخر ولا من غيرها نفس الشي", () => {
    expect(isCurrentPage("/services", "/services/")).toBe(true);
    expect(isCurrentPage("/services/", "/services")).toBe(true);
  });

  it("الصفحات اللي تحت رابط تخليه مضوي في القائمة", () => {
    expect(isCurrentPage("/sectors/clinics/", "/sectors/")).toBe(true);
  });

  it("الرئيسية ما تضويش في كل الصفحات", () => {
    expect(isCurrentPage("/services/", "/")).toBe(false);
    expect(isCurrentPage("/", "/")).toBe(true);
  });

  it("/servicesx مش /services", () => {
    expect(isCurrentPage("/servicesx/", "/services/")).toBe(false);
  });
});
