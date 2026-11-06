// المشاريع اللي تنشر فولدرها كامل (assets.directory = ".") لازم تخبي ملفاتنا على الزوار عن طريق .assetsignore.
// لو نسينا، wrangler.jsonc وworker.js وREADME ينقروا من المتصفح لأي حد.

import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const ROOT = new URL("..", import.meta.url);
const read = (p: string) => readFileSync(new URL(p, ROOT), "utf8");
// wrangler.jsonc فيه تعليقات، فنشيلوها قبل JSON.parse
const jsonc = (p: string) => JSON.parse(read(p).replace(/^\s*\/\/.*$/gm, "").replace(/,(\s*[}\]])/g, "$1"));

const folders = ["babline", "tazdani", "daqqa", "invites/shaimaa-ahmed"];

describe.each(folders)("%s", (dir) => {
  const config = jsonc(`${dir}/wrangler.jsonc`);
  const ignore = existsSync(new URL(`${dir}/.assetsignore`, ROOT)) ? read(`${dir}/.assetsignore`).split("\n").map((l) => l.trim()) : [];

  it("ينشر الفولدر كامل (لهذا .assetsignore مهم)", () => {
    expect(config.assets.directory).toBe(".");
  });

  it.each(["wrangler.jsonc", ".assetsignore", "README.md", ".wrangler/"])(".assetsignore يخبي %s", (file) => {
    expect(ignore).toContain(file);
  });

  it("لو فيه worker.js، مخبي برضو", () => {
    if (config.main) expect(ignore).toContain(config.main);
  });
});

describe("كروتلاين", () => {
  it("ينشر public/ بس، فالكود وwrangler.jsonc مش داخل المنشور أصلاً", () => {
    expect(jsonc("kroutline/wrangler.jsonc").assets.directory).toBe("./public");
  });
});
