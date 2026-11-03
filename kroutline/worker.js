// Worker كروتلاين: يخدم ملفات الموقع (public/)، وفوقهم:
//   GET  /api/config                ← أرقام تحويل الرصيد (من متغيرات Cloudflare، مش من الكود)
//   POST /api/orders                ← الزبون يبعت الدعوة بعد ما حوّل الرصيد. يرجع token سري
//   GET  /api/orders/<token>        ← صفحة الطلب: الحالة، والرابط لما يتفعّل
//   PUT  /api/orders/<token>        ← تعديل الدعوة قبل التأكيد بس. بعد التأكيد تتقفل
//   GET  /api/i/<slug>[/<code>]     ← محتوى الدعوة المفعّلة بس (واسم المعزوم لو فيه رمز)
//   GET  /i/<slug>[/<code>]         ← صفحة الدعوة، بعنوان ووصف واتساب متاعها
//   PUT|DELETE /api/orders/<token>/music ← الزبون يرفع أغنيته (ولا يشيلها) قبل التأكيد بس
//   GET  /api/orders/<token>/music  ← الأغنية المرفوعة (للمعاينة في المحرر)
//   GET  /api/m/<slug>              ← أغنية الدعوة المفعّلة (للمعازيم)
//   GET|POST /api/i/<slug>/wishes   ← سجل التهاني: المعازيم يقروا ويكتبوا (الدعوة المفعّلة بس)
//   POST /api/orders/<token>/wishes ← صاحبة الدعوة تمسح تهنئة {remove: id}
//   GET  /api/admin/orders          ← كل الطلبات (admin.html). يحتاج ADMIN_KEY
//   POST /api/admin/orders/<token>  ← {action: "activate"|"reject", slug?}
//
// ما فيش حسابات: الـtoken اللي في رابط صفحة الطلب هو المفتاح.
// أسماء المعازيم: كل اسم ياخذ رمز عشوائي (/i/<slug>/<code>)، باش ما حد يكتب اسم من عنده في الرابط.
//
// يحتاج من Cloudflare:
//   - KV اسمه ORDERS (الـid في wrangler.jsonc)
//   - سر ADMIN_KEY
//   - PAY_LIBYANA و/أو PAY_MADAR: الأرقام اللي يحوّلوا عليها الرصيد. لو مش موجودين، الطلب مقفول.

import {
  findTemplate, findOccasion, findHost, findShape, findColor, findEdge, RELATIONS, genderOf, composeInvite, shortTitle, LIMITS,
  FONTS, EFFECTS, MUSIC, MUSIC_MAX, MUSIC_START_MAX, imagesFor,
} from "./public/js/templates.js";

const MAX_ORDERS_PER_HOUR = 5;
const PENDING_DAYS = 14; // الطلب اللي ما تأكدش يتمسح وحده بعد أسبوعين

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });

const str = (v, max) => String(v ?? "").replace(/[\u0000-\u001f]/g, " ").trim().slice(0, max);
const dateOk = (v) => /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : "";
const timeOk = (v) => /^\d{2}:\d{2}$/.test(v) ? v : "";
const urlOk = (v) => (/^https:\/\/[^\s]+$/i.test(v) ? v : "");
const phoneOk = (v) => String(v ?? "").replace(/[^\d+]/g, "").slice(0, 16);
const slugOk = (v) => (/^[a-z0-9](?:[a-z0-9-]{1,38}[a-z0-9])$/.test(v) ? v : "");
const randomId = (n) => [...crypto.getRandomValues(new Uint8Array(n))].map((b) => "abcdefghjkmnpqrstuvwxyz23456789"[b % 31]).join("");

// ننظفوا المحتوى ونخلوا بس الخانات اللي نعرفوها. أي حاجة زايدة تطيح.
const pick = (v, list, fallback) => (list.includes(v) ? v : fallback);

function cleanContent(c) {
  if (!c || typeof c !== "object") return null;
  const t = findTemplate(c.template);
  if (!t) return null;
  const occ = findOccasion(c.occasion);
  const out = {
    template: t.id,
    occasion: occ.id,
    title: str(c.title, LIMITS.text),
    frameShape: findShape(c.frameShape).id,
    frameColor: findColor(c.frameColor).id,
    frameEdge: findEdge(c.frameEdge).id,
    tone: t.tones?.includes(c.tone) ? c.tone : t.tones?.[0] || "",
    hostType: findHost(c.hostType).id,
    host: str(c.host, LIMITS.text),
    side: pick(c.side, ["bride", "groom"], "bride"),
    gender: pick(c.gender, ["f", "m"], "f"),
    relation: "",
    name: str(c.name, LIMITS.text),
    intro: str(c.intro, LIMITS.long),
    body: str(c.body, LIMITS.long),
    events: (Array.isArray(c.events) ? c.events : []).slice(0, LIMITS.events).map((e) => ({
      name: str(e?.name, LIMITS.text),
      date: dateOk(e?.date),
      time: timeOk(e?.time),
      venue: str(e?.venue, LIMITS.text),
      address: str(e?.address, LIMITS.text * 2),
      map: urlOk(str(e?.map, 500)),
    })),
    countdown: Math.max(0, Math.min(LIMITS.events - 1, Number(c.countdown) || 0)),
    notes: (Array.isArray(c.notes) ? c.notes : []).slice(0, LIMITS.notes).map((n) => str(n, LIMITS.text * 2)).filter(Boolean),
    verse: Boolean(c.verse) && Boolean(occ.marriage),
    dua: Boolean(c.dua) && Boolean(occ.marriage),
    closing: str(c.closing, LIMITS.text),
    font: FONTS.some((f) => f.id === c.font) ? c.font : t.font || "",
    effect: EFFECTS.some((e) => e.id === c.effect) ? c.effect : t.effect || "",
    // «upload» = أغنية رفعها الزبون (الملف بروحه في KV)، ولا وحدة من قائمتنا، ولا بلا
    music: c.music === "upload" || MUSIC.some((m) => m.id === c.music) ? c.music : "",
    musicStart: Math.max(0, Math.min(MUSIC_START_MAX, Math.floor(Number(c.musicStart) || 0))),
    wishes: c.wishes !== false, // سجل التهاني: مفتوح لو ما قفلتهوش
    guestsOn: Boolean(c.guestsOn),
    guests: [],
  };
  // الصلة لازم تكون من القائمة وتمشي مع بنت ولا ولد
  out.relation = pick(c.relation, RELATIONS[genderOf(out)], "");
  if (out.guestsOn) {
    const names = (Array.isArray(c.guests) ? c.guests : []).map((n) => str(n, LIMITS.guest)).filter(Boolean);
    out.guests = [...new Set(names)].slice(0, LIMITS.guests);
  }
  // لازم اسم صاحب المناسبة، ولا (في الدعوة العادية) نص
  if (occ.free ? !out.body && !out.name : !out.name) return null;
  return out;
}

// كل اسم ياخذ رمز. لو الاسم كان موجود قبل نخلوا نفس الرمز
function syncGuests(o) {
  const old = new Map((o.guestCodes || []).map((g) => [g.name, g.code]));
  o.guestCodes = o.content.guests.map((name) => ({ name, code: old.get(name) || randomId(6) }));
}

const getOrder = (env, token) => (/^[a-z0-9]{24}$/.test(token) ? env.ORDERS.get(`order:${token}`, "json") : null);
const putOrder = (env, o) =>
  env.ORDERS.put(`order:${o.token}`, JSON.stringify(o), o.status === "active" ? {} : { expirationTtl: PENDING_DAYS * 86400 });

// اللي يشوفه الزبون في صفحة الطلب (من غير بيانات الإدارة)
const publicOrder = (o) => ({ status: o.status, template: o.template, price: o.price, slug: o.slug || "", content: o.content, guests: o.guestCodes || [], hasMusic: Boolean(o.music), createdAt: o.createdAt });

// ===== الأغنية اللي يرفعها الزبون =====
// تتحفظ في KV بروحها (music:<token>)، بنفس مدة الطلب. لما يتأكد الطلب تولي دايمة زي الدعوة.
// نشوفوا أول بايتات الملف باش نتأكدوا إنه صوت فعلاً (ما نخلوش حد يرفع أي ملف ويستعملنا استضافة).
function audioType(buf) {
  const b = new Uint8Array(buf.slice(0, 12));
  const at = (i, txt) => [...txt].every((ch, k) => b[i + k] === ch.charCodeAt(0));
  if (at(4, "ftyp")) return "audio/mp4"; // m4a
  if (at(0, "OggS")) return "audio/ogg";
  if (at(0, "RIFF") && at(8, "WAVE")) return "audio/wav";
  if (b[0] === 0xff && (b[1] & 0xf6) === 0xf0) return "audio/aac"; // aac بلا غلاف
  if (at(0, "ID3") || (b[0] === 0xff && (b[1] & 0xe0) === 0xe0)) return "audio/mpeg"; // mp3
  return "";
}
const musicKey = (token) => `music:${token}`;

async function putMusic(request, env, o) {
  if (o.status !== "pending") return json({ error: "locked" }, 409);
  // كل رفعة تكتب في KV (الحد المجاني 1000 كتابة في اليوم)، فنخلوها 10 رفعات للطلب
  if ((o.musicUploads || 0) >= 10) return json({ error: "too_many" }, 429);
  if (Number(request.headers.get("content-length")) > MUSIC_MAX) return json({ error: "too_big" }, 413);
  const buf = await request.arrayBuffer();
  if (buf.byteLength > MUSIC_MAX) return json({ error: "too_big" }, 413);
  const type = buf.byteLength ? audioType(buf) : "";
  if (!type) return json({ error: "not_audio" }, 415);
  await env.ORDERS.put(musicKey(o.token), buf, { expirationTtl: PENDING_DAYS * 86400, metadata: { type } });
  o.music = { type, size: buf.byteLength, at: new Date().toISOString() };
  o.musicUploads = (o.musicUploads || 0) + 1;
  await putOrder(env, o);
  return json({ ok: true });
}

async function deleteMusic(env, o) {
  if (o.status !== "pending") return json({ error: "locked" }, 409);
  await env.ORDERS.delete(musicKey(o.token));
  delete o.music;
  await putOrder(env, o);
  return json({ ok: true });
}

// نرجعوا الأغنية، وندعموا Range: سفاري على الآيفون ما يشغلش الصوت من غيرها
async function serveMusic(request, env, token, cache) {
  const { value, metadata } = await env.ORDERS.getWithMetadata(musicKey(token), "arrayBuffer");
  if (!value) return json({ error: "not_found" }, 404);
  const size = value.byteLength;
  const headers = {
    "content-type": metadata?.type || "audio/mpeg",
    "accept-ranges": "bytes",
    "x-content-type-options": "nosniff",
    "cache-control": cache,
  };
  const range = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get("range") || "");
  if (range && (range[1] || range[2])) {
    let start = range[1] ? Number(range[1]) : size - Number(range[2]);
    let end = range[1] && range[2] ? Math.min(Number(range[2]), size - 1) : size - 1;
    if (!range[1]) start = Math.max(0, start);
    if (start >= size || start > end) return new Response(null, { status: 416, headers: { ...headers, "content-range": `bytes */${size}` } });
    return new Response(value.slice(start, end + 1), { status: 206, headers: { ...headers, "content-range": `bytes ${start}-${end}/${size}`, "content-length": String(end - start + 1) } });
  }
  return new Response(value, { headers: { ...headers, "content-length": String(size) } });
}

async function createOrder(request, env) {
  if (!env.PAY_LIBYANA && !env.PAY_MADAR) return json({ error: "payments_closed" }, 503);
  let body;
  try { body = await request.json(); } catch { return json({ error: "bad_request" }, 400); }
  if (body.company) return json({ token: randomId(24) }); // فخ للبوتات

  const content = cleanContent(body.content);
  if (!content) return json({ error: "bad_content" }, 400);
  const payer = phoneOk(body.payer);
  if (payer.replace("+", "").length < 9) return json({ error: "bad_phone" }, 400);

  // ما نخلوش نفس الواحد يبعت أكثر من 5 طلبات في الساعة
  const ip = request.headers.get("cf-connecting-ip") || "unknown";
  const rl = `rl:${ip}:${new Date().toISOString().slice(0, 13)}`;
  const n = Number(await env.ORDERS.get(rl)) || 0;
  if (n >= MAX_ORDERS_PER_HOUR) return json({ error: "too_many" }, 429);
  await env.ORDERS.put(rl, String(n + 1), { expirationTtl: 3600 });

  const order = {
    token: randomId(24),
    status: "pending",
    template: content.template,
    price: findTemplate(content.template).price, // السعر من عندنا، مش من المتصفح
    payer,
    network: body.network === "madar" ? "madar" : "libyana",
    wantedSlug: slugOk(str(body.slug, 40).toLowerCase()),
    content,
    createdAt: new Date().toISOString(),
  };
  syncGuests(order);
  await putOrder(env, order);
  return json({ token: order.token });
}

async function updateOrder(request, env, token) {
  const o = await getOrder(env, token);
  if (!o) return json({ error: "not_found" }, 404);
  // بعد التأكيد الدعوة تتقفل: لا تعديل ولا أسماء جديدة
  if (o.status !== "pending") return json({ error: "locked" }, 409);
  let body;
  try { body = await request.json(); } catch { return json({ error: "bad_request" }, 400); }
  const content = cleanContent(body.content);
  if (!content) return json({ error: "bad_content" }, 400);
  // القالب يتبدل بس لو نفس السعر ولا أرخص، باش ما يدفعش 20 وياخذ قالب الـ50
  if (findTemplate(content.template).price > o.price) return json({ error: "template_price" }, 409);
  o.content = content;
  o.template = content.template;
  o.updatedAt = new Date().toISOString();
  syncGuests(o);
  await putOrder(env, o);
  return json({ ok: true });
}

// ===== الإدارة =====
// نقارنوا المفتاح بوقت ثابت: === يوقف عند أول حرف غلط، وفرق الوقت يقدر يكشف المفتاح حرف حرف.
// نحولوا الاثنين لـ SHA-256 أول باش حتى الطول ما يبانش.
async function sameSecret(a, b) {
  const enc = new TextEncoder();
  const [x, y] = await Promise.all([crypto.subtle.digest("SHA-256", enc.encode(a)), crypto.subtle.digest("SHA-256", enc.encode(b))]);
  return crypto.subtle.timingSafeEqual(x, y);
}

const authorized = async (request, env) => !!env.ADMIN_KEY && sameSecret(request.headers.get("authorization") || "", `Bearer ${env.ADMIN_KEY}`);

async function listOrders(env) {
  const out = [];
  let cursor;
  do {
    const page = await env.ORDERS.list({ prefix: "order:", cursor });
    for (const k of page.keys) {
      const o = await env.ORDERS.get(k.name, "json");
      if (o) out.push(o);
    }
    cursor = page.list_complete ? undefined : page.cursor;
  } while (cursor);
  return out.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

// اسم الرابط: اللي طلبه الزبون لو فاضي، ولا رقم عشوائي
async function freeSlug(env, wanted) {
  for (const s of [wanted, wanted && `${wanted}-${randomId(3)}`]) {
    if (s && !(await env.ORDERS.get(`slug:${s}`))) return s;
  }
  let s;
  do s = randomId(7); while (await env.ORDERS.get(`slug:${s}`));
  return s;
}

async function adminAction(request, env, token) {
  const o = await getOrder(env, token);
  if (!o) return json({ error: "not_found" }, 404);
  let body;
  try { body = await request.json(); } catch { return json({ error: "bad_request" }, 400); }

  if (body.action === "activate") {
    if (!o.slug) {
      o.slug = await freeSlug(env, slugOk(String(body.slug || "").toLowerCase()) || o.wantedSlug);
      await env.ORDERS.put(`slug:${o.slug}`, o.token);
    }
    o.status = "active";
    o.activatedAt = new Date().toISOString();
    // الأغنية كانت بمدة الطلب المعلّق: نعاودوا نحفظوها من غير مدة
    if (o.music) {
      const { value, metadata } = await env.ORDERS.getWithMetadata(musicKey(o.token), "arrayBuffer");
      if (value) await env.ORDERS.put(musicKey(o.token), value, { metadata });
      else delete o.music;
    }
  } else if (body.action === "reject") {
    o.status = "rejected";
  } else {
    return json({ error: "bad_action" }, 400);
  }
  await putOrder(env, o);
  return json({ ok: true, slug: o.slug || "" });
}

// المحتوى اللي يشوفه المعزوم: من غير قائمة الأسماء الكاملة، بس اسمه هو
async function invitationBySlug(env, slug, code = "") {
  if (!slugOk(slug)) return null;
  const token = await env.ORDERS.get(`slug:${slug}`);
  const o = token && (await getOrder(env, token));
  if (!o || o.status !== "active") return null;
  const { guests: _all, guestsOn: _on, ...content } = o.content;
  const guest = code ? (o.guestCodes || []).find((g) => g.code === code)?.name || "" : "";
  if (content.music === "upload" && !o.music) content.music = ""; // اختار يرفع وما رفعش: بلا موسيقى
  return { content, guest };
}

// صفحة الدعوة: نفس invite.html، بس بعنوان ووصف فيهم الأسماء (يبانوا في واتساب)
async function invitePage(request, env, slug, code) {
  const url = new URL(request.url);
  const page = await env.ASSETS.fetch(new Request(`${url.origin}/invite`, request));
  const inv = await invitationBySlug(env, slug, code);
  if (!inv) return page;
  const { content: c, guest } = inv;
  const title = guest ? `دعوة خاصة إلى ${guest}` : `دعوة ${shortTitle(c)}`;
  const line = composeInvite(c);
  const desc = [line.lead, line.name].filter(Boolean).join(" ").slice(0, 160) || "افتحوا الدعوة";
  const t = findTemplate(c.template);
  const set = (v) => ({ element: (el) => el.setAttribute("content", v) });
  let rw = new HTMLRewriter()
    .on("title", { element: (el) => el.setInnerContent(title) })
    .on('meta[property="og:title"]', set(title))
    .on('meta[property="og:description"]', set(desc))
    .on('meta[name="description"]', set(desc));
  // الغلاف رابط كامل (صور Unsplash) ولا مسار عندنا (القوالب القديمة)
  const first = imagesFor(t, c.tone).closed || t.cover;
  const cover = first && (first.startsWith("https://") ? first : `${url.origin}${first}`);
  if (cover) rw = rw.on("head", { element: (el) => el.append(`<meta property="og:image" content="${cover.replace(/&/g, "&amp;")}">`, { html: true }) });
  return rw.transform(page);
}

// ===== سجل التهاني =====
// كل دعوة عندها قائمة وحدة في KV (wishes:<slug>)، الجديد فوق، 300 تهنئة بالأكثر.
// المعزوم يكتب 5 مرات في الساعة بالأكثر من نفس الجهاز، باش ما حد يغرّق السجل.
const MAX_WISHES = 300;
const wishKey = (slug) => `wishes:${slug}`;
const publicWishes = (list) => list.map(({ id, name, text, at }) => ({ id, name, text, at }));

async function activeBySlug(env, slug) {
  if (!slugOk(slug)) return null;
  const token = await env.ORDERS.get(`slug:${slug}`);
  const o = token && (await getOrder(env, token));
  return o && o.status === "active" ? o : null;
}

async function wishesRoute(request, env, slug) {
  const o = await activeBySlug(env, slug);
  if (!o || o.content.wishes === false) return json({ error: "not_found" }, 404);
  const list = (await env.ORDERS.get(wishKey(slug), "json")) || [];
  if (request.method === "GET") return json({ wishes: publicWishes(list) });
  if (request.method !== "POST") return json({ error: "not_found" }, 404);
  let body;
  try { body = await request.json(); } catch { return json({ error: "bad_request" }, 400); }
  if (body.company) return json({ wishes: publicWishes(list) }); // فخ للبوتات
  const name = str(body.name, 40);
  const text = String(body.text ?? "").replace(/[\u0000-\u0009\u000b-\u001f]/g, " ").trim().slice(0, 280);
  if (!name || !text) return json({ error: "bad_content" }, 400);
  const ip = request.headers.get("cf-connecting-ip") || "unknown";
  const rl = `rlw:${slug}:${ip}:${new Date().toISOString().slice(0, 13)}`;
  const n = Number(await env.ORDERS.get(rl)) || 0;
  if (n >= 5) return json({ error: "too_many" }, 429);
  await env.ORDERS.put(rl, String(n + 1), { expirationTtl: 3600 });
  list.unshift({ id: randomId(8), name, text, at: new Date().toISOString() });
  await env.ORDERS.put(wishKey(slug), JSON.stringify(list.slice(0, MAX_WISHES)));
  return json({ wishes: publicWishes(list.slice(0, MAX_WISHES)) });
}

// صاحبة الدعوة (برابط صفحة طلبها) تشوف التهاني وتمسح اللي ما تبيهاش
async function ownerWishes(request, env, o) {
  if (!o.slug) return json({ wishes: [] });
  const list = (await env.ORDERS.get(wishKey(o.slug), "json")) || [];
  if (request.method === "GET") return json({ wishes: publicWishes(list) });
  let body;
  try { body = await request.json(); } catch { return json({ error: "bad_request" }, 400); }
  const next = list.filter((w) => w.id !== body.remove);
  await env.ORDERS.put(wishKey(o.slug), JSON.stringify(next));
  return json({ wishes: publicWishes(next) });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const p = url.pathname;
    const m = (re) => p.match(re)?.[1];

    if (p.startsWith("/i/")) {
      const [, slug = "", code = ""] = p.match(/^\/i\/([a-z0-9-]+)(?:\/([a-z0-9]{6}))?\/?$/) || [];
      return invitePage(request, env, slug, code);
    }
    if (!p.startsWith("/api/")) return env.ASSETS.fetch(request);
    if (!env.ORDERS) return json({ error: "not_ready" }, 503);

    if (p === "/api/config") {
      return json({ libyana: env.PAY_LIBYANA || "", madar: env.PAY_MADAR || "" });
    }
    if (p === "/api/orders" && request.method === "POST") return createOrder(request, env);

    const mt = m(/^\/api\/orders\/([a-z0-9]+)\/music$/);
    if (mt) {
      const o = await getOrder(env, mt);
      if (!o) return json({ error: "not_found" }, 404);
      if (request.method === "PUT") return putMusic(request, env, o);
      if (request.method === "DELETE") return deleteMusic(env, o);
      if (request.method === "GET") return serveMusic(request, env, o.token, "no-store");
    }
    const ms = m(/^\/api\/m\/([a-z0-9-]+)$/);
    if (ms && request.method === "GET") {
      const t = slugOk(ms) && (await env.ORDERS.get(`slug:${ms}`));
      const o = t && (await getOrder(env, t));
      if (!o || o.status !== "active" || !o.music) return json({ error: "not_found" }, 404);
      // الدعوة المفعّلة ما تتبدلش، فالأغنية تتخزن في المتصفح يوم
      return serveMusic(request, env, o.token, "public, max-age=86400");
    }

    const token = m(/^\/api\/orders\/([a-z0-9]+)$/);
    if (token) {
      if (request.method === "GET") {
        const o = await getOrder(env, token);
        return o ? json(publicOrder(o)) : json({ error: "not_found" }, 404);
      }
      if (request.method === "PUT") return updateOrder(request, env, token);
    }

    const wm = m(/^\/api\/i\/([a-z0-9-]+)\/wishes$/);
    if (wm) return wishesRoute(request, env, wm);
    const ow = m(/^\/api\/orders\/([a-z0-9]+)\/wishes$/);
    if (ow) {
      const o = await getOrder(env, ow);
      return o ? ownerWishes(request, env, o) : json({ error: "not_found" }, 404);
    }

    const im = p.match(/^\/api\/i\/([a-z0-9-]+)(?:\/([a-z0-9]{6}))?$/);
    if (im) {
      const inv = await invitationBySlug(env, im[1], im[2] || "");
      return inv ? json(inv) : json({ error: "not_found" }, 404);
    }

    if (p.startsWith("/api/admin/")) {
      // نفرقوا بين «المفتاح مش محطوط في Cloudflare» و«المفتاح غلط»، باش نعرفوا وين المشكلة
      if (!env.ADMIN_KEY) return json({ error: "admin_key_missing" }, 503);
      if (!(await authorized(request, env))) return json({ error: "unauthorized" }, 401);
      if (p === "/api/admin/orders" && request.method === "GET") return json(await listOrders(env));
      const t = m(/^\/api\/admin\/orders\/([a-z0-9]+)$/);
      if (t && request.method === "POST") return adminAction(request, env, t);
    }

    return json({ error: "not_found" }, 404);
  },
};
