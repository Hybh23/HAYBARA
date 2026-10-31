// يصوّر index.html فريم بفريم ويطلّعه فيديو MP4 (H.264، 30 فريم، 1080×1920).
// نشغلوه من مجلد promo-video:  node render.mjs
// يحتاج playwright (chromium) وffmpeg على الجهاز. الناتج: hybara-promo-9x16.mp4
// الفكرة: نوقفوا كل حركات CSS ونحطوا وقتها بإيدينا لكل فريم، باش الفيديو يطلع ناعم مهما كان الجهاز بطيء.

import { createRequire } from "node:module";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import path from "node:path";

// require بدل import: باش يلقى playwright المثبت على الجهاز حتى لو مش في node_modules متاع المشروع
const { chromium } = createRequire(import.meta.url)("playwright");

const here = path.dirname(fileURLToPath(import.meta.url));
const FPS = 30;
const DURATION = 25; // بالثواني. لو طوّلنا المشهد الأخير نزيدوها هني
const OUT = path.join(here, "hybara-promo-9x16.mp4");

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
await page.goto("file://" + path.join(here, "index.html"));
// نستنوا الخطوط والصورة قبل أول فريم، وإلا أول ثواني تطلع بخط Tahoma
await page.evaluate(async () => {
  await document.fonts.ready;
  await Promise.all([...document.images].map((img) => img.decode().catch(() => {})));
});

// ffmpeg ياخذ الصور PNG من stdin ويركبهم فيديو. yuv420p باش يشتغل على إنستغرام وواتساب والآيفون
const ff = spawn("ffmpeg", [
  "-y", "-loglevel", "error",
  "-f", "image2pipe", "-framerate", String(FPS), "-i", "-",
  "-c:v", "libx264", "-preset", "slow", "-crf", "18",
  "-pix_fmt", "yuv420p", "-movflags", "+faststart",
  OUT,
], { stdio: ["pipe", "inherit", "inherit"] });

const total = FPS * DURATION;
for (let i = 0; i < total; i++) {
  const ms = (i / FPS) * 1000;
  await page.evaluate((t) => {
    for (const anim of document.getAnimations()) {
      anim.pause();
      anim.currentTime = t;
    }
  }, ms);
  const png = await page.screenshot({ type: "png" });
  if (!ff.stdin.write(png)) await new Promise((r) => ff.stdin.once("drain", r));
  if (i % FPS === 0) process.stdout.write(`\r${i / FPS}s / ${DURATION}s`);
}
ff.stdin.end();
await new Promise((r) => ff.on("close", r));
await browser.close();
console.log(`\nخلص: ${OUT}`);
