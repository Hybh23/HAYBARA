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
  // روابط القوالب القصيرة (/majlis و/zarf): مثال كامل بأسماء، بلا [ ... ]
  if (tpl === "majlis" || tpl === "zarf") {
    c.occasion = "henna";
    c.name = "شيماء";
    c.host = "مازوز";
    c.title = "أفراح عائلة مازوز";
    c.events[0].venue = "المنزل";
    c.events[0].address = "الدريبي";
    c.closing = "بحضوركم تكتمل الفرحة";
  }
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
  const { events, target, template } = renderInvite(root, c, { guest });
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
      }, 2200);
    })
  );


  // مجلس النجمة: المراحل تنكتب كلمة كلمة داخل القوس وتتبدل، والضغطة تقدّمها
  const stages = root.querySelectorAll(".majlis-stage");
  if (stages.length) {
    const dots = root.querySelectorAll(".majlis-dots i");
    stages.forEach((st) => {
      let idx = 0;
      const walk = (node) => [...node.childNodes].forEach((n) => {
        if (n.nodeType === 3 && n.textContent.trim()) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((part) => {
            if (!part.trim()) return frag.append(document.createTextNode(part));
            const s = document.createElement("span");
            s.className = "w"; s.style.setProperty("--d", Math.min(idx++, 14) * 0.09 + "s");
            s.textContent = part; frag.append(s);
          });
          node.replaceChild(frag, n);
        } else if (n.nodeType === 1 && n.tagName !== "BR") walk(n);
      });
      walk(st);
    });
    let cur = -1, stageTimer = null;
    const cycle = () => {
      cur = (cur + 1) % stages.length;
      stages.forEach((s, i) => {
        s.classList.toggle("on", i === cur);
        if (i === cur) { s.classList.remove("writing"); void s.offsetWidth; s.classList.add("writing"); }
      });
      dots.forEach((d, i) => { d.classList.remove("on"); if (i === cur) { void d.offsetWidth; d.classList.add("on"); } });
    };
    const startStages = () => { if (stageTimer) return; cycle(); stageTimer = setInterval(cycle, 6000); };
    if (opened) startStages();
    root.querySelectorAll(".hit").forEach((b) => b.addEventListener("click", startStages));
    let stageOpenedAt = 0;
    root.querySelectorAll(".hit").forEach((b) => b.addEventListener("click", () => { stageOpenedAt = Date.now(); }));
    gate.addEventListener("click", () => { if (opened && stageTimer && Date.now() - stageOpenedAt > 1200) { cycle(); clearInterval(stageTimer); stageTimer = setInterval(cycle, 6000); } });
  }

  // العد التنازلي
  if (target) {
    const cells = {};
    root.querySelectorAll(".count b").forEach((b) => (cells[b.dataset.u] = b));
    const end = eventDate(target);
    const parts = (left) => {
      const s = Math.floor(left / 1000);
      return { d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60 };
    };
    const show = (v) => Object.keys(cells).forEach((u) => (cells[u].textContent = v[u]));
    // الأرقام تعدّ من الصفر لين وقتها الحقيقي أول ما العداد يبان، وبعدها يمشي ثانية بثانية.
    // قبل ما يبان يقعد صفر، باش المعزوم يشوف العدّة. لو الجهاز طافي الحركة، يطلع الرقم طول.
    let counted = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const tick = () => {
      const left = end - Date.now();
      if (left <= 0) {
        root.querySelector(".count").hidden = true;
        root.querySelector(".arrived").hidden = false;
        return clearInterval(timer);
      }
      if (counted) show(parts(left));
    };
    const countUp = () => {
      const goal = parts(end - Date.now());
      const t0 = performance.now();
      const step = (now) => {
        const p = Math.min(1, (now - t0) / 1400);
        const ease = 1 - (1 - p) ** 3; // تبدا بسرعة وتهدا في الآخر
        show(Object.fromEntries(Object.entries(goal).map(([u, n]) => [u, Math.round(n * ease)])));
        if (p < 1) requestAnimationFrame(step);
        else (counted = true), tick();
      };
      requestAnimationFrame(step);
    };
    const box = root.querySelector(".count");
    if (!counted && box) {
      const seen = new IntersectionObserver((list) => {
        if (list.some((en) => en.isIntersecting)) seen.disconnect(), countUp();
      }, { threshold: 0.5 });
      seen.observe(box);
    }
    timer = setInterval(tick, 1000);
    tick();
  }

  // احفظي الموعد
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
    "wine-petals": ["#711f2d", "#8a2a3a", "#f3e2c0"],
    "pink-petals": ["#e8a7b8", "#f3c6d3", "#fff5f7"],
    gold: [edge.light, edge.color, "#FFF7E2"],
    stars: ["#FFFFFF", edge.light],
    confetti: [tone.base, tone.deep, edge.color, edge.light, "#FFFFFF"],
  }[kind];
  const n = { petals: 12, "wine-petals": 14, "pink-petals": 14, gold: 18, stars: 26, confetti: 22 }[kind];
  for (let i = 0; i < n; i++) {
    const p = document.createElement("i");
    const size = { petals: 8 + (i % 4) * 2, "wine-petals": 20 + (i % 4) * 9, "pink-petals": 18 + (i % 4) * 8, gold: 3 + (i % 3) * 2, stars: 2 + (i % 2), confetti: 7 }[kind];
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
    if (c.template === "swans") { location.replace(`/swans.html?i=${slug}${code ? `&code=${code}` : ""}`); return; }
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
    if (c?.template === "swans") { location.replace(`/swans.html?preview=1${back ? `&back=${encodeURIComponent(back)}` : ""}`); return; }
    // في المعاينة نوريوا أول اسم من القائمة، باش يشوف كيف تطلع «إلى: فلان»
    const pickGuest = (x) => (guest = x?.guestsOn && x.guests?.[0] ? x.guests[0] : "");
    const first = c && findTemplate(c.template) ? placeholders(c) : demoContent(q.get("tpl") || "majlis");
    pickGuest(first);
    show(first);
    // المحرر يبعت المحتوى الجديد مع كل كتابة
    window.addEventListener("message", (ev) => {
      if (ev.origin !== location.origin || ev.data?.type !== "kl-content") return;
      if (ev.data.content?.template === "swans") { location.replace("/swans.html?preview=1"); return; }
      opened = ev.data.opened ?? opened;
      pickGuest(ev.data.content);
      show(placeholders(ev.data.content));
    });
    return;
  }

  // الرابط القصير (/zarf ولا /majlis) الـWorker يجيب الصفحة داخليًا، فالعنوان يقعد بلا ?demo=
  const fromPath = location.pathname.replace(/^\//, "");
  const wanted = q.get("demo") || (["majlis", "zarf", "swans"].includes(fromPath) ? fromPath : null);
  if (wanted === "swans") { location.replace("/swans"); return; }
  const tpl = findTemplate(wanted) ? wanted : "majlis";
  if (tpl === "majlis" || tpl === "zarf") {
    guest = "";
  } else {
    mark("مثال: نحطوا أسماءكم مكان [ ... ]");
    guest = "[اسم المعزوم]";
  }
  show(demoContent(tpl));
}
start();
