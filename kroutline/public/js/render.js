// يرسم الدعوة من المحتوى (JSON). نفس الملف يرسم المثال، والمعاينة في المحرر، والدعوة الحقيقية.
// يستعمله: js/invite-page.js. المحتوى يجي من المحرر (localStorage) ولا من الـWorker (/api/i/<slug>).
// الصياغة («تتشرف عائلة ... بدعوتكم لحضور حنة ابنتهم») تتركب في templates.js.

import { findTemplate, findOccasion, composeInvite, findShape, findColor, findEdge, imagesFor, TONES } from "./templates.js";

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

// ===== الدعوة كاملة =====
export function renderInvite(root, c, { guest = "" } = {}) {
  const t = findTemplate(c.template) || findTemplate("hadi");
  const occ = findOccasion(c.occasion);
  const img = imagesFor(t, c.tone);
  document.body.dataset.tpl = t.id;
  // لون الاسم الكبير يمشي مع لون القالب
  const tone = t.tones ? TONES[t.tones.includes(c.tone) ? c.tone : t.tones[0]] : null;
  if (tone) document.body.style.setProperty("--brown", tone.ink);
  else document.body.style.removeProperty("--brown");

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
