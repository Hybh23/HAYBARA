// يخلي تزداني يخدم بلا نت: نخزنوا ملفات التطبيق أول مرة، وبعدها نخدموا منهم.
// لما نبدلوا أي ملف، نزيدوا رقم VERSION باش الموبايلات ياخذوا النسخة الجديدة.
const VERSION = "tazdani-v3";
const FILES = ["./", "index.html", "style.css", "app.js", "icon.svg", "manifest.webmanifest"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FILES)));
  self.skipWaiting();
});

self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k)))));
  self.clients.claim();
});

// النت أول (باش ديما ناخذوا الجديد)، ولو ما فيش نت نرجعوا للمخزن
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  // الأسعار ما نخزنوهاش هني: التطبيق نفسه يحفظ آخر أسعار جت
  if (new URL(e.request.url).pathname.startsWith("/api/")) return;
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
