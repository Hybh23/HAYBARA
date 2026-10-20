// Worker تزداني: يخدم ملفات التطبيق، وزيدهم رابط واحد /api/rates يجيب الأسعار.
// ليش من هني ومش من الموبايل مباشرة؟ باش لو بدلنا مصدر الأسعار نبدلوه في مكان واحد،
// وباش نخزنوا النتيجة 6 ساعات وما نضغطوش على المصادر المجانية.
//
// سعر الدولار في السوق (اللي يتعامل بيه الناس) ما عندهش مصدر مجاني مضمون،
// فنحطوه احنا بإيدنا في Cloudflare: مشروع tazdani ← Settings ← Variables and Secrets
//   MARKET_USD  = سعر الدولار في السوق بالدينار (مثلاً 10.2)
// ونبدلوه من هناك وقت ما يتبدل، من غير ما نلمسوا الكود. ومنه يتحسب الباقي:
// - اليورو = سعر الدولار في السوق × سعر اليورو مقابل الدولار (open.er-api.com)
// - الذهب  = سعر الأونصة العالمي بالدولار (api.gold-api.com) ÷ 31.1 × سعر الدولار في السوق
// لو MARKET_USD مش محطوط، نرجعوا للسعر الرسمي من open.er-api.com.

const CACHE_SECONDS = 6 * 60 * 60;
const OUNCE_GRAMS = 31.1035;

async function getRates(env) {
  const [fx, gold] = await Promise.all([
    fetch("https://open.er-api.com/v6/latest/USD").then((r) => r.json()),
    fetch("https://api.gold-api.com/price/XAU").then((r) => r.json()),
  ]);
  const market = Number(env.MARKET_USD) || 0;
  const usdLyd = market || fx?.rates?.LYD;
  const eurPerUsd = fx?.rates?.EUR;
  const ounceUsd = gold?.price;
  if (!usdLyd || !eurPerUsd || !ounceUsd) throw new Error("bad source data");
  return {
    usd: round(usdLyd),
    eur: round(usdLyd / eurPerUsd),
    // جرام ذهب عيار 24 بالدينار. التطبيق يحسب 21 و18 منه
    gold24: round((ounceUsd / OUNCE_GRAMS) * usdLyd),
    kind: market ? "market" : "official",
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
    // سعر السوق داخل المفتاح، باش لما نبدلوه في Cloudflare يطلع الجديد طول ومش القديم المخزن
    const key = new Request(url.origin + "/api/rates?m=" + (env.MARKET_USD || "0"));
    const hit = await cache.match(key);
    if (hit) return hit;

    try {
      const body = JSON.stringify(await getRates(env));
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
