// اختبار Worker بابلاين (babline/worker.js): نموذج «زيد موقعك»، والإدارة.

import { beforeEach, describe, expect, it } from "vitest";
import worker from "../../babline/worker.js";
import { fakeAssets, fakeKV, req, type FakeKV } from "./fake-env";

let env: { SUBMISSIONS?: FakeKV; ASSETS: ReturnType<typeof fakeAssets>; ADMIN_KEY?: string };
beforeEach(() => {
  env = { SUBMISSIONS: fakeKV(), ASSETS: fakeAssets(), ADMIN_KEY: "k" };
});

const call = (path: string, opts?: Parameters<typeof req>[1], ip = "1.1.1.1") =>
  worker.fetch(req(path, { ...opts, headers: { "cf-connecting-ip": ip, ...(opts?.headers || {}) } }), env as never);
const submit = (body: Record<string, unknown>, ip?: string) => call("/api/submit", { method: "POST", body }, ip);
const admin = { authorization: "Bearer k" };
const saved = () => [...env.SUBMISSIONS!.data.entries()].filter(([k]) => k.startsWith("sub:")).map(([, v]) => JSON.parse(String(v.value)));

describe("زيد موقعك", () => {
  it("الطلب الصحيح يتحفظ، والقسم الغلط يتفرغ", async () => {
    const r = await submit({ name: "مصرف", website: "https://bank.ly", category: "money", type: "website" });
    expect(r.status).toBe(200);
    expect(saved()).toHaveLength(1);
    expect((await submit({ name: "x", website: "https://x.ly", category: "hack" })).status).toBe(200);
    expect(saved()[1].category).toBe("");
  });

  it("من غير اسم ولا رابط: يترفض", async () => {
    expect((await submit({ website: "https://a.ly" })).status).toBe(400);
    expect((await submit({ name: "بلا رابط" })).status).toBe(400);
  });

  it("رابط مش http (javascript:) يترفض", async () => {
    expect((await submit({ name: "x", website: "javascript:alert(1)" })).status).toBe(400);
  });

  it("«الرابط غلط» ما يحتاجش رابط", async () => {
    expect((await submit({ kind: "report", name: "مصرف", description: "الرابط ميت", about: "bank" })).status).toBe(200);
  });

  it("النص الطويل يتقص", async () => {
    await submit({ name: "ا".repeat(500), website: "https://a.ly" });
    expect(saved()[0].name).toHaveLength(80);
  });

  it("فخ البوتات ما يحفظ شي", async () => {
    await submit({ name: "bot", website: "https://a.ly", company: "x" });
    expect(saved()).toHaveLength(0);
  });

  it("أكثر من 5 في الساعة: 429", async () => {
    for (let i = 0; i < 5; i++) await submit({ name: `s${i}`, website: "https://a.ly" });
    expect((await submit({ name: "s6", website: "https://a.ly" })).status).toBe(429);
  });

  it("من غير KV: 503", async () => {
    delete env.SUBMISSIONS;
    expect((await submit({ name: "x", website: "https://a.ly" })).status).toBe(503);
  });
});

describe("الإدارة", () => {
  it("من غير المفتاح: 401، ولو ADMIN_KEY مش محطوط ما حد يدخل", async () => {
    expect((await call("/api/submissions")).status).toBe(401);
    delete env.ADMIN_KEY;
    expect((await call("/api/submissions", { headers: { authorization: "Bearer " } })).status).toBe(401);
  });

  it("يشوف الطلبات ويمسحها", async () => {
    await submit({ name: "a", website: "https://a.ly" });
    const list = await (await call("/api/submissions", { headers: admin })).json();
    expect(list).toHaveLength(1);
    const del = await call(`/api/submissions?key=${encodeURIComponent(list[0].key)}`, { method: "DELETE", headers: admin });
    expect(del.status).toBe(200);
    expect(saved()).toHaveLength(0);
  });

  it("المسح يقبل مفاتيح sub: بس (ما يمسحش عدادات ولا حاجة ثانية)", async () => {
    const r = await call("/api/submissions?key=rl:1.1.1.1", { method: "DELETE", headers: admin });
    expect(r.status).toBe(400);
  });
});

describe("باقي الروابط", () => {
  it("الصفحات تمشي لـ ASSETS، و/api غير معروف 404", async () => {
    expect(await (await call("/")).text()).toBe("asset:/");
    expect((await call("/api/nope")).status).toBe(404);
  });
});
