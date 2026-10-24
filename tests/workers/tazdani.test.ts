// اختبار Worker تزداني (tazdani/worker.js): حساب أسعار اليورو والذهب، والكاش، ولو المصدر طاح.

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import worker from "../../tazdani/worker.js";
import { fakeAssets } from "./fake-env";

let cache: Map<string, Response>;
const ctx = { waitUntil: (p: Promise<unknown>) => p };

function sources(fx: unknown, gold: unknown) {
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string) => new Response(JSON.stringify(url.includes("er-api") ? fx : gold))),
  );
}

beforeEach(() => {
  cache = new Map();
  vi.stubGlobal("caches", {
    default: {
      match: async (r: Request) => cache.get(r.url)?.clone(),
      put: async (r: Request, res: Response) => void cache.set(r.url, res),
    },
  });
});
afterEach(() => vi.unstubAllGlobals());

const get = (path = "/api/rates") => worker.fetch(new Request(`https://t.ly${path}`), { ASSETS: fakeAssets() } as never, ctx as never);

describe("/api/rates", () => {
  it("يحسب كم دولار في اليورو، وسعر جرام الذهب عيار 24", async () => {
    sources({ rates: { EUR: 0.8 } }, { price: 3110.35 });
    const r = await (await get()).json();
    expect(r.eurUsd).toBe(1.25);
    expect(r.gold24Usd).toBe(100); // 3110.35 ÷ 31.1035
    expect(r.updated).toMatch(/^\d{4}-/);
  });

  it("الجواب يتخزن 6 ساعات، والمرة الثانية ما يكلمش المصادر", async () => {
    sources({ rates: { EUR: 0.8 } }, { price: 3110.35 });
    const first = await get();
    expect(first.headers.get("cache-control")).toBe("public, max-age=21600");
    await get();
    expect(fetch).toHaveBeenCalledTimes(2); // مرة لكل مصدر، في الطلب الأول بس
  });

  it("لو مصدر رجع بيانات ناقصة: 502 وما يتخزنش", async () => {
    sources({ rates: {} }, { price: 3000 });
    const r = await get();
    expect(r.status).toBe(502);
    expect(r.headers.get("cache-control")).toBe("no-store");
    expect(cache.size).toBe(0);
  });

  it("لو مصدر طاح كامل: 502 بدل ما الـ Worker يطيح", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => { throw new Error("down"); }));
    expect((await get()).status).toBe(502);
  });

  it("باقي الروابط ملفات التطبيق", async () => {
    expect(await (await get("/")).text()).toBe("asset:/");
  });
});
