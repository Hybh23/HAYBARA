// اختبار Worker كروتلاين (kroutline/worker.js): الطلب، الدفع، القفل بعد التأكيد، الإدارة، والدعوة.
// هذا المكان اللي فيه فلوس الزبائن، فكل قاعدة هني لازم تقعد صحيحة.

import { beforeEach, describe, expect, it } from "vitest";
import worker from "../../kroutline/worker.js";
import { READY } from "../../kroutline/public/js/templates.js";

// القوالب الحقيقية تتبدل، فالاختبارات عندها قوالبها: واحد بـ20 وواحد أغلى بألوان وخط وحركة
(READY as unknown[]).push(
  { id: "t-cheap", name: "رخيص", price: 20, opening: "plain", images: {} },
  { id: "t-dear", name: "غالي", price: 50, opening: "plain", images: {}, tones: ["wine", "navy"], font: "ruqaa", effect: "petals" },
);
import { fakeAssets, fakeKV, req, type FakeKV } from "./fake-env";

type Env = { ORDERS?: FakeKV; ASSETS: ReturnType<typeof fakeAssets>; ADMIN_KEY?: string; PAY_LIBYANA?: string; PAY_MADAR?: string };

let env: Env;
beforeEach(() => {
  env = { ORDERS: fakeKV(), ASSETS: fakeAssets(), ADMIN_KEY: "secret-key", PAY_LIBYANA: "0910000000" };
});

const call = (path: string, opts?: Parameters<typeof req>[1], ip = "1.1.1.1") =>
  worker.fetch(req(path, { ...opts, headers: { "cf-connecting-ip": ip, ...(opts?.headers || {}) } }), env as never);
const admin = { authorization: "Bearer secret-key" };

const content = (over: Record<string, unknown> = {}) => ({
  template: "t-cheap",
  occasion: "zifaf",
  name: "أحمد وشيماء",
  host: "عائلة الفلاني",
  events: [{ name: "الحفل", date: "2026-12-01", time: "19:00", venue: "قاعة", map: "https://maps.google.com/x" }],
  ...over,
});

async function newOrder(over: Record<string, unknown> = {}, body: Record<string, unknown> = {}) {
  const r = await call("/api/orders", { method: "POST", body: { content: content(over), payer: "0912345678", ...body } });
  return { status: r.status, ...(await r.json()) };
}

describe("إنشاء الطلب", () => {
  it("من غير أرقام تحويل في Cloudflare، الطلب مقفول", async () => {
    delete env.PAY_LIBYANA;
    expect((await newOrder()).status).toBe(503);
  });

  it("الطلب الصحيح يرجع token سري طوله 24", async () => {
    const o = await newOrder();
    expect(o.status).toBe(200);
    expect(o.token).toMatch(/^[a-z0-9]{24}$/);
  });

  it("السعر من القالب عندنا، مش من المتصفح", async () => {
    const { token } = await newOrder({}, { price: 1 });
    const saved = await env.ORDERS!.get(`order:${token}`, "json");
    expect(saved.price).toBe(20);
    expect(saved.status).toBe("pending");
  });

  it("الطلب المعلّق يتمسح وحده بعد أسبوعين", async () => {
    const { token } = await newOrder();
    expect(env.ORDERS!.data.get(`order:${token}`)?.ttl).toBe(14 * 86400);
  });

  it("فخ البوتات: يرجع token وهمي وما يحفظ شي", async () => {
    const o = await newOrder({}, { company: "bot" });
    expect(o.token).toBeTruthy();
    expect([...env.ORDERS!.data.keys()].filter((k) => k.startsWith("order:"))).toHaveLength(0);
  });

  it("قالب مش موجود ولا من غير اسم: يترفض", async () => {
    expect((await newOrder({ template: "nope" })).status).toBe(400);
    expect((await newOrder({ name: "" })).status).toBe(400);
  });

  it("رقم التحويل الناقص يترفض", async () => {
    expect((await newOrder({}, { payer: "091" })).status).toBe(400);
  });

  it("الخانات الغريبة تطيح، والتاريخ والرابط الغلط يتفرغوا", async () => {
    const { token } = await newOrder({
      hacker: "<script>",
      events: [{ name: "x", date: "غدوة", time: "7pm", map: "javascript:alert(1)" }],
    });
    const { content: c } = await env.ORDERS!.get(`order:${token}`, "json");
    expect(c).not.toHaveProperty("hacker");
    expect(c.events[0]).toMatchObject({ date: "", time: "", map: "" });
  });

  it("أكثر من 5 طلبات في الساعة من نفس الجهاز: 429", async () => {
    for (let i = 0; i < 5; i++) expect((await newOrder()).status).toBe(200);
    expect((await newOrder()).status).toBe(429);
    // جهاز ثاني عادي
    const other = await call("/api/orders", { method: "POST", body: { content: content(), payer: "0912345678" } }, "2.2.2.2");
    expect(other.status).toBe(200);
  });
});

describe("صفحة الطلب والتعديل", () => {
  it("الزبون يشوف طلبه من غير رقم التحويل ولا الشبكة", async () => {
    const { token } = await newOrder();
    const o = await (await call(`/api/orders/${token}`)).json();
    expect(o.status).toBe("pending");
    expect(o).not.toHaveProperty("payer");
    expect(o).not.toHaveProperty("network");
  });

  it("token غلط ولا قصير: 404", async () => {
    expect((await call("/api/orders/abc")).status).toBe(404);
    expect((await call(`/api/orders/${"a".repeat(24)}`)).status).toBe(404);
  });

  it("يقدر يعدّل قبل التأكيد", async () => {
    const { token } = await newOrder();
    const r = await call(`/api/orders/${token}`, { method: "PUT", body: { content: content({ name: "اسم جديد" }) } });
    expect(r.status).toBe(200);
    expect((await env.ORDERS!.get(`order:${token}`, "json")).content.name).toBe("اسم جديد");
  });

  it("ما يقدرش يبدل لقالب أغلى من اللي دفع عليه", async () => {
    const { token } = await newOrder(); // t-cheap = 20
    const r = await call(`/api/orders/${token}`, { method: "PUT", body: { content: content({ template: "t-dear" }) } });
    expect(r.status).toBe(409);
  });

  it("بعد التأكيد الدعوة تتقفل: لا تعديل", async () => {
    const { token } = await newOrder();
    await call(`/api/admin/orders/${token}`, { method: "POST", body: { action: "activate" }, headers: admin });
    const r = await call(`/api/orders/${token}`, { method: "PUT", body: { content: content({ name: "تغيير" }) } });
    expect(r.status).toBe(409);
  });
});

describe("الإدارة", () => {
  it("من غير المفتاح الصحيح: 401", async () => {
    expect((await call("/api/admin/orders")).status).toBe(401);
    expect((await call("/api/admin/orders", { headers: { authorization: "Bearer wrong" } })).status).toBe(401);
  });

  // 503 مش 401: باش صفحة الإدارة تقول «المفتاح مش محطوط» بدل «المفتاح غلط»
  it("لو ADMIN_KEY مش محطوط في Cloudflare، ما حد يدخل (حتى بمفتاح فاضي)", async () => {
    delete env.ADMIN_KEY;
    for (const key of ["", "undefined"]) {
      const r = await call("/api/admin/orders", { headers: { authorization: `Bearer ${key}` } });
      expect(r.status).toBe(503);
      expect((await r.json()).error).toBe("admin_key_missing");
    }
  });

  it("الأدمن يشوف كل الطلبات، الجديد فوق", async () => {
    await newOrder({ name: "أول" });
    await new Promise((r) => setTimeout(r, 5));
    await newOrder({ name: "ثاني" });
    const list = await (await call("/api/admin/orders", { headers: admin })).json();
    expect(list.map((o: { content: { name: string } }) => o.content.name)).toEqual(["ثاني", "أول"]);
  });

  it("التأكيد يعطي رابط، ويشيل تاريخ الانتهاء (الدعوة المفعّلة ما تتمسحش)", async () => {
    const { token } = await newOrder({}, { slug: "ahmed-shaimaa" });
    const r = await (await call(`/api/admin/orders/${token}`, { method: "POST", body: { action: "activate" }, headers: admin })).json();
    expect(r.slug).toBe("ahmed-shaimaa");
    expect(env.ORDERS!.data.get(`order:${token}`)?.ttl).toBeUndefined();
    expect(await env.ORDERS!.get("slug:ahmed-shaimaa")).toBe(token);
  });

  it("رابطين بنفس الاسم: الثاني ياخذ اسم مختلف", async () => {
    const a = await newOrder({}, { slug: "same" });
    const b = await newOrder({}, { slug: "same" });
    const ra = await (await call(`/api/admin/orders/${a.token}`, { method: "POST", body: { action: "activate" }, headers: admin })).json();
    const rb = await (await call(`/api/admin/orders/${b.token}`, { method: "POST", body: { action: "activate" }, headers: admin })).json();
    expect(ra.slug).toBe("same");
    expect(rb.slug).not.toBe("same");
  });

  it("أمر مش معروف: 400", async () => {
    const { token } = await newOrder();
    expect((await call(`/api/admin/orders/${token}`, { method: "POST", body: { action: "delete" }, headers: admin })).status).toBe(400);
  });
});

describe("الدعوة للمعازيم", () => {
  async function activeWithGuests() {
    const { token } = await newOrder({ guestsOn: true, guests: ["سالم", "مريم", "سالم"] }, { slug: "wedding" });
    await call(`/api/admin/orders/${token}`, { method: "POST", body: { action: "activate" }, headers: admin });
    return (await env.ORDERS!.get(`order:${token}`, "json")).guestCodes as { name: string; code: string }[];
  }

  it("الأسماء المكررة تتشال، وكل اسم ياخذ رمز", async () => {
    const codes = await activeWithGuests();
    expect(codes.map((g) => g.name)).toEqual(["سالم", "مريم"]);
    for (const g of codes) expect(g.code).toMatch(/^[a-z0-9]{6}$/);
  });

  it("المعزوم ما يشوفش قائمة الأسماء كاملة، بس اسمه هو", async () => {
    const codes = await activeWithGuests();
    const inv = await (await call(`/api/i/wedding/${codes[1].code}`)).json();
    expect(inv.guest).toBe("مريم");
    expect(inv.content).not.toHaveProperty("guests");
    expect(JSON.stringify(inv)).not.toContain("سالم");
  });

  it("رمز غلط: الدعوة تفتح من غير اسم", async () => {
    await activeWithGuests();
    const inv = await (await call("/api/i/wedding/zzzzzz")).json();
    expect(inv.guest).toBe("");
  });

  it("الدعوة اللي ما تأكدتش ولا انرفضت ما تفتحش", async () => {
    const { token } = await newOrder({}, { slug: "pending-one" });
    expect((await call("/api/i/pending-one")).status).toBe(404);
    await call(`/api/admin/orders/${token}`, { method: "POST", body: { action: "reject" }, headers: admin });
    expect((await call("/api/i/pending-one")).status).toBe(404);
  });
});

describe("الأغنية اللي يرفعها الزبون", () => {
  // أول بايتات ملف mp3 (ID3) وبعدها أي حاجة
  const mp3 = (n = 64) => new Uint8Array([0x49, 0x44, 0x33, 3, 0, 0, ...new Array(n).fill(7)]);
  const upload = (token: string, body: Uint8Array) => call(`/api/orders/${token}/music`, { method: "PUT", body });

  it("ترتفع وتتحفظ بمدة الطلب المعلّق، وصفحة الطلب تعرف إنها موجودة", async () => {
    const { token } = await newOrder({ music: "upload" });
    expect((await upload(token, mp3())).status).toBe(200);
    expect(env.ORDERS!.data.get(`music:${token}`)?.ttl).toBe(14 * 86400);
    const o = await (await call(`/api/orders/${token}`)).json();
    expect(o.hasMusic).toBe(true);
    expect(o.content.music).toBe("upload");
  });

  it("ملف مش صوت يترفض، والكبير فوق 4 ميجا يترفض", async () => {
    const { token } = await newOrder();
    expect((await upload(token, new TextEncoder().encode("<html>hi</html>"))).status).toBe(415);
    const big = new Uint8Array(4 * 1024 * 1024 + 10);
    big.set([0x49, 0x44, 0x33]);
    expect((await upload(token, big)).status).toBe(413);
  });

  it("بعد التأكيد ما تتبدلش، وتولي دايمة، والمعازيم يسمعوها من /api/m/<slug>", async () => {
    const { token } = await newOrder({ music: "upload" }, { slug: "with-song" });
    await upload(token, mp3());
    await call(`/api/admin/orders/${token}`, { method: "POST", body: { action: "activate" }, headers: admin });
    expect(env.ORDERS!.data.get(`music:${token}`)?.ttl).toBeUndefined();
    expect((await upload(token, mp3())).status).toBe(409);
    const r = await call("/api/m/with-song");
    expect(r.status).toBe(200);
    expect(r.headers.get("content-type")).toBe("audio/mpeg");
    expect(r.headers.get("x-content-type-options")).toBe("nosniff");
  });

  it("تدعم Range (سفاري يحتاجها)", async () => {
    const { token } = await newOrder({ music: "upload" });
    await upload(token, mp3(100));
    const r = await call(`/api/orders/${token}/music`, { headers: { range: "bytes=0-9" } });
    expect(r.status).toBe(206);
    expect(r.headers.get("content-range")).toBe("bytes 0-9/106");
    expect((await r.arrayBuffer()).byteLength).toBe(10);
  });

  it("الدعوة اللي ما تأكدتش: أغنيتها ما تطلعش للعموم", async () => {
    const { token } = await newOrder({ music: "upload" }, { slug: "not-yet" });
    await upload(token, mp3());
    expect((await call("/api/m/not-yet")).status).toBe(404);
  });

  it("اختار يرفع وما رفعش: الدعوة تطلع بلا موسيقى", async () => {
    const { token } = await newOrder({ music: "upload" }, { slug: "no-file" });
    await call(`/api/admin/orders/${token}`, { method: "POST", body: { action: "activate" }, headers: admin });
    const inv = await (await call("/api/i/no-file")).json();
    expect(inv.content.music).toBe("");
  });

  it("يقدر يشيلها قبل التأكيد", async () => {
    const { token } = await newOrder({ music: "upload" });
    await upload(token, mp3());
    expect((await call(`/api/orders/${token}/music`, { method: "DELETE" })).status).toBe(200);
    expect(env.ORDERS!.data.has(`music:${token}`)).toBe(false);
    expect((await (await call(`/api/orders/${token}`)).json()).hasMusic).toBe(false);
  });

  it("أكثر من 10 رفعات للطلب: 429", async () => {
    const { token } = await newOrder();
    for (let i = 0; i < 10; i++) expect((await upload(token, mp3())).status).toBe(200);
    expect((await upload(token, mp3())).status).toBe(429);
  });
});

describe("سجل التهاني", () => {
  async function active(over: Record<string, unknown> = {}) {
    const { token } = await newOrder(over, { slug: "farah" });
    await call(`/api/admin/orders/${token}`, { method: "POST", body: { action: "activate" }, headers: admin });
    return token;
  }
  const wish = (body: Record<string, unknown>, ip = "1.1.1.1") => call("/api/i/farah/wishes", { method: "POST", body }, ip);

  it("المعزوم يكتب، والكل يشوفها، الجديد فوق", async () => {
    await active();
    expect((await wish({ name: "سالم", text: "مبروك" })).status).toBe(200);
    await wish({ name: "مريم", text: "ألف مبروك" });
    const r = await (await call("/api/i/farah/wishes")).json();
    expect(r.wishes.map((w: { name: string }) => w.name)).toEqual(["مريم", "سالم"]);
  });

  it("الدعوة اللي ما تأكدتش، ولا اللي قفلت السجل: ما فيش سجل", async () => {
    await newOrder({}, { slug: "farah" });
    expect((await call("/api/i/farah/wishes")).status).toBe(404);
  });

  it("اللي قفلت السجل: 404", async () => {
    await active({ wishes: false });
    expect((await wish({ name: "س", text: "م" })).status).toBe(404);
  });

  it("فاضي يترفض، وأكثر من 5 في الساعة من نفس الجهاز: 429", async () => {
    await active();
    expect((await wish({ name: "", text: "م" })).status).toBe(400);
    for (let i = 0; i < 5; i++) expect((await wish({ name: "س", text: `${i}` })).status).toBe(200);
    expect((await wish({ name: "س", text: "6" })).status).toBe(429);
    expect((await wish({ name: "س", text: "7" }, "9.9.9.9")).status).toBe(200);
  });

  it("صاحبة الدعوة تمسح تهنئة برابط طلبها", async () => {
    const token = await active();
    const { wishes } = await (await wish({ name: "س", text: "كلام مش حلو" })).json();
    const r = await (await call(`/api/orders/${token}/wishes`, { method: "POST", body: { remove: wishes[0].id } })).json();
    expect(r.wishes).toHaveLength(0);
  });
});

describe("خيارات الشكل", () => {
  it("اللون والخط والحركة من القائمة بس، والغلط يرجع لاختيار القالب", async () => {
    const { token } = await newOrder({ template: "t-dear", tone: "navy", font: "kufi", effect: "gold", musicStart: 12.7 });
    const { content: c } = await env.ORDERS!.get(`order:${token}`, "json");
    expect(c).toMatchObject({ tone: "navy", font: "kufi", effect: "gold", musicStart: 12 });
    const bad = await newOrder({ template: "t-dear", tone: "pink!", font: "x", effect: "y", music: "evil.mp3", musicStart: 99999 });
    const { content: b } = await env.ORDERS!.get(`order:${bad.token}`, "json");
    expect(b).toMatchObject({ tone: "wine", font: "ruqaa", effect: "petals", music: "", musicStart: 900 });
  });
});

describe("باقي الروابط", () => {
  it("/api/config يرجع أرقام التحويل من Cloudflare", async () => {
    expect(await (await call("/api/config")).json()).toEqual({ libyana: "0910000000", madar: "" });
  });

  it("الملفات العادية تمشي لـ ASSETS", async () => {
    expect(await (await call("/edit")).text()).toBe("asset:/edit");
  });

  it("من غير KV: 503 بدل ما يطيح", async () => {
    delete env.ORDERS;
    expect((await call("/api/config")).status).toBe(503);
  });
});
