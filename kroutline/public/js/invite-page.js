// صفحة الدعوة (invite.html). تخدم بثلاث طرق:
//   /i/<slug>[/<code>]       ← الدعوة الحقيقية بعد الدفع، المحتوى من /api/i/<slug>. الرمز = معزوم باسمه
//   invite.html?demo=<قالب>   ← «شوف المثال» من المعرض، بمحتوى مثال
//   invite.html?preview=1     ← المعاينة داخل المحرر، المحتوى من localStorage ويتحدث مع الكتابة
// المثال والمعاينة عليهم علامة، باش ما يتبعتوش للمعازيم بدل الرابط الحقيقي.

import { renderInvite, icsFile, eventDate } from "./render.js";
import { sampleContent, findTemplate, MUSIC, shortTitle } from "./templates.js";

const q = new URLSearchParams(location.search);
const root = document.getElementById("app");
let guest = "";
const PREVIEW_KEY = "kl-preview"; // المحرر يحط فيه المحتوى قبل ما يفتح المعاينة
let opened = false;
let timer = null;
let audio = null;

// المثال: تواريخ بعد شهر من توا باش العد التنازلي يبان
function demoContent(tpl) {
  const c = sampleContent(tpl);
  const day = (n) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);
  c.events = [{ name: "", date: day(30), time: "20:00", venue: "قاعة الغزالة", address: "طرابلس", map: "https://maps.google.com" }];
  return c;
}

function mark(text) {
  const m = document.getElementById("mark");
  m.textContent = text;
  m.hidden = false;
}

function show(c) {
  clearInterval(timer);
  const { events, target } = renderInvite(root, c, { guest });
  const gate = root.querySelector(".gate");
  // باقي الدعوة ما يبانش لين تكمل حركة الفتح: هكي السحبة على الموبايل ما تنزلش بيه لتحت
  if (opened) {
    gate.classList.add("opened");
    document.body.classList.add("is-open");
  }

  // فتح الدعوة
  root.querySelectorAll(".hit, .hit-btn").forEach((b) =>
    b.addEventListener("click", () => {
      if (opened) return;
      opened = true;
      gate.classList.add("opened");
      startMusic(c);
      setTimeout(() => {
        document.body.classList.add("is-open");
        window.scrollTo(0, 0);
      }, 2200);
    })
  );

  // العد التنازلي
  if (target) {
    const cells = {};
    root.querySelectorAll(".count b").forEach((b) => (cells[b.dataset.u] = b));
    const end = eventDate(target);
    const tick = () => {
      const left = end - Date.now();
      if (left <= 0) {
        root.querySelector(".count").hidden = true;
        root.querySelector(".arrived").hidden = false;
        return clearInterval(timer);
      }
      const s = Math.floor(left / 1000);
      cells.d.textContent = Math.floor(s / 86400);
      cells.h.textContent = Math.floor((s % 86400) / 3600);
      cells.m.textContent = Math.floor((s % 3600) / 60);
      cells.s.textContent = s % 60;
    };
    timer = setInterval(tick, 1000);
    tick();
  }

  // زيد للتقويم
  root.querySelectorAll("[data-ics]").forEach((b) =>
    b.addEventListener("click", () => {
      const e = events[Number(b.dataset.ics)];
      const a = document.createElement("a");
      a.href = URL.createObjectURL(icsFile(c, e));
      a.download = "farah.ics";
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    })
  );

  // الأقسام تظهر وحدة وحدة مع النزول
  const io = new IntersectionObserver(
    (list) => list.forEach((en) => en.isIntersecting && (en.target.classList.add("in"), io.unobserve(en.target))),
    { threshold: 0.12 }
  );
  root.querySelectorAll(".reveal").forEach((s) => io.observe(s));
}

// ===== الموسيقى: تبدا مع ضغطة الفتح (المتصفح يمنعها قبل) =====
const btn = document.getElementById("music");
function startMusic(c) {
  const track = MUSIC.find((m) => m.id === c.music);
  if (!track) return;
  audio = audio || new Audio(track.file);
  audio.loop = true;
  audio.play().then(() => { btn.hidden = false; btn.setAttribute("aria-pressed", "true"); }).catch(() => {});
}
btn.addEventListener("click", () => {
  if (!audio) return;
  if (audio.paused) audio.play().then(() => btn.setAttribute("aria-pressed", "true")).catch(() => {});
  else { audio.pause(); btn.setAttribute("aria-pressed", "false"); }
});
document.addEventListener("visibilitychange", () => {
  if (!audio || btn.getAttribute("aria-pressed") !== "true") return;
  if (document.hidden) audio.pause();
  else audio.play().catch(() => {});
});

// ===== الورد اللي يطيح =====
const fall = document.querySelector(".petals");
const colors = ["#F1C9CF", "#F7DDE0", "#FFFFFF", "#E5D4F0"];
for (let i = 0; i < 12; i++) {
  const p = document.createElement("i");
  p.className = "petal";
  p.style.cssText = `left:${(i * 8.3 + 3) % 100}%;--s:${8 + (i % 4) * 2}px;--c:${colors[i % 4]};--t:${11 + (i % 5) * 2}s;--d:${(i * 1.7) % 12}s;--sway:${(i % 2 ? 1 : -1) * (30 + i * 4)}px`;
  fall.append(p);
}

// ===== منين نجيبوا المحتوى =====
async function start() {
  const [, slug, code] = location.pathname.match(/^\/i\/([a-z0-9-]+)(?:\/([a-z0-9]{6}))?/) || [];
  if (slug) {
    const r = await fetch(`/api/i/${slug}${code ? `/${code}` : ""}`).catch(() => null);
    if (!r || !r.ok) {
      root.innerHTML = `<div class="missing"><h1>الدعوة مش موجودة</h1><p>يمكن الرابط ناقص حرف، ولا الدعوة لسا ما تفعّلتش.</p></div>`;
      return;
    }
    const data = await r.json();
    const c = data.content;
    guest = data.guest || "";
    document.title = guest ? `دعوة إلى ${guest} | ${shortTitle(c)}` : shortTitle(c);
    return show(c);
  }

  if (q.has("preview")) {
    mark("معاينة: الرابط الحقيقي بعد الدفع");
    // على الموبايل المعاينة صفحة كاملة، فنحطوا زر يرجع للمحرر
    const back = q.get("back");
    if (back && back.startsWith("/edit")) {
      const a = document.createElement("a");
      a.className = "back-edit";
      a.href = back;
      a.textContent = "رجوع للتعديل";
      document.body.append(a);
    }
    let c = null;
    try { c = JSON.parse(localStorage.getItem(PREVIEW_KEY)); } catch { /* المسودة خربانة: نبداو بالمثال */ }
    // في المعاينة نوريوا أول اسم من القائمة، باش يشوف كيف تطلع «إلى: فلان»
    const pickGuest = (x) => (guest = x?.guestsOn && x.guests?.[0] ? x.guests[0] : "");
    const first = c && findTemplate(c.template) ? c : demoContent(q.get("tpl") || "bab");
    pickGuest(first);
    show(first);
    // المحرر يبعت المحتوى الجديد مع كل كتابة
    window.addEventListener("message", (ev) => {
      if (ev.origin !== location.origin || ev.data?.type !== "kl-content") return;
      opened = ev.data.opened ?? opened;
      pickGuest(ev.data.content);
      show(ev.data.content);
    });
    return;
  }

  const tpl = findTemplate(q.get("demo")) ? q.get("demo") : "bab";
  mark("مثال: البيانات مش حقيقية");
  guest = "عائلة الورفلي";
  show(demoContent(tpl));
}
start();
