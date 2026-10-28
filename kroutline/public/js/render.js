// يرسم الدعوة من المحتوى (JSON). نفس الملف يرسم المثال، والمعاينة في المحرر، والدعوة الحقيقية.
// يستعمله: js/invite-page.js. المحتوى يجي من المحرر (localStorage) ولا من الـWorker (/api/i/<slug>).
// الصياغة («تتشرف عائلة ... بدعوتكم لحضور حنة ابنتهم») تتركب في templates.js.

import { findTemplate, findOccasion, composeInvite, findShape, findColor, findEdge, imagesFor, toneOf, findFont, isPlaceholder } from "./templates.js";

const TZ = "Africa/Tripoli";
const has = (v) => typeof v === "string" && v.trim() !== "";
// كل نص جاي من الزبون يتنظف قبل ما يدخل الصفحة
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

// التاريخ بتوقيت ليبيا (+02:00 طول السنة)
export const eventDate = (e) => new Date(`${e.date}T${has(e.time) ? e.time : "00:00"}:00+02:00`);
const fmt = (opts) => (d) => new Intl.DateTimeFormat("ar-LY-u-nu-latn", { ...opts, timeZone: TZ }).format(d);
const fmtDate = fmt({ weekday: "long", day: "numeric", month: "long", year: "numeric" });
const fmtDay = fmt({ weekday: "long" });
const fmtShort = fmt({ day: "numeric", month: "long", year: "numeric" });
const fmtTime = fmt({ hour: "numeric", minute: "2-digit" });

const VERSE =
  "﴿وَمِنْ آيَاتِهِ أَنْ خَلَقَ لَكُم مِّنْ أَنفُسِكُمْ أَزْوَاجًا لِّتَسْكُنُوا إِلَيْهَا وَجَعَلَ بَيْنَكُم مَّوَدَّةً وَرَحْمَةً ۚ إِنَّ فِي ذَٰلِكَ لَآيَاتٍ لِّقَوْمٍ يَتَفَكَّرُونَ﴾";
const ORN = '<svg class="orn" viewBox="0 0 160 20" aria-hidden="true"><use href="#orn"/></svg>';
const ICON = {
  cal: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18M8 14h2M14 14h2M8 17h2M14 17h2"/></svg>',
  pin: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
  clock: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
};
// الإطار اللي فيه العنوان («أفراح عائلة ...»): الشكل واللون يختارهم الزبون من المحرر
function frame(c) {
  const shape = findShape(c.frameShape);
  const color = findColor(c.frameColor);
  const edge = findEdge(c.frameEdge).color;
  if (!shape.path) return `<div class="cartouche lines" style="--edge:${edge}"><span>${esc(c.title)}</span></div>`;
  return `<div class="cartouche" style="--ink:${color.ink};--edge:${edge}">
    <svg class="cart-bg" viewBox="0 0 300 100" preserveAspectRatio="none" aria-hidden="true"><path d="${shape.path}" fill="${color.fill}"/></svg>
    <span>${esc(c.title)}</span></div>`;
}

// ===== القوالب المرسومة بالكود (css/openings.css) =====
// كل وحدة ترجع الرسمة بس. الضغطة تحط .opened على الـgate، وopenings.css يدير الحركة.
// أول حرف من الاسم على الختم. لو الاسم لسا فاضي ([اسم العروسة]) نحطوا وردة صغيرة بداله
const initial = (c) => (isPlaceholder(c.name) || !has(c.name) ? "✾" : esc([...c.name.trim()][0]));
const toLine = (guest) => (has(guest) ? `<p class="to">إلى: <b>${esc(guest)}</b></p>` : "");
// نجوم ثابتة المكان (نفس الأماكن كل مرة باش الشكل ما يتبدلش بين المعاينة والحقيقية)
function starField(n) {
  let x = 7, out = "";
  for (let i = 0; i < n; i++) {
    x = (x * 9301 + 49297) % 233280;
    const l = (x / 233280) * 100;
    x = (x * 9301 + 49297) % 233280;
    const tp = (x / 233280) * 100;
    out += `<i style="left:${l.toFixed(1)}%;top:${tp.toFixed(1)}%;--d:${(i % 7) * 0.6}s;--s:${1 + (i % 3)}px"></i>`;
  }
  return out;
}
// قصاصات الهدية: كل وحدة بزاوية ومسافة ولون
function confettiBurst(n) {
  let out = "";
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const r = 120 + ((i * 37) % 110);
    out += `<i style="--x:${Math.round(Math.cos(a) * r)}px;--y:${Math.round(Math.sin(a) * r - 60)}px;--r:${(i * 53) % 360}deg;--c:var(--cf${i % 4});--d:${(i % 5) * 0.03}s"></i>`;
  }
  return out;
}
const CSS_GATES = {
  // الظرف: الختم يتكسر، الغطا يتفتح، البطاقة تطلع، والظرف ينزل
  envelope3d: ({ c, guest, pre, big, when }) => `
    <div class="env-scene">
      <div class="env">
        <div class="env-back"></div>
        <div class="env-card"><div class="card-in"><p class="pre">${pre}</p>${big}${when}</div></div>
        <div class="env-front">${has(guest) ? `<p class="env-to">إلى: <b>${esc(guest)}</b></p>` : ""}</div>
        <div class="env-flap"><i class="flap-out"></i><i class="flap-in"></i></div>
        <div class="seal"><span>${initial(c)}</span></div>
      </div>
    </div>`,
  // القوس: بابين يتفتحوا لداخل، ومن وراهم نور والأسماء
  doors: ({ guest, pre, big, when }) => `
    ${toLine(guest)}
    <div class="arch-scene">
      <div class="arch">
        <div class="arch-in">
          <div class="arch-light"></div>
          <div class="arch-names"><p class="pre">${pre}</p>${big}${when}</div>
          <div class="door l"><i class="panel"></i><i class="panel low"></i><i class="ring"></i></div>
          <div class="door r"><i class="panel"></i><i class="panel low"></i><i class="ring"></i></div>
        </div>
        <svg class="arch-line" viewBox="0 0 100 170" preserveAspectRatio="none" aria-hidden="true"><path d="${ARCH}"/></svg>
      </div>
    </div>`,
  // الليلة: سما ونجوم ونجوم معلقة، والهلال يطلع لفوق وتبان الأسماء
  night: ({ guest, pre, big, when }) => `
    <div class="sky">${starField(70)}</div>
    <div class="hang" aria-hidden="true">${[18, 34, 66, 82].map((l, i) => `<span style="left:${l}%;--h:${[90, 150, 120, 70][i]}px;--d:${i * 0.4}s">${STAR8}</span>`).join("")}</div>
    ${toLine(guest)}
    <div class="moon"></div>
    <div class="night-names"><p class="pre">${pre}</p>${big}${when}</div>`,
  // الستارة: مخمل ينفتح على مسرح فيه ضو
  curtain: ({ guest, pre, big, when }) => `
    <div class="theatre">
      <div class="spot"></div>
      <div class="stage-names"><p class="pre">${pre}</p>${big}${when}</div>
      <div class="drape l"></div><div class="drape r"></div>
      <div class="valance"></div>
    </div>
    ${toLine(guest)}`,
  // البطاقة: الوجه فيه حرف واسم المعزوم، والضهر فيه الأسماء
  flip: ({ c, guest, pre, big, when }) => `
    <div class="flip-scene">
      <div class="flip-card">
        <div class="face front">
          <div class="mono"><span>${initial(c)}</span></div>
          <p class="front-pre">${pre}</p>
          ${has(guest) ? `<p class="front-to">إلى: <b>${esc(guest)}</b></p>` : ""}
        </div>
        <div class="face back"><p class="pre">${pre}</p>${big}${when}</div>
      </div>
    </div>`,
  // اللفافة: مقفولة بختم وشريطة، وتنفرد لتحت
  scroll: ({ c, guest, pre, big, when }) => `
    ${toLine(guest)}
    <div class="scroll">
      <div class="rod"></div>
      <div class="sheet-roll"><div class="roll-in"><p class="pre">${pre}</p>${ORN}${big}${when}</div></div>
      <div class="rod"></div>
      <div class="band"></div>
      <div class="seal"><span>${initial(c)}</span></div>
    </div>`,
  // الهدية: الغطا يطير، القصاصات تنفجر، والكرت يطلع من العلبة
  gift: ({ guest, pre, big, when }) => `
    ${toLine(guest)}
    <div class="gift">
      <div class="gift-card"><p class="pre">${pre}</p>${big}${when}</div>
      <div class="box"><i class="rib"></i></div>
      <div class="lid"><i class="rib"></i><i class="bow l"></i><i class="bow r"></i><i class="knot"></i></div>
      <div class="burst">${confettiBurst(36)}</div>
    </div>`,
};
// شكل القوس الأندلسي (حدوة بتاج مدبب) على 100×170
const ARCH = "M6 170 V72 C0 54 2 32 18 17 C30 7 42 2 50 0 C58 2 70 7 82 17 C98 32 100 54 94 72 V170 Z";
// نجمة ثمانية للزخرفة المعلقة
const STAR8 = '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 2 L24.6 11 L34.1 5.9 L29 15.4 L38 20 L29 24.6 L34.1 34.1 L24.6 29 L20 38 L15.4 29 L5.9 34.1 L11 24.6 L2 20 L11 15.4 L5.9 5.9 L15.4 11 Z"/></svg>';

// ===== الفتحة: الشاشة الأولى قبل ما يضغط =====
function opening(t, c, guest, heroDate) {
  const img = imagesFor(t, c.tone);
  const occ = findOccasion(c.occasion);
  const to = has(guest) ? `<p class="to">إلى: <b>${esc(guest)}</b></p>` : "";
  const pre = esc(c.title || occ.phrase || "دعوة خاصة");
  const big = has(c.name) ? `<p class="pair"><span class="nm">${esc(c.name)}</span></p>` : "";
  const when = heroDate ? `<p class="when">${esc(heroDate)}</p>` : "";
  const down = `<a class="down" href="#sec-start">مرّروا للأسفل<span aria-hidden="true">↓</span></a>`;

  // الفتحات بالصور: door وenvelope بصورتين (مقفول ومفتوح)، bloom وردة تكبر وتختفي على الجنينة
  if (["door", "envelope", "bloom", "gatefold"].includes(t.opening)) {
    const two = Boolean(img.open);
    return `
    <header class="gate photo-gate ${t.opening}-gate${two ? " two" : ""}" style="--blur:url('${img.closed}')">
      <div class="stage">
        <img class="shot shut" src="${img.closed}" width="768" height="1376" fetchpriority="high" alt="${esc(t.alt || "")}">
        ${two ? `<img class="shot open" src="${img.open}" width="768" height="1376" alt="" aria-hidden="true">` : ""}
        <div class="flash" aria-hidden="true"></div>
        <div class="veil" aria-hidden="true"></div>
        ${to}
        <button class="hit" type="button" aria-label="${esc(t.hint)}"></button>
        <p class="tap" aria-hidden="true">${esc(t.hint)}</p>
        <div class="names"><p class="pre">${pre}</p>${big}${when}${down}</div>
      </div>
    </header>`;
  }
  if (CSS_GATES[t.opening]) {
    const after = `<div class="after">${down}</div>`;
    const art = CSS_GATES[t.opening]({ c, guest, pre, big, when, hint: esc(t.hint || "") });
    return `
    <header class="gate css-gate ${t.opening}-gate">
      <div class="stage">
        ${art}
        <button class="hit" type="button" aria-label="${esc(t.hint || "افتح الدعوة")}"></button>
        <p class="tap" aria-hidden="true">${esc(t.hint || "")}</p>
        ${after}
      </div>
    </header>`;
  }
  const cls = t.opening === "paper" ? "paper-gate" : "plain-gate";
  const inner = t.opening === "paper" ? `class="sheet" style="background-image:url('${img.paper}')"` : 'class="curtain"';
  return `
    <header class="gate ${cls}">
      <div class="stage">
        <div ${inner}>
          ${to}
          <p class="pre">${pre}</p>
          ${t.opening === "plain" ? ORN : ""}
          ${big}${when}
          <button class="open-btn hit-btn" type="button">افتح الدعوة</button>
          ${down}
        </div>
      </div>
    </header>`;
}

// سطر الأيقونات: التاريخ، المكان، الوقت (زي الدعوات المطبوعة)
function facts(e, i) {
  if (!e) return "";
  const ok = has(e.date);
  const d = ok ? eventDate(e) : null;
  const cells = [];
  if (ok) cells.push(`<div class="fact">${ICON.cal}<b>${esc(fmtShort(d))}</b><span>${esc(fmtDay(d))}</span></div>`);
  if (has(e.venue)) cells.push(`<div class="fact">${ICON.pin}<b>${esc(e.venue)}</b>${has(e.address) ? `<span>${esc(e.address)}</span>` : ""}</div>`);
  if (ok && has(e.time)) cells.push(`<div class="fact">${ICON.clock}<b>${esc(fmtTime(d))}</b></div>`);
  const btns = [];
  if (has(e.map) && /^https?:\/\//.test(e.map)) btns.push(`<a class="btn" href="${esc(e.map)}" target="_blank" rel="noopener">${ICON.pin}الموقع على الخريطة</a>`);
  if (ok) btns.push(`<button class="btn ghost" type="button" data-ics="${i}">${ICON.cal}زيد للتقويم</button>`);
  if (!cells.length) return "";
  return `<div class="facts">${cells.join("")}</div>${btns.length ? `<div class="btns">${btns.join("")}</div>` : ""}`;
}

// ===== الألوان والخط =====
// اللون المختار يولي متغيرات CSS على body، وكل قالب ياخذ منهم اللي يبيه (css/openings.css).
const lum = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  return (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
};
const STAR_TILE = (stroke) =>
  `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='56' height='56' viewBox='0 0 56 56'><g fill='none' stroke='${stroke}' stroke-width='1'><rect x='17' y='17' width='22' height='22'/><rect x='17' y='17' width='22' height='22' transform='rotate(45 28 28)'/><circle cx='28' cy='28' r='4'/><path d='M0 28H7M49 28H56M28 0V7M28 49V56'/><circle cx='0' cy='0' r='6'/><circle cx='56' cy='0' r='6'/><circle cx='0' cy='56' r='6'/><circle cx='56' cy='56' r='6'/></g></svg>`)}")`;
const VARS = ["--foil-hi", "--t-base", "--t-deep", "--t-soft", "--t-ink", "--t-on", "--name", "--wax", "--m", "--m-light", "--m-dark", "--pattern", "--ivory", "--brown", "--gold", "--gold-soft", "--ruqaa"];
function theme(t, c) {
  const st = document.body.style;
  VARS.forEach((v) => st.removeProperty(v));
  document.body.classList.toggle("dark-invite", Boolean(t.dark));
  const edge = findEdge(c.frameEdge);
  const tone = toneOf(t, c.tone);
  if (tone) {
    const light = lum(tone.base) > 0.62;
    const set = {
      "--t-base": tone.base, "--t-deep": tone.deep, "--t-soft": tone.soft, "--t-ink": tone.ink, "--t-on": tone.on,
      // الاسم الكبير: لون القالب على الورق الفاتح، والذهب على الغامق
      "--name": light ? tone.ink : edge.light,
      // الختم (شمع): غامق على الألوان الفاتحة
      "--wax": light ? tone.deep : tone.base,
      "--m": edge.color, "--m-light": edge.light, "--m-dark": edge.dark,
      "--foil-hi": light ? edge.color : edge.light,
      "--pattern": STAR_TILE(edge.color),
      "--ivory": t.dark ? tone.deep : tone.soft,
      "--brown": t.dark ? edge.light : tone.ink,
      "--gold": t.dark ? edge.light : edge.color,
      "--gold-soft": t.dark ? "rgba(255, 255, 255, .14)" : edge.light,
    };
    for (const [k, v] of Object.entries(set)) st.setProperty(k, v);
  }
  // خط الأسماء: نحملوه بس لو مش من اللي محملين ديما (Amiri وAref Ruqaa)
  const font = findFont(c.font, t);
  st.setProperty("--ruqaa", `"${font.family}", "Aref Ruqaa", "Amiri", serif`);
  if (!["Amiri", "Aref Ruqaa"].includes(font.family) && !document.querySelector(`link[data-font="${font.id}"]`)) {
    const l = document.createElement("link");
    l.rel = "stylesheet";
    l.dataset.font = font.id;
    l.href = `https://fonts.googleapis.com/css2?family=${font.gf}&display=swap`;
    document.head.append(l);
  }
}

// ===== الدعوة كاملة =====
export function renderInvite(root, c, { guest = "" } = {}) {
  const t = findTemplate(c.template) || findTemplate("hadi");
  const occ = findOccasion(c.occasion);
  const img = imagesFor(t, c.tone);
  document.body.dataset.tpl = t.id;
  theme(t, c);

  const events = (c.events || []).filter((e) => has(e.name) || has(e.date) || has(e.venue));
  // countdown رقم الليلة في قائمة المحرر، ولو ما عندهاش تاريخ ناخذوا أول ليلة فيها تاريخ
  const picked = (c.events || [])[c.countdown];
  const target = picked && has(picked.date) ? picked : events.find((e) => has(e.date));
  const heroDate = target ? fmtDate(eventDate(target)) : "";
  const notes = (c.notes || []).filter(has);
  const line = composeInvite(c);
  const many = events.length > 1;
  const marriage = Boolean(occ.marriage);

  root.innerHTML = `
    ${opening(t, c, guest, heroDate)}
    <main class="content">
      <span id="sec-start"></span>
      ${marriage && c.verse ? `
      <section class="sec verse reveal${img.verse ? " framed" : ""}" ${img.verse ? `style="background-image:url('${img.verse}')"` : ""}>
        <p class="basmala">بسم الله الرحمن الرحيم</p>
        ${ORN}
        <p class="ayah">${VERSE}</p>
        <p class="ref">سورة الروم، الآية 21</p>
      </section>` : ""}

      <section class="sec poster ${img.paper ? "paper" : "card"}${t.tones ? " framed-card" : ""} reveal" ${img.paper ? `style="background-image:url('${img.paper}')"` : ""}>
        ${has(c.title) ? frame(c) : ""}
        ${has(c.intro) ? `<p class="intro">${esc(c.intro)}</p>` : ""}
        ${has(line.lead) ? `<p class="invite-line">${esc(line.lead)}</p>` : ""}
        ${has(line.name) ? `<p class="big-name">${esc(line.name)}</p>` : ""}
        ${has(line.tail) ? `<p class="tail">${esc(line.tail)}</p>` : ""}
        ${many ? "" : facts(events[0], 0)}
      </section>

      ${target ? `
      <section class="sec reveal">
        <h2>${occ.family ? "باقي على فرحتنا" : "باقي على الموعد"}</h2>
        <div class="count" role="timer">
          <div><b data-u="d">0</b><span>يوم</span></div>
          <div><b data-u="h">0</b><span>ساعة</span></div>
          <div><b data-u="m">0</b><span>دقيقة</span></div>
          <div><b data-u="s">0</b><span>ثانية</span></div>
        </div>
        <p class="arrived" hidden>جا اليوم اللي نستنوا فيه</p>
      </section>` : ""}

      ${many ? `
      <section class="sec reveal">
        <h2>المواعيد</h2>
        ${ORN}
        <ol class="events">${events.map((e, i) => `<li class="event"><h3>${esc(e.name || occ.phrase || "الموعد")}</h3>${facts(e, i) || '<p class="soon">الموعد والمكان قريب</p>'}</li>`).join("")}</ol>
      </section>` : ""}

      ${notes.length ? `
      <section class="sec notes-sec reveal">
        <h2>تنبيهات</h2>
        <ul class="notes">${notes.map((n) => `<li>${esc(n)}</li>`).join("")}</ul>
      </section>` : ""}

      ${marriage && c.dua ? `
      <section class="sec dua reveal">
        ${ORN}
        <p class="dua-text">«بارك الله لكما، وبارك عليكما، وجمع بينكما في خير»</p>
        <p class="ref">رواه أبو داود والترمذي</p>
      </section>` : ""}

      <footer class="end reveal">
        ${has(c.closing) ? `<p class="end-line">${esc(c.closing)}</p>` : ""}
        ${has(c.name) ? `<p class="end-names"><span class="nm">${esc(c.name)}</span></p>` : ""}
        <p class="made"><a href="/">صُممت على كروتلاين</a></p>
      </footer>
    </main>`;

  return { template: t, events, target };
}

// ===== ملف التقويم (ics) لموعد واحد =====
export function icsFile(c, e) {
  const start = eventDate(e);
  const end = new Date(start.getTime() + 3 * 3600e3);
  const z = (d) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const clean = (s) => String(s || "").replace(/[\\,;]/g, (m) => "\\" + m).replace(/\n/g, " ");
  const occ = findOccasion(c.occasion);
  const lines = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//kroutline//ar", "BEGIN:VEVENT",
    `UID:${z(start)}-${Math.random().toString(36).slice(2)}@kroutline`,
    `DTSTAMP:${z(new Date())}`, `DTSTART:${z(start)}`, `DTEND:${z(end)}`,
    `SUMMARY:${clean([e.name || occ.phrase, c.name].filter(Boolean).join(" "))}`,
    `LOCATION:${clean([e.venue, e.address].filter(Boolean).join("، "))}`,
    "END:VEVENT", "END:VCALENDAR",
  ];
  return new Blob([lines.join("\r\n")], { type: "text/calendar;charset=utf-8" });
}
