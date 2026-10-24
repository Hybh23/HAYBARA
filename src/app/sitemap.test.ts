// اختبار sitemap.xml وrobots.txt، وإن كل رابط في القائمة والـ sitemap له صفحة فعلاً (بالعربي والإنجليزي)

import { existsSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { navItems, sectorLinks } from "@/config/site";
import robots from "./robots";
import sitemap from "./sitemap";

const APP = new URL("./", import.meta.url);

/** "/services/" → src/app/(ar)/services/page.tsx و src/app/en/services/page.tsx */
function pageFiles(path: string) {
  const inner = path.replace(/^\/|\/$/g, "");
  const tail = inner ? `${inner}/page.tsx` : "page.tsx";
  return [new URL(`(ar)/${tail}`, APP), new URL(`en/${tail}`, APP)];
}

/** كل الصفحات الموجودة في (ar)، كروابط */
function arPages(dir = new URL("(ar)/", APP), prefix = "/"): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    if (e.name === "page.tsx") return [prefix];
    if (e.isDirectory()) return arPages(new URL(`${e.name}/`, dir), `${prefix}${e.name}/`);
    return [];
  });
}

describe("sitemap.xml", () => {
  const entries = sitemap();

  it("كل صفحة مرتين (عربي وإنجليزي)، وروابط كاملة بالدومين، بلا تكرار", () => {
    const urls = entries.map((e) => e.url);
    expect(new Set(urls).size).toBe(urls.length);
    expect(urls).toHaveLength(arPages().length * 2);
    for (const u of urls) expect(u).toMatch(/^https:\/\/hybara\.net\.ly\//);
  });

  it("كل صفحة في الموقع موجودة في الـ sitemap (لو زدنا صفحة ونسيناها، يطيح)", () => {
    const listed = new Set(entries.map((e) => new URL(e.url).pathname));
    for (const p of arPages()) {
      expect(listed.has(p), p).toBe(true);
      expect(listed.has(p === "/" ? "/en/" : `/en${p}`), `/en${p}`).toBe(true);
    }
  });

  it("كل رابط في الـ sitemap له صفحة بالعربي والإنجليزي", () => {
    for (const e of entries) {
      const path = new URL(e.url).pathname.replace(/^\/en(\/|$)/, "/");
      for (const f of pageFiles(path)) expect(existsSync(f), f.pathname).toBe(true);
    }
  });
});

describe("روابط القائمة", () => {
  it.each([...navItems, ...sectorLinks].map((n) => [n.path]))("%s له صفحة باللغتين", (path) => {
    for (const f of pageFiles(path)) expect(existsSync(f), f.pathname).toBe(true);
  });
});

describe("robots.txt", () => {
  it("يسمح لجوجل بكل الموقع، ويقوله وين الـ sitemap", () => {
    const r = robots();
    expect(r.rules).toEqual({ userAgent: "*", allow: "/" });
    expect(r.sitemap).toBe("https://hybara.net.ly/sitemap.xml");
  });
});
