// القوالب الكاملة: الدعوة كلها مزخرفة بنفس الجو (خلفية، ورد في الزوايا، شريط ورد فوق كل قسم)، مش بس الفتحة.
// كل قالب كامل عنده t.rich في templates.js: صوره (img/<id>/) وألوانه ونوع الفتحة.
// يستعمله: render.js (لو القالب rich). الشكل في css/rich.css.
// نفس الـclasses اللي يستعملها invite-page.js: .gate و.hit و.count b و.arrived و[data-ics] و.reveal

import { H, VERSE, eventDate } from "./render.js";
import { findOccasion, composeInvite } from "./templates.js";

const ICON = {
  cal: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/></svg>',
  pin: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
  clock: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
};

// شريط الورد فوق القسم، والعنوان تحته
const head = (r, title) => `<img class="r-garland" src="${r.garland}" alt="" aria-hidden="true" loading="lazy"><h2 class="r-h">${title}</h2>`;
const card = (r, title, body, cls = "") => `<section class="r-card reveal ${cls}">${head(r, title)}<div class="r-body">${body}</div></section>`;

// ===== الفتحة: الظرف =====
// الظرف المقفول فوق، والمفتوح تحته بطبقتين: ضهره، والبطاقة، وجيبه اللي قدام (نفس الصورة مقصوصة على شكل V)
function envelope(r, c, guest, pre, names, when) {
  const { esc, has } = H;
  return `
    <header class="gate r-gate">
      <div class="r-stage" style="background-image:url('${r.bg}')">
        <div class="r-top">
          ${has(guest) ? `<p class="r-to">إلى: <b>${esc(guest)}</b></p>` : ""}
          <p class="r-got">${esc(pre)}</p>
          <i class="r-line" aria-hidden="true"></i>
          <p class="r-top-names">${names}</p>
        </div>
        <div class="r-env">
          <img class="r-env-back" src="${r.open}" alt="" aria-hidden="true">
          <div class="r-env-card"><p class="r-card-names">${names}</p>${when ? `<p class="r-card-date">${esc(when)}</p>` : ""}</div>
          <img class="r-env-front" src="${r.open}" alt="" aria-hidden="true">
          <img class="r-env-closed" src="${r.closed}" alt="ظرف دعوة مقفول" fetchpriority="high">
        </div>
        <button class="hit" type="button" aria-label="${esc(r.hint)}"></button>
        <p class="r-hint">${esc(r.hint)}</p>
      </div>
    </header>`;
}

// ===== الدعوة كاملة =====
export function renderRich(root, c, { guest = "", t }) {
  const { has, esc, fmtDate, fmtDay, fmtShort, fmtTime } = H;
  const r = t.rich;
  const occ = findOccasion(c.occasion);
  const line = composeInvite(c);
  const events = (c.events || []).filter((e) => has(e.name) || has(e.date) || has(e.venue));
  const picked = (c.events || [])[c.countdown];
  const target = picked && has(picked.date) ? picked : events.find((e) => has(e.date));
  const notes = (c.notes || []).filter(has);
  const pre = has(c.title) ? c.title : occ.phrase ? `دعوة ${occ.phrase}` : "دعوة خاصة";
  const names = esc(line.name || c.name || "");
  const shortDate = target ? fmtShort(eventDate(target)) : "";
  const marriage = Boolean(occ.marriage);

  const when = (e) => {
    if (!has(e.date)) return "";
    const d = eventDate(e);
    return `<p class="r-day">${esc(fmtDay(d))}</p><p class="r-date">${esc(fmtShort(d))}</p>${has(e.time) ? `<p class="r-time">${ICON.clock}${esc(fmtTime(d))}</p>` : ""}`;
  };
  const place = (e, i) => `
    ${has(e.venue) ? `<p class="r-venue">${esc(e.venue)}</p>` : ""}
    ${has(e.address) ? `<p class="r-addr">${esc(e.address)}</p>` : ""}
    <div class="r-btns">
      ${has(e.map) && /^https?:\/\//.test(e.map) ? `<a class="r-btn" href="${esc(e.map)}" target="_blank" rel="noopener">${ICON.pin}الاتجاهات</a>` : ""}
      ${has(e.date) ? `<button class="r-btn ghost" type="button" data-ics="${i}">${ICON.cal}احفظ الموعد</button>` : ""}
    </div>`;

  root.innerHTML = `
    ${envelope(r, c, guest, pre, names, shortDate)}
    <div class="r-bg" aria-hidden="true" style="background-image:url('${r.bg}')"></div>
    <main class="content r-page">
      <span id="sec-start"></span>
      <section class="r-hero">
        <img class="r-corner tr" src="${r.corner}" alt="" aria-hidden="true">
        <img class="r-corner tl" src="${r.corner}" alt="" aria-hidden="true">
        <p class="r-hero-pre">${esc(has(c.intro) ? c.intro : "بكل الحب ندعوكم لمشاركتنا فرحتنا")}</p>
        <p class="r-hero-name">${names}</p>
        ${target ? `<p class="r-hero-date">${esc(fmtDate(eventDate(target)))}</p>` : ""}
        ${target && has(target.venue) ? `<p class="r-hero-venue">${esc(target.venue)}</p>` : ""}
        <img class="r-hero-garland" src="${r.garland}" alt="" aria-hidden="true">
        <a class="r-down" href="#r-first">مرّروا للأسفل<span aria-hidden="true">↓</span></a>
      </section>
      <span id="r-first"></span>

      ${card(r, occ.phrase || "الدعوة", `
        ${marriage && c.verse ? `<p class="r-basmala">بسم الله الرحمن الرحيم</p><p class="r-ayah">${VERSE}</p>` : ""}
        ${has(line.lead) ? `<p class="r-lead">${esc(line.lead)}</p>` : ""}
        ${has(line.name) ? `<p class="r-big">${esc(line.name)}</p>` : ""}
        ${has(line.tail) ? `<p class="r-tail">${esc(line.tail)}</p>` : ""}`)}

      ${target ? card(r, occ.family ? "باقي على فرحتنا" : "باقي على الموعد", `
        <div class="count r-count" role="timer">
          <div><b data-u="d">0</b><span>يوم</span></div>
          <div><b data-u="h">0</b><span>ساعة</span></div>
          <div><b data-u="m">0</b><span>دقيقة</span></div>
          <div><b data-u="s">0</b><span>ثانية</span></div>
        </div>
        <p class="arrived r-arrived" hidden>جا اليوم اللي نستنوا فيه</p>
        ${when(target)}`) : ""}

      ${events.length === 1 ? card(r, "مكان الحفل", place(events[0], 0)) : ""}
      ${events.length > 1 ? card(r, "المواعيد", `<ol class="r-events">${events.map((e, i) => `
        <li><h3>${esc(e.name || occ.phrase || "الموعد")}</h3>${when(e)}${place(e, i)}</li>`).join("")}</ol>`) : ""}

      ${notes.length ? card(r, "تنبيهات", `<ul class="r-notes">${notes.map((n) => `<li>${esc(n)}</li>`).join("")}</ul>`) : ""}

      ${marriage && c.dua ? card(r, "دعاء", `<p class="r-dua">«بارك الله لكما، وبارك عليكما، وجمع بينكما في خير»</p><p class="r-ref">رواه أبو داود والترمذي</p>`) : ""}

      ${c.wishes !== false ? card(r, "سجل التهاني", `
        <p class="r-sub">اكتبوا تهنئتكم، وتطلع هني للكل</p>
        <form class="r-wish" id="wish-form" novalidate>
          <input type="text" name="name" maxlength="40" placeholder="الاسم" required>
          <textarea name="text" maxlength="280" rows="3" placeholder="التهنئة" required></textarea>
          <label class="trap" aria-hidden="true">لا تعبي هذي<input type="text" name="company" tabindex="-1" autocomplete="off"></label>
          <button class="r-btn" type="submit">ابعت التهنئة</button>
          <p class="r-wish-msg" role="status"></p>
        </form>
        <ul class="r-wishes" id="wishes"></ul>`, "r-guestbook") : ""}

      <footer class="r-end reveal">
        ${has(c.closing) ? `<p class="r-end-line">${esc(c.closing)}</p>` : ""}
        <p class="r-end-name">${names}</p>
        <img class="r-end-flowers" src="${r.corner}" alt="" aria-hidden="true" loading="lazy">
        <p class="r-made"><a href="/">صُممت على كروتلاين</a></p>
      </footer>
    </main>`;

  return { template: t, events, target, openMs: r.openMs || 3400 };
}
