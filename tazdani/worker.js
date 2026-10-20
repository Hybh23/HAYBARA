// Worker تزداني: يخدم ملفات التطبيق، وزيدهم رابط واحد /api/rates يجيب الأسعار.
// ليش من هني ومش من الموبايل مباشرة؟ باش لو بدلنا مصدر الأسعار نبدلوه في مكان واحد،
// وباش نخزنوا النتيجة 6 ساعات وما نضغطوش على المصادر المجانية.
//
// سعر الدولار بالدينار يكتبه المستخدم بروحه في التطبيق (يتبدل كل شوية في السوق).
// هني نجيبوا بس الأسعار العالمية بالدولار، والتطبيق يحسب منهم بسعر الدولار متاعه:
// - eurUsd: كم دولار في اليورو (open.er-api.com)
// - gold24Usd: سعر جرام ذهب عيار 24 بالدولار (api.gold-api.com ÷ 31.1)

const CACHE_SECONDS = 6 * 60 * 60;
const OUNCE_GRAMS = 31.1035;

async function getRates() {
  const [fx, gold] = await Promise.all([
    fetch("https://open.er-api.com/v6/latest/USD").then((r) => r.json()),
    fetch("https://api.gold-api.com/price/XAU").then((r) => r.json()),
  ]);
  const eurPerUsd = fx?.rates?.EUR;
  const ounceUsd = gold?.price;
  if (!eurPerUsd || !ounceUsd) throw new Error("bad source data");
  return {
    eurUsd: Math.round((1 / eurPerUsd) * 10000) / 10000,
    gold24Usd: round(ounceUsd / OUNCE_GRAMS),
    updated: new Date().toISOString(),
  };
}

const round = (n) => Math.round(n * 100) / 100;

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname !== "/api/rates") return env.ASSETS.fetch(request);

    // نخزنوا الجواب في كاش Cloudflare 6 ساعات
    const cache = caches.default;
    const key = new Request(url.origin + "/api/rates");
    const hit = await cache.match(key);
    if (hit) return hit;

    try {
      const body = JSON.stringify(await getRates());
      const res = new Response(body, {
        headers: { "content-type": "application/json; charset=utf-8", "cache-control": `public, max-age=${CACHE_SECONDS}` },
      });
      ctx.waitUntil(cache.put(key, res.clone()));
      return res;
    } catch {
      return new Response(JSON.stringify({ error: "rates unavailable" }), {
        status: 502,
        headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
      });
    }
  },
};
