// يصوّر index.html فريم بفريم ويطلّعه فيديو بلا صوت (build/picture.mp4). الصوت يتركب بعدها بـmix.py.
// نشغلوه من نفس المجلد:  node render.mjs   (يحتاج playwright وffmpeg)
// motion blur: كل فريم نصوروه 3 مرات في لحظات قريبة (ثلث فريم بيناتهم) ونجمعوهم،
// باش الحركة السريعة تطلع ناعمة ومغبشة شوية زي الكاميرا، مش متقطعة.

import { createRequire } from "node:module";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import path from "node:path";

// require بدل import: باش يلقى playwright المثبت على الجهاز حتى لو مش في node_modules متاع المشروع
const { chromium } = createRequire(import.meta.url)("playwright");

const here = path.dirname(fileURLToPath(import.meta.url));
const FPS = 30;
const SUB = 3;          // كم صورة لكل فريم (للـmotion blur)
const DURATION = 19;    // بالثواني
const OUT = path.join(here, "build/picture.mp4");

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
page.on("pageerror", (e) => console.error("خطأ في الصفحة:", e.message));
await page.goto("file://" + path.join(here, "index.html"));
await page.evaluate(async () => {
  await document.fonts.ready;
  await Promise.all([...document.images].map((img) => img.decode().catch(() => {})));
});

// ffmpeg ياخذ 3 صور لكل فريم، يجمع كل 3 (tmix) وياخذ واحد منهم بس
const ff = spawn("ffmpeg", [
  "-y", "-loglevel", "error",
  "-f", "image2pipe", "-framerate", String(FPS * SUB), "-i", "-",
  "-vf", `tmix=frames=${SUB},select='eq(mod(n\\,${SUB})\\,${SUB - 1})',setpts=N/${FPS}/TB`,
  "-r", String(FPS), "-c:v", "libx264", "-preset", "slow", "-crf", "17",
  "-pix_fmt", "yuv420p", "-movflags", "+faststart", OUT,
], { stdio: ["pipe", "inherit", "inherit"] });

const frames = Math.round(FPS * DURATION);
for (let i = 0; i < frames; i++) {
  for (let k = 0; k < SUB; k++) {
    // اللحظات: قبل الفريم بثلثين، بثلث، والفريم نفسه
    const t = i / FPS - ((SUB - 1 - k) / SUB) * (0.5 / FPS);
    await page.evaluate((x) => window.render(x), Math.max(0, t));
    const jpg = await page.screenshot({ type: "jpeg", quality: 95 });
    if (!ff.stdin.write(jpg)) await new Promise((r) => ff.stdin.once("drain", r));
  }
  if (i % FPS === 0) process.stdout.write(`\r${i / FPS}s / ${DURATION}s`);
}
ff.stdin.end();
await new Promise((r) => ff.on("close", r));
await browser.close();
console.log(`\nخلص: ${OUT}`);
