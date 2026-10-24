// Worker بابلاين: يخدم ملفات الموقع، وفوقهم حاجتين:
//   POST /api/submit          ← نموذج «زيد موقعك». يتحفظ في KV
//   GET  /api/submissions     ← نشوفوا الطلبات (admin.html). يحتاج ADMIN_KEY
//   DELETE /api/submissions?key=...  ← نمسحوا طلب بعد ما نراجعوه
// الطلبات ما تنزلش في الدليل وحدها: نراجعوها، ونتحققوا من الرابط، وبعدها نزيدوها للجدول بإيدنا.
//
// يحتاج من Cloudflare:
//   - KV اسمه SUBMISSIONS (الـid في wrangler.jsonc)
//   - سر ADMIN_KEY (Settings ← Variables and Secrets ← Secret)
// لو مش موجودين، النموذج يقول «قريب» والموقع يخدم عادي.

const CATEGORIES = ["gov", "money", "telecom", "energy", "education", "health", "travel", "shopping", "food", "jobs", "news"];
const MAX_PER_HOUR = 5;

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });

const clean = (v, max) => String(v ?? "").replace(/[\u0000-\u001f]/g, " ").trim().slice(0, max);
const okUrl = (u) => !u || /^https?:\/\/[^\s]+\.[^\s]+$/i.test(u);

async function submit(request, env) {
  if (!env.SUBMISSIONS) return json({ error: "not_ready" }, 503);
  let body;
  try { body = await request.json(); } catch { return json({ error: "bad_request" }, 400); }

  // فخ للبوتات: خانة مخفية، الإنسان ما يعبيهاش
  if (body.company) return json({ ok: true });

  const item = {
    kind: body.kind === "report" ? "report" : "add",
    name: clean(body.name, 80),
    category: CATEGORIES.includes(body.category) ? body.category : "",
    type: ["website", "app", "both"].includes(body.type) ? body.type : "",
    website: clean(body.website, 300),
    android: clean(body.android, 300),
    ios: clean(body.ios, 300),
    description: clean(body.description, 300),
    owner: Boolean(body.owner),
    contact: clean(body.contact, 100),
    about: clean(body.about, 40), // في «الرابط غلط؟»: id الخدمة اللي فيها الغلط
    at: new Date().toISOString(),
  };
  if (!item.name) return json({ error: "name_required" }, 400);
  if (![item.website, item.android, item.ios].every(okUrl)) return json({ error: "bad_url" }, 400);
  if (item.kind === "add" && !item.website && !item.android && !item.ios) return json({ error: "link_required" }, 400);

  // ما نخلوش نفس الواحد يبعت أكثر من 5 في الساعة
  const ip = request.headers.get("cf-connecting-ip") || "unknown";
  const rlKey = `rl:${ip}:${new Date().toISOString().slice(0, 13)}`;
  const count = Number(await env.SUBMISSIONS.get(rlKey)) || 0;
  if (count >= MAX_PER_HOUR) return json({ error: "too_many" }, 429);
  await env.SUBMISSIONS.put(rlKey, String(count + 1), { expirationTtl: 3600 });

  const key = `sub:${item.at}:${crypto.randomUUID().slice(0, 8)}`;
  await env.SUBMISSIONS.put(key, JSON.stringify(item));
  return json({ ok: true });
}

// نقارنوا المفتاح بوقت ثابت: === يوقف عند أول حرف غلط، وفرق الوقت يقدر يكشف المفتاح حرف حرف.
// نحولوا الاثنين لـ SHA-256 أول باش حتى الطول ما يبانش.
async function sameSecret(a, b) {
  const enc = new TextEncoder();
  const [x, y] = await Promise.all([crypto.subtle.digest("SHA-256", enc.encode(a)), crypto.subtle.digest("SHA-256", enc.encode(b))]);
  return crypto.subtle.timingSafeEqual(x, y);
}

async function authorized(request, env) {
  return !!env.ADMIN_KEY && sameSecret(request.headers.get("authorization") || "", `Bearer ${env.ADMIN_KEY}`);
}

async function list(env) {
  const out = [];
  let cursor;
  do {
    const page = await env.SUBMISSIONS.list({ prefix: "sub:", cursor });
    for (const k of page.keys) {
      const v = await env.SUBMISSIONS.get(k.name, "json");
      if (v) out.push({ key: k.name, ...v });
    }
    cursor = page.list_complete ? undefined : page.cursor;
  } while (cursor);
  return out.reverse(); // الجديد فوق
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/submit" && request.method === "POST") return submit(request, env);

    if (url.pathname === "/api/submissions") {
      if (!env.SUBMISSIONS) return json({ error: "not_ready" }, 503);
      if (!(await authorized(request, env))) return json({ error: "unauthorized" }, 401);
      if (request.method === "GET") return json(await list(env));
      if (request.method === "DELETE") {
        const key = url.searchParams.get("key") || "";
        if (!key.startsWith("sub:")) return json({ error: "bad_key" }, 400);
        await env.SUBMISSIONS.delete(key);
        return json({ ok: true });
      }
    }

    if (url.pathname.startsWith("/api/")) return json({ error: "not_found" }, 404);
    return env.ASSETS.fetch(request);
  },
};
