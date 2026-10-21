// يرسم الدعوة من المحتوى (JSON). نفس الملف يرسم المثال، والمعاينة في المحرر، والدعوة الحقيقية.
// يستعمله: js/invite-page.js. المحتوى يجي من المحرر (localStorage) ولا من الـWorker (/api/i/<slug>).

import { findTemplate } from "./templates.js";

const TZ = "Africa/Tripoli";
const has = (v) => typeof v === "string" && v.trim() !== "";
// كل نص جاي من الزبون يتنظف قبل ما يدخل الصفحة
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

// التاريخ بتوقيت ليبيا (+02:00 طول السنة)
export const eventDate = (e) => new Date(`${e.date}T${has(e.time) ? e.time : "00:00"}:00+02:00`);
const fmtDate = (d) =>
  new Intl.DateTimeFormat("ar-LY-u-nu-latn", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: TZ }).format(d);
const fmtTime = (d) => new Intl.DateTimeFormat("ar-LY-u-nu-latn", { hour: "numeric", minute: "2-digit", timeZone: TZ }).format(d);

const VERSE =
  "﴿وَمِنْ آيَاتِهِ أَنْ خَلَقَ لَكُم مِّنْ أَنفُسِكُمْ أَزْوَاجًا لِّتَسْكُنُوا إِلَيْهَا وَجَعَلَ بَيْنَكُم مَّوَدَّةً وَرَحْمَةً ۚ إِنَّ فِي ذَٰلِكَ لَآيَاتٍ لِّقَوْمٍ يَتَفَكَّرُونَ﴾";
const ORN = '<svg class="orn" viewBox="0 0 160 20" aria-hidden="true"><use href="#orn"/></svg>';
const PIN =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>';
const CAL =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/></svg>';

function namesLine(c) {
  return `<span class="nm">${esc(c.bride)}</span> <span class="amp">&amp;</span> <span class="nm">${esc(c.groom)}</span>`;
}

// ===== الفتحة: الشاشة الأولى قبل ما يضغط =====
function opening(t, c, guest, heroDate) {
  const to = has(guest) ? `<p class="to">إلى: <b>${esc(guest)}</b></p>` : "";
  const after = `
      <div class="names">
        <p class="pre">فتحنا باب فرحتنا</p>
        <p class="pair">${namesLine(c)}</p>
        ${heroDate ? `<p class="when">${esc(heroDate)}</p>` : ""}
        <a class="down" href="#sec-start">مرّروا للأسفل<span aria-hidden="true">↓</span></a>
      </div>`;

  if (t.opening === "door") {
    return `
    <header class="gate door-gate">
      <div class="stage">
        <img class="shot shut" src="${t.images.closed}" width="768" height="1376" fetchpriority="high" alt="باب خشب محفور داير بيه ورد">
        <img class="shot open" src="${t.images.open}" width="768" height="1376" alt="" aria-hidden="true">
        <div class="flash" aria-hidden="true"></div>
        <div class="veil" aria-hidden="true"></div>
        ${to}
        <button class="hit" type="button" aria-label="افتحوا الباب"></button>
        <p class="tap" aria-hidden="true">اضغطوا على الباب</p>
        ${after}
      </div>
    </header>`;
  }

  if (t.opening === "paper") {
    return `
    <header class="gate paper-gate">
      <div class="stage">
        <div class="sheet" style="background-image:url('${t.images.paper}')">
          ${to}
          <p class="pre">دعوة خاصة</p>
          <p class="pair">${namesLine(c)}</p>
          ${heroDate ? `<p class="when">${esc(heroDate)}</p>` : ""}
          <button class="open-btn hit-btn" type="button">افتح الدعوة</button>
          <a class="down" href="#sec-start">مرّروا للأسفل<span aria-hidden="true">↓</span></a>
        </div>
      </div>
    </header>`;
  }

  // plain: ستارة عاجية بالأسماء
  return `
    <header class="gate plain-gate">
      <div class="stage">
        <div class="curtain">
          ${to}
          <p class="pre">دعوة زفاف</p>
          ${ORN}
          <p class="pair">${namesLine(c)}</p>
          ${heroDate ? `<p class="when">${esc(heroDate)}</p>` : ""}
          <button class="open-btn hit-btn" type="button">افتح الدعوة</button>
          <a class="down" href="#sec-start">مرّروا للأسفل<span aria-hidden="true">↓</span></a>
        </div>
      </div>
    </header>`;
}

function eventCard(e, i) {
  const ok = has(e.date);
  const d = ok ? eventDate(e) : null;
  const rows = [
    `<h3>${esc(e.name || "ليلة الفرح")}</h3>`,
    ok ? `<p class="date">${esc(fmtDate(d))}</p>` : "",
    ok && has(e.time) ? `<p class="time">الساعة ${esc(fmtTime(d))}</p>` : "",
    has(e.venue) ? `<p class="venue">${esc(e.venue)}</p>` : "",
    has(e.address) ? `<p class="addr">${esc(e.address)}</p>` : "",
    !ok && !has(e.venue) ? `<p class="soon">الموعد والمكان قريب</p>` : "",
  ];
  const btns = [];
  if (has(e.map) && /^https?:\/\//.test(e.map)) {
    btns.push(`<a class="btn" href="${esc(e.map)}" target="_blank" rel="noopener">${PIN}الخريطة</a>`);
  }
  if (ok) btns.push(`<button class="btn ghost" type="button" data-ics="${i}">${CAL}زيد للتقويم</button>`);
  return `<li class="event">${rows.join("")}${btns.length ? `<div class="btns">${btns.join("")}</div>` : ""}</li>`;
}

// ===== الدعوة كاملة =====
export function renderInvite(root, c, { guest = "" } = {}) {
  const t = findTemplate(c.template) || findTemplate("hadi");
  document.body.dataset.tpl = t.id;

  const events = (c.events || []).filter((e) => has(e.name) || has(e.date) || has(e.venue));
  // countdown رقم الليلة في قائمة المحرر، ولو ما عندهاش تاريخ ناخذوا أول ليلة فيها تاريخ
  const picked = (c.events || [])[c.countdown];
  const target = picked && has(picked.date) ? picked : events.find((e) => has(e.date));
  const heroDate = target ? fmtDate(eventDate(target)) : "";
  const notes = (c.notes || []).filter(has);
  const cardClass = t.images.paper ? "paper" : "card";

  root.innerHTML = `
    ${opening(t, c, guest, heroDate)}
    <main class="content">
      <span id="sec-start"></span>
      ${c.verse ? `
      <section class="sec verse reveal">
        <p class="basmala">بسم الله الرحمن الرحيم</p>
        ${ORN}
        <p class="ayah">${VERSE}</p>
        <p class="ref">سورة الروم، الآية 21</p>
      </section>` : ""}

      <section class="sec ${cardClass} reveal" ${t.images.paper ? `style="background-image:url('${t.images.paper}')"` : ""}>
        <h2>دعوة زفاف</h2>
        ${has(c.intro) ? `<p class="lead">${esc(c.intro)}</p>` : ""}
        <div class="couple">
          <div class="who"><span class="role">العروس</span><span class="nm">${esc(c.bride)}</span>${has(c.brideFamily) ? `<span class="fam">${esc(c.brideFamily)}</span>` : ""}</div>
          <svg class="heart" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 4.5 6.8 4.5c2.1 0 3.6 1.2 5.2 3.1 1.6-1.9 3.1-3.1 5.2-3.1 3.8 0 5.9 3.9 4.4 7.3C19.5 16.4 12 21 12 21z"/></svg>
          <div class="who"><span class="role">العريس</span><span class="nm">${esc(c.groom)}</span>${has(c.groomFamily) ? `<span class="fam">${esc(c.groomFamily)}</span>` : ""}</div>
        </div>
      </section>

      ${target ? `
      <section class="sec reveal">
        <h2>باقي على فرحتنا</h2>
        <div class="count" role="timer">
          <div><b data-u="d">0</b><span>يوم</span></div>
          <div><b data-u="h">0</b><span>ساعة</span></div>
          <div><b data-u="m">0</b><span>دقيقة</span></div>
          <div><b data-u="s">0</b><span>ثانية</span></div>
        </div>
        <p class="arrived" hidden>جات الليلة اللي نستنوا فيها، ألف مبروك</p>
      </section>` : ""}

      ${events.length ? `
      <section class="sec reveal">
        <h2>${events.length > 1 ? "أيام الفرح" : "موعد الفرح"}</h2>
        ${ORN}
        <ol class="events">${events.map(eventCard).join("")}</ol>
      </section>` : ""}

      ${notes.length ? `
      <section class="sec reveal">
        <h2>تنبيهات</h2>
        <ul class="notes">${notes.map((n) => `<li>${esc(n)}</li>`).join("")}</ul>
      </section>` : ""}

      ${c.dua ? `
      <section class="sec dua reveal">
        ${ORN}
        <p class="dua-text">«بارك الله لكما، وبارك عليكما، وجمع بينكما في خير»</p>
        <p class="ref">رواه أبو داود والترمذي</p>
      </section>` : ""}

      <footer class="end reveal">
        <p class="end-names">${namesLine(c)}</p>
        ${has(c.closing) ? `<p class="end-line">${esc(c.closing)}</p>` : ""}
        <p class="made"><a href="/">صُممت على كروتلاين</a></p>
      </footer>
    </main>`;

  return { template: t, events, target };
}

// ===== ملف التقويم (ics) لليلة وحدة =====
export function icsFile(c, e) {
  const start = eventDate(e);
  const end = new Date(start.getTime() + 3 * 3600e3);
  const z = (d) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const clean = (s) => String(s || "").replace(/[\\,;]/g, (m) => "\\" + m).replace(/\n/g, " ");
  const lines = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//kroutline//ar", "BEGIN:VEVENT",
    `UID:${z(start)}-${Math.random().toString(36).slice(2)}@kroutline`,
    `DTSTAMP:${z(new Date())}`, `DTSTART:${z(start)}`, `DTEND:${z(end)}`,
    `SUMMARY:${clean(`${e.name}: ${c.bride} و${c.groom}`)}`,
    `LOCATION:${clean([e.venue, e.address].filter(Boolean).join("، "))}`,
    "END:VEVENT", "END:VCALENDAR",
  ];
  return new Blob([lines.join("\r\n")], { type: "text/calendar;charset=utf-8" });
}
