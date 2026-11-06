// عيلة تطبيقات HYBARA: بابلاين، تزداني، كروتلاين، دقّة.
// القواعد في docs/APP-FAMILY.md. الاختبار هذا يطيح لو تطبيق خرج عليها، باش العيلة تقعد عيلة.

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

const apps = [
  { name: "بابلاين", icon: "babline/icon.svg", copy: "public/work-icons/babline.svg", page: "babline/index.html", css: "babline/style.css" },
  { name: "تزداني", icon: "tazdani/icon.svg", copy: "public/work-icons/tazdani.svg", page: "tazdani/index.html", css: "tazdani/style.css" },
  { name: "كروتلاين", icon: "kroutline/public/icon.svg", copy: "public/work-icons/kroutline.svg", page: "kroutline/public/index.html", css: "kroutline/public/css/site.css" },
  { name: "دقّة", icon: "daqqa/icon.svg", copy: "public/work-icons/daqqa.svg", page: "daqqa/index.html", css: "daqqa/style.css" },
];

// القيم مأخوذة من أيقونة HYBARA (src/app/icon.svg) على شبكة 64: الزاوية 25%، الخط سمك عصاية العلامة، والنقطة مقاس دايرتها
const CORNER = 'rx="16"';
const PEN = 'stroke-width="4.5"';
const INK = "#FAF8F5";
const DOT = '<circle cx="'; // النقطة وحدة بس، ومكانها يتبع الرسمة
const DOT_LOOK = `r="4.8" fill="${INK}"`;

const signBlock = (css: string) => {
  const start = css.indexOf("/* ===== توقيع HYBARA =====");
  const end = css.indexOf("/* ===== نهاية توقيع HYBARA ===== */");
  expect(start, "بلوك التوقيع ناقص").toBeGreaterThanOrEqual(0);
  expect(end, "نهاية بلوك التوقيع ناقصة").toBeGreaterThan(start);
  return css.slice(start, end);
};

describe("عيلة تطبيقات HYBARA", () => {
  for (const app of apps) {
    describe(app.name, () => {
      const icon = read(app.icon);

      it("الأيقونة على نفس الشبكة والزاوية", () => {
        expect(icon).toContain('viewBox="0 0 64 64"');
        expect(icon).toContain(`<rect width="64" height="64" ${CORNER}`);
      });

      it("نفس القلم: لون كريمي وسمك واحد", () => {
        const strokes = icon.match(/stroke="[^"]+"/g) ?? [];
        expect(strokes.length).toBeGreaterThan(0);
        for (const s of strokes) expect(s).toBe(`stroke="${INK}"`);
        const widths = icon.match(/stroke-width="[^"]+"/g) ?? [];
        for (const w of widths) expect(w).toBe(PEN);
      });

      it("نقطة وحدة بمقاس دايرة HYBARA ولون الرسمة", () => {
        expect(icon.split(DOT).length - 1).toBe(1);
        expect(icon).toContain(DOT_LOOK);
      });

      it("لون التطبيق من جوا هو نفس لون الأيقونة", () => {
        const tile = icon.match(/<rect width="64" height="64" rx="16" fill="(#[0-9A-F]{6})"/)?.[1];
        const accent = read(app.css).match(/--accent: (#[0-9A-Fa-f]{6})/)?.[1];
        expect(accent?.toUpperCase()).toBe(tile);
      });

      it("النسخة اللي في موقع HYBARA هي نفسها", () => {
        expect(read(app.copy)).toBe(icon);
      });

      it("الهيدر فيه نفس الأيقونة جنب الاسم", () => {
        expect(read(app.page)).toMatch(/class="brand"[\s\S]{0,120}<img src="\/?icon\.svg" alt="" width="30" height="30">/);
      });

      it("الفوتر فيه توقيع HYBARA بنفس الصيغة", () => {
        expect(read(app.page)).toContain(`<p class="hb-sign">${app.name} · صنعناه في <a class="hb-mark" href="https://hybara.net.ly" dir="ltr">`);
      });
    });
  }

  it("بلوك التوقيع في الـ CSS نفسه في الكل", () => {
    const [first, ...rest] = apps.map((a) => signBlock(read(a.css)));
    for (const block of rest) expect(block).toBe(first);
  });
});
