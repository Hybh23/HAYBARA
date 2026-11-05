// قواعد الهوية من CLAUDE.md (قسم 3 و7) اللي ينفع نتأكدوا منها من الكود نفسه.
// لو قاعدة تبدلت في CLAUDE.md، نبدلوا الاختبار هني معاها.

import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = new URL("..", import.meta.url).pathname;

function files(dir: string, ext = /\.tsx?$/): string[] {
  return readdirSync(join(ROOT, dir)).flatMap((name) => {
    const rel = join(dir, name);
    if (statSync(join(ROOT, rel)).isDirectory()) return files(rel, ext);
    return ext.test(name) && !name.includes(".test.") ? [rel] : [];
  });
}

const read = (f: string) => readFileSync(join(ROOT, f), "utf8");
const ui = [...files("src/components"), ...files("src/page-templates"), ...files("src/app", /\.tsx$/)];
// themeColor في الـ layouts لازم hex لأنه يمشي للمتصفح كـ <meta>، فالألوان نفحصوها في القطع والقوالب بس
const designFiles = [...files("src/components"), ...files("src/page-templates")];

describe("الألوان", () => {
  it.each(designFiles)("%s: ما فيش لون hex داخل الـ components (كل لون من التوكنز)", (f) => {
    // نشيلوا التعليقات أول، باش «#1» في تعليق ما يتحسبش لون
    const code = read(f).replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, "");
    expect(code).not.toMatch(/#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b(?![-\w])/);
  });

  it("ألوان التوكنز في globals.css هي اللي في CLAUDE.md", () => {
    const css = read("src/app/globals.css").toLowerCase();
    for (const hex of ["#423878", "#1b1a1f", "#6b6874", "#fafafa", "#e7e5ea", "#6754a8", "#141317"]) {
      expect(css, hex).toContain(hex);
    }
  });

  it("الوضع الداكن يتبع الجهاز، وزر التبديل يغلبه في الحالتين", () => {
    const css = read("src/app/globals.css");
    expect(css).toMatch(/prefers-color-scheme:\s*dark/);
    expect(css).toMatch(/:root:not\(\[data-theme="light"\]\)/);
    expect(css).toMatch(/:root\[data-theme="dark"\]/);
  });

  it("ما فيش ألوان اللافندر والوردي الملغية", () => {
    const css = read("src/app/globals.css").toLowerCase();
    // الدرجات اللي كانت في وثيقة المشروع القديمة
    for (const old of ["lavender", "#e6e6fa", "#b57edc", "#f4c2c2"]) expect(css).not.toContain(old);
  });
});

describe("الشعار", () => {
  const logo = read("src/components/ui/Logo.tsx");

  it('الخط بين الدايرتين x="15" (القيمة القديمة 45 كانت غلط)', () => {
    expect(logo).toMatch(/x="15"/);
    expect(logo).not.toMatch(/x="45"/);
  });

  it("الشعار ما يتقلبش في RTL", () => {
    expect(logo).toMatch(/dir="ltr"/);
  });
});

describe("الأيقونات", () => {
  it.each(ui)("%s: سُمك الخط 1.75 بس", (f) => {
    for (const m of read(f).matchAll(/strokeWidth=\{([\d.]+)\}/g)) expect(m[1]).toBe("1.75");
  });
});

describe("أوزان الخط", () => {
  it.each(ui)("%s: ما فيش font-medium (وزن 500 ما يتحمّلش، النص يطيح لـ 400 من غير ما نحسوا)", (f) => {
    expect(read(f)).not.toMatch(/\bfont-medium\b|font-\[500\]/);
  });

  it("Plex بوزنين بس: 400 و600", () => {
    expect(read("src/app/fonts.ts")).toMatch(/weight: \["400", "600"\]/);
  });
});

describe("الحركة", () => {
  it("كل حركة مع السكرول (animation-timeline) داخل prefers-reduced-motion: no-preference", () => {
    // CLAUDE.md: الحركة تحترم إعداد «تقليل الحركة». نعدّوا الأقواس باش نعرفوا كل سطر داخل أي @media
    const css = read("src/app/globals.css");
    let depth = 0;
    const open: { text: string; depth: number }[] = [];
    for (const line of css.split("\n")) {
      if (/animation-timeline:/.test(line) && !/@supports/.test(line)) {
        expect(open.some((o) => /prefers-reduced-motion:\s*no-preference/.test(o.text)), line.trim()).toBe(true);
      }
      for (const ch of line) {
        if (ch === "{") open.push({ text: line, depth: ++depth });
        if (ch === "}") (open.pop(), depth--);
      }
    }
  });

  it("الحركة بـ CSS: ما فيش مكتبة حركة ثقيلة", () => {
    const pkg = JSON.parse(read("package.json"));
    const deps = Object.keys({ ...pkg.dependencies, ...pkg.devDependencies });
    for (const lib of ["framer-motion", "motion", "gsap", "lenis", "three", "@react-three/fiber"]) expect(deps, lib).not.toContain(lib);
  });
});

describe("زوايا الانحناء", () => {
  it("أربع مقاسات بس في التوكنز (sm md lg xl)", () => {
    const css = read("src/app/globals.css");
    const radii = [...css.matchAll(/--radius-([\w-]+):/g)].map((m) => m[1]).sort();
    expect(radii).toEqual(["lg", "md", "sm", "xl"]);
  });
});

describe("RTL", () => {
  it.each(ui)("%s: logical properties بدل left/right", (f) => {
    // ml- mr- pl- pr- left- right- text-left text-right يتقلبوا غلط في العربي. نستعملوا ms- me- ps- pe- start- end-
    const classes = [...read(f).matchAll(/className=(?:"([^"]*)"|\{`([^`]*)`\})/g)].map((m) => m[1] ?? m[2]).join(" ");
    expect(classes).not.toMatch(/(?:^|\s|:)-?(?:ml|mr|pl|pr|left|right)-[\w[]|text-(?:left|right)\b|rounded-[lr]-/);
  });
});

describe("الصفحة", () => {
  it("<html> ياخذ lang وdir من اللغة (rtl للعربي)", () => {
    const shell = read("src/components/layout/SiteShell.tsx");
    expect(shell).toMatch(/lang=\{lang\}/);
    expect(shell).toMatch(/dir=\{dirOf\(lang\)\}/);
    expect(read("src/app/(ar)/layout.tsx")).toMatch(/<SiteShell lang="ar">/);
  });
});
