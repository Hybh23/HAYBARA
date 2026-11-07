// يخلي دقّة تخدم بلا نت: نخزنوا ملفات التطبيق أول مرة، وبعدها نخدموا منهم.
// لما نبدلوا أي ملف، نزيدوا رقم VERSION باش الموبايلات ياخذوا النسخة الجديدة.
const VERSION = "daqqa-v2";
const FILES = ["./", "index.html", "style.css", "app.js", "icon.svg", "manifest.webmanifest", "vendor/three.module.min.js",
  "icons/icon-192.png", "icons/icon-512.png", "icons/maskable-512.png", "icons/apple-touch-icon.png"];
const FONTS = ["fonts.googleapis.com", "fonts.gstatic.com"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FILES)));
  self.skipWaiting();
});

self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k)))));
  self.clients.claim();
});

self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  const url = new URL(e.request.url);
  // الخطوط من جوجل: ناخذوها مرة ونخلوها عندنا
  if (FONTS.includes(url.hostname)) {
    e.respondWith(caches.open(VERSION).then((c) => c.match(e.request).then((hit) => hit || fetch(e.request).then((res) => {
      c.put(e.request, res.clone());
      return res;
    // أول مرة بلا نت: الصفحة تمشي بخط الجهاز لين يرجع النت
    }).catch(() => new Response("", { headers: { "content-type": "text/css" } })))));
    return;
  }
  if (url.origin !== location.origin) return;
  // النت أول (باش ديما ناخذوا الجديد)، ولو ما فيش نت نرجعوا للمخزن
  e.respondWith(
    fetch(e.request)
      .then((res) => {
        const copy = res.clone();
        caches.open(VERSION).then((c) => c.put(e.request, copy));
        return res;
      })
      .catch(() => caches.match(e.request).then((r) => r || caches.match("index.html")))
  );
});
