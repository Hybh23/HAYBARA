// صفحة الدعوة (invite.html). تخدم بثلاث طرق:
//   /i/<slug>[/<code>]       ← الدعوة الحقيقية بعد الدفع، المحتوى من /api/i/<slug>. الرمز = معزوم باسمه
//   invite.html?demo=<قالب>   ← «شوف المثال» من المعرض، بمحتوى مثال
//   invite.html?preview=1     ← المعاينة داخل المحرر، المحتوى من localStorage ويتحدث مع الكتابة
// المثال والمعاينة عليهم علامة، باش ما يتبعتوش للمعازيم بدل الرابط الحقيقي.

import { renderInvite, icsFile, eventDate } from "./render.js";
import { getMusic } from "./music-store.js";
import { sampleContent, findTemplate, MUSIC, shortTitle, placeholders, effectOf, toneOf, findEdge, TONES } from "./templates.js";

const q = new URLSearchParams(location.search);
const root = document.getElementById("app");
let guest = "";
let slug = ""; // الدعوة الحقيقية (/i/<slug>)
const PREVIEW_KEY = "kl-preview"; // المحرر يحط فيه المحتوى قبل ما يفتح المعاينة
let opened = false;
let timer = null;
let audio = null;

// المثال: بلا أسماء ([اسم العروسة] مكانهم)، وتاريخ بعد شهر من توا باش العد التنازلي يبان.
// ?tone=&edge=&font=&effect= يبدلوا اللون واللمسة والخط (للمعاينة بلون معين من المعرض)
function demoContent(tpl) {
  const c = sampleContent(tpl);
  const day = (n) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);
  c.events = [{ name: "", date: day(30), time: "20:00", venue: "", address: "", map: "https://maps.google.com" }];
  // القالب اللي مخصص لمناسبة (تخرج، ميلاد) يبان بيها، مش بالزفاف
  const t = findTemplate(tpl);
  if (t?.for && !t.for.includes(c.occasion)) c.occasion = t.for[0];
  if (q.get("occasion")) c.occasion = q.get("occasion");
  for (const k of ["tone", "font", "effect"]) if (q.get(k)) c[k] = q.get(k);
  if (q.get("edge")) c.frameEdge = q.get("edge");
  return placeholders(c, { demo: true });
}

function mark(text) {
  const m = document.getElementById("mark");
  m.textContent = text;
  m.hidden = false;
}

function show(c) {
  clearInterval(timer);
  const { events, target, template, openMs = 2200 } = renderInvite(root, c, { guest });
  drawEffect(effectOf(c, template), c, template);
  prepareMusic(c);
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
      startMusic();
      setTimeout(() => {
        document.body.classList.add("is-open");
        window.scrollTo(0, 0);
      }, openMs);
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
  wishes();
}

// ===== سجل التهاني (القوالب الكاملة) =====
// في الدعوة الحقيقية: /api/i/<slug>/wishes. في المثال والمعاينة ما يتبعتش شي
const escText = (s) => String(s ?? "").replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]);
async function wishes() {
  const form = document.getElementById("wish-form");
  const list = document.getElementById("wishes");
  if (!form) return;
  const msg = form.querySelector(".r-wish-msg");
  const paint = (items) => {
    list.innerHTML = items.length
      ? items.map((w) => `<li><b>${escText(w.name)}</b><p>${escText(w.text)}</p></li>`).join("")
      : `<li class="empty"><p>كونوا أول من يكتب تهنئة</p></li>`;
  };
  if (!slug) {
    paint([]);
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      msg.textContent = "في المعاينة ما تتبعتش. في الدعوة الحقيقية تطلع هني للكل.";
    });
    return;
  }
  const r = await fetch(`/api/i/${slug}/wishes`).catch(() => null);
  paint(r && r.ok ? (await r.json()).wishes || [] : []);
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const f = form.elements;
    const name = f.name.value.trim();
    const text = f.text.value.trim();
    if (!name || !text) return (msg.textContent = "اكتبوا الاسم والتهنئة.");
    form.querySelector("button").disabled = true;
    const res = await fetch(`/api/i/${slug}/wishes`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name, text, company: f.company.value }),
    }).catch(() => null);
    form.querySelector("button").disabled = false;
    if (!res || !res.ok) {
      const d = res ? await res.json().catch(() => ({})) : {};
      msg.textContent = d.error === "too_many" ? "بعتّوا واجد، جربوا بعد شوية." : "ما وصلتش، جربوا مرة ثانية.";
      return;
    }
    paint((await res.json()).wishes || []);
    form.reset();
    msg.textContent = "وصلت تهنئتكم، شكراً";
  });
}

// ===== الموسيقى: تبدا مع ضغطة الفتح (المتصفح يمنعها قبل) =====
// المصدر نجهزوه من قبل، لأن الآيفون يشغل الصوت بس لو play() جت مباشرة من الضغطة.
//   أغنية مرفوعة في دعوة حقيقية ← /api/m/<slug>
//   في المعاينة ← من الجهاز (IndexedDB، _mkey) ولا من الطلب (_murl)
//   ولا وحدة من قائمتنا (MUSIC)
const btn = document.getElementById("music");
let musicId = "";
let startAt = 0;
async function prepareMusic(c) {
  const id = [c.music, c._mkey, c._murl, c._mver, c.musicStart].join("|");
  if (id === musicId) return;
  musicId = id;
  startAt = Number(c.musicStart) || 0;
  let src = "";
  if (c.music === "upload") {
    if (slug) src = `/api/m/${slug}`;
    else {
      const saved = c._mkey ? await getMusic(c._mkey) : null;
      src = saved?.blob ? URL.createObjectURL(saved.blob) : c._murl || "";
    }
  } else {
    src = MUSIC.find((m) => m.id === c.music)?.file || "";
  }
  if (id !== musicId) return; // تبدلت وإحنا نستنوا
  if (audio) {
    audio.pause();
    if (audio.src.startsWith("blob:")) URL.revokeObjectURL(audio.src);
  }
  audio = null;
  btn.hidden = true;
  if (!src) return;
  audio = new Audio();
  audio.loop = false; // نعاودوها بروحنا من ثانية البداية (loop يرجعها للصفر)
  audio.preload = "auto";
  audio.src = src;
  // تبدا من الثانية اللي اختارها الزبون (ولما تعاود من الأول بعد اللفة، تبدا من نفس المكان)
  audio.addEventListener("loadedmetadata", () => { if (audio.currentTime < startAt) audio.currentTime = startAt; }, { once: true });
  audio.addEventListener("ended", () => { audio.currentTime = startAt; audio.play().catch(() => {}); });
  if (opened) startMusic();
}
function startMusic() {
  if (!audio) return;
  audio.play().then(() => { btn.hidden = false; btn.setAttribute("aria-pressed", "true"); }).catch(() => { btn.hidden = false; });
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

// ===== الحركة في الخلفية: بتلات، لمعة ذهب، نجوم، قصاصات، ولا بلا =====
// تبدا بعد ما تنفتح الدعوة (invite.css يوقفها قبل). الألوان من لون القالب واللمسة.
const fx = document.querySelector(".fx");
let fxKey = "";
function drawEffect(kind, c, t) {
  const tone = toneOf(t, c.tone) || TONES.rose;
  const edge = findEdge(c.frameEdge);
  const key = [kind, tone.base, edge.id].join();
  if (key === fxKey) return; // نفسها: ما نعاودوش نرسموا (المعاينة تتحدث مع كل حرف)
  fxKey = key;
  fx.className = `fx fx-${kind}`;
  fx.innerHTML = "";
  if (kind === "none") return;
  const palette = {
    petals: ["#F1C9CF", "#F7DDE0", "#FFFFFF", "#E5D4F0"],
    gold: [edge.light, edge.color, "#FFF7E2"],
    stars: ["#FFFFFF", edge.light],
    confetti: [tone.base, tone.deep, edge.color, edge.light, "#FFFFFF"],
  }[kind];
  const n = { petals: 12, gold: 18, stars: 26, confetti: 22 }[kind];
  for (let i = 0; i < n; i++) {
    const p = document.createElement("i");
    const size = { petals: 8 + (i % 4) * 2, gold: 3 + (i % 3) * 2, stars: 2 + (i % 2), confetti: 7 }[kind];
    p.style.cssText = `left:${(i * 8.3 + 3) % 100}%;top:${kind === "stars" ? (i * 37) % 100 : 0}%;--s:${size}px;--c:${palette[i % palette.length]};--t:${11 + (i % 5) * 2}s;--d:${(i * 1.7) % 12}s;--sway:${(i % 2 ? 1 : -1) * (30 + i * 4)}px`;
    fx.append(p);
  }
}

// ===== منين نجيبوا المحتوى =====
async function start() {
  const [, s, code] = location.pathname.match(/^\/i\/([a-z0-9-]+)(?:\/([a-z0-9]{6}))?/) || [];
  slug = s || "";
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
    const first = c && findTemplate(c.template) ? placeholders(c) : demoContent(q.get("tpl") || "sitara");
    pickGuest(first);
    show(first);
    // المحرر يبعت المحتوى الجديد مع كل كتابة
    window.addEventListener("message", (ev) => {
      if (ev.origin !== location.origin || ev.data?.type !== "kl-content") return;
      opened = ev.data.opened ?? opened;
      pickGuest(ev.data.content);
      show(placeholders(ev.data.content));
    });
    return;
  }

  const tpl = findTemplate(q.get("demo")) ? q.get("demo") : "sitara";
  mark("مثال: نحطوا أسماءكم مكان [ ... ]");
  guest = "[اسم المعزوم]";
  show(demoContent(tpl));
}
start();
