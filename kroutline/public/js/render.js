// يرسم الدعوة من المحتوى (JSON). نفس الملف يرسم المثال، والمعاينة في المحرر، والدعوة الحقيقية.
// يستعمله: js/invite-page.js. المحتوى يجي من المحرر (localStorage) ولا من الـWorker (/api/i/<slug>).
// الصياغة («تتشرف عائلة ... بدعوتكم لحضور حنة ابنتهم») تتركب في templates.js.

import { findTemplate, findOccasion, composeInvite, findShape, findColor, findEdge, imagesFor, creditsFor, toneOf, findFont } from "./templates.js";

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
// الزخرفة مكتوبة هني مش <use href="#orn">، باش كل وحدة ترسم نفسها لما قسمها يبان (invite.css).
// pathLength="1" يخلي طول كل خط 1، فالرسم يمشي بنفس السرعة مهما كان طول الخط.
const ORN = `<svg class="orn" viewBox="0 0 160 20" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round">
  <path pathLength="1" d="M4 10 H58 M102 10 H156"/>
  <path pathLength="1" d="M80 2 C86 6 86 14 80 18 C74 14 74 6 80 2 Z"/>
  <path pathLength="1" d="M66 10 C70 5 75 6 76 10 C75 14 70 15 66 10 Z M94 10 C90 5 85 6 84 10 C85 14 90 15 94 10 Z"/></g></svg>`;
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
// كل القوالب على صورتين حقيقيتين: closed قبل الضغطة، وopen بعدها. الحركة في invite.css على حسب opening:
//   door  ← الصورة الأولى تقرب لنقطة focus (الباب، الهلال) وتختفي على الثانية، والأسماء تحت
//   bloom ← الوردة تكبر وتلف لين تختفي على الجنينة
//   split ← الصورة الأولى (ستارة) تنقسم نصين وكل نص ينسحب لجنب
//   card  ← الأسماء تنكتب على البطاقة البيضا اللي في الصورة الثانية (t.card: مكانها بالنسبة المئوية)
//   fade  ← الصورة تتبدل بشوية (للقوالب البسيطة)
// t.panel: الأسماء في إطار ورقي فوق الصورة الثانية، بشكل قوس ولا محراب ولا مزخرف ولا بيضاوي ولا مستطيل
const PANELS = {
  arch: "M3 137 V42 C3 20 24 3 50 3 C76 3 97 20 97 42 V137 Z",
  mihrab: "M3 137 V60 C3 45 9 33 21 23 C33 14 44 9 50 2 C56 9 67 14 79 23 C91 33 97 45 97 60 V137 Z",
  scallop: "M17 3 H83 Q83 17 97 17 V123 Q83 123 83 137 H17 Q17 123 3 123 V17 Q17 17 17 3 Z",
  oval: "M50 3 C76 3 97 34 97 70 C97 106 76 137 50 137 C24 137 3 106 3 70 C3 34 24 3 50 3 Z",
  frame: "M3 3 H97 V137 H3 Z",
};
function panel(shape, inner) {
  const d = PANELS[shape] || PANELS.frame;
  return `<div class="panel ${shape}">
    <svg viewBox="0 0 100 140" preserveAspectRatio="none" aria-hidden="true"><path class="pf" d="${d}"/><path class="pl" d="${d}" transform="translate(50 70) scale(.93 .95) translate(-50 -70)"/></svg>
    <div class="panel-in">${inner}</div></div>`;
}
function opening(t, c, guest, heroDate) {
  const img = imagesFor(t, c.tone);
  const occ = findOccasion(c.occasion);
  const to = has(guest) ? `<p class="to">إلى: <b>${esc(guest)}</b></p>` : "";
  const pre = esc(c.title || occ.phrase || "دعوة خاصة");
  const big = has(c.name) ? `<p class="pair"><span class="nm">${esc(c.name)}</span></p>` : "";
  const when = heroDate ? `<p class="when">${esc(heroDate)}</p>` : "";
  const down = `<a class="down" href="#sec-start">مرّروا للأسفل<span aria-hidden="true">↓</span></a>`;
  const hit = `<button class="hit" type="button" aria-label="${esc(t.hint || "افتح الدعوة")}"></button>${t.hint ? `<p class="tap" aria-hidden="true">${esc(t.hint)}</p>` : ""}`;
  const shot = (cls, src, extra = "") => `<img class="shot ${cls}" src="${src}" alt="" ${extra}>`;
  const focus = t.focus ? ` style="transform-origin:${t.focus}"` : "";


  if (t.opening === "majlis") {
    const line = composeInvite(c);
    const ev = (c.events || []).find((e) => has(e.date) || has(e.venue)) || {};
    const verse = c.occasion === "henna"
      ? "تستاهلي التخليلة<br>وتستاهلي الباشا اللي بتمشيله<br><br>وتستاهلي شنبير بشناقيله<br>وتستاهلي سوق الربع برحيله"
      : "تستاهلي المجّارة<br>وتستاهلي تقعميزتك صدارة<br><br>والزّين حد الزين ريم القارة<br>وإنت صلاة الزين حوت عليك";
    const stages = [
      `<p class="majlis-verse">${verse}</p>`,
      `<p class="majlis-line">${esc(line.lead)}</p>${has(line.name) ? `<p class="pair"><span class="nm">${esc(line.name)}</span></p>` : ""}<p class="majlis-line">${esc(line.tail)}</p>`,
      `<p class="majlis-det">${heroDate ? esc(heroDate) + "<br>" : ""}${has(ev.venue) ? esc(ev.venue) + "<br>" : ""}${has(ev.time) ? esc(fmtTime(eventDate(ev))) : ""}</p>`,
    ];
    return `
    <header class="gate majlis-gate" style="--blur:url('${img.closed}')">
      <div class="stage">
        <div class="shot open majlis-scene" style="background-image:url('${img.open}')" aria-hidden="true"></div>
        <div class="candle-glow l" aria-hidden="true"></div><div class="candle-glow r" aria-hidden="true"></div>
        <div class="majlis-cover"><p class="majlis-occ">${c.occasion === "henna" ? "حنة اللا" : esc(occ.phrase || "دعوة")}</p>${big}${when}</div>
        ${stages.map((s) => `<div class="majlis-stage">${s}</div>`).join("")}
        <div class="majlis-dots" aria-hidden="true">${stages.map(() => "<i></i>").join("")}</div>
        ${to}${hit}
        <div class="names">${down}</div>
      </div>
    </header>`;
  }
  if (t.opening === "zarf") {
    const line = composeInvite(c);
    const ev = (c.events || []).find((e) => has(e.date) || has(e.venue)) || {};
    const verse = c.occasion === "henna"
      ? "تستاهلي التخليلة<br>وتستاهلي الباشا اللي بتمشيله<br><br>وتستاهلي شنبير بشناقيله<br>وتستاهلي سوق الربع برحيله"
      : "تستاهلي المجّارة<br>وتستاهلي تقعميزتك صدارة<br><br>والزّين حد الزين ريم القارة<br>وإنت صلاة الزين حوت عليك";
    const stages = [
      `<p class="majlis-verse">${verse}</p>`,
      `<p class="majlis-line">${esc(line.lead)}</p>${has(line.name) ? `<p class="pair"><span class="nm">${esc(line.name)}</span></p>` : ""}<p class="majlis-line">${esc(line.tail)}</p>`,
      `<p class="majlis-det">${heroDate ? esc(heroDate) + "<br>" : ""}${has(ev.venue) ? esc(ev.venue) + "<br>" : ""}${has(ev.time) ? esc(fmtTime(eventDate(ev))) : ""}</p>`,
    ];
    return `
    <header class="gate zarf-gate" style="--blur:url('${img.closed}')">
      <div class="stage">
        <div class="shot open zarf-scene" style="background-image:url('${img.open}')" aria-hidden="true"></div>
        <div class="zarf-shimmer" aria-hidden="true"></div>
        <div class="majlis-cover zarf-cover"><p class="majlis-occ">${c.occasion === "henna" ? "حنة اللا" : esc(occ.phrase || "دعوة")}</p>${big}${when}</div>
        <div class="zarf-card">${stages.map((s) => `<div class="majlis-stage zarf-stage">${s}</div>`).join("")}</div>
        <div class="zarf-pocket" style="background-image:url('${img.open}')" aria-hidden="true"></div>
        <div class="majlis-dots zarf-dots" aria-hidden="true">${stages.map(() => "<i></i>").join("")}</div>
        ${to}${hit}
        <div class="names">${down}</div>
      </div>
    </header>`;
  }
  if (["door", "bloom", "split", "card", "fade"].includes(t.opening)) {
    // البطاقة: الصورة الثانية في صندوق بنفس مقاسها، باش مكان الكتابة يقعد فوق البطاقة بالضبط
    const card = t.opening === "card" && t.card
      ? `<div class="pic" style="--ratio:${t.card.ratio}">${shot("open", img.open)}
           <div class="on-card" style="inset:${t.card.t}% ${t.card.r}% ${t.card.b}% ${t.card.l}%"><p class="pre">${pre}</p>${big}${when}</div></div>`
      : "";
    const halves = t.opening === "split"
      ? `<div class="half l">${shot("", img.closed, 'fetchpriority="high"')}</div><div class="half r">${shot("", img.closed)}</div>`
      : "";
    // البطاقة بلا صورة أولى (نفس الصورة): تبان من الأول، والضغطة تكتب الأسماء بس
    const same = img.closed === img.open;
    const first = t.opening === "split" || (same && t.opening !== "door") ? "" : shot("shut", img.closed, `fetchpriority="high"${focus}`);
    const second = t.opening === "card" ? card : shot("open", img.open);
    const words = `<p class="pre">${pre}</p>${big}${when}`;
    return `
    <header class="gate photo-gate ${t.opening}-gate two${t.dark ? " dark-gate" : ""}${same ? " same" : ""}${t.panel ? " has-panel" : ""}" style="--blur:url('${img.closed}')">
      <div class="stage">
        ${second}${first}${halves}
        <div class="flash" aria-hidden="true"></div>
        <div class="veil" aria-hidden="true"></div>
        ${to}${hit}
        ${t.panel ? `<div class="panel-wrap">${panel(t.panel, words)}</div>` : ""}
        <div class="names">${t.opening === "card" || t.panel ? "" : words}${down}</div>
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
  if (ok) btns.push(`<button class="btn ghost" type="button" data-ics="${i}">${ICON.cal}احفظي الموعد</button>`);
  if (!cells.length) return "";
  return `<div class="facts">${cells.join("")}</div>${btns.length ? `<div class="btns">${btns.join("")}</div>` : ""}`;
}

// ===== الألوان والخط =====
// لون القالب يلون الأسماء والعناوين، واللمسة (ذهبي ولا فضي) تلون الزخرفة. القوالب الغامقة (ليلة): الكتابة فاتحة.
const VARS = ["--ivory", "--brown", "--gold", "--gold-soft", "--ruqaa", "--edge"];
function theme(t, c) {
  const st = document.body.style;
  VARS.forEach((v) => st.removeProperty(v));
  document.body.classList.toggle("dark-invite", Boolean(t.dark));
  const edge = findEdge(c.frameEdge);
  const tone = toneOf(t, c.tone);
  st.setProperty("--edge", edge.color);
  if (t.dark) {
    st.setProperty("--ivory", "#0F1424");
    st.setProperty("--brown", tone ? tone.dot : edge.light);
    st.setProperty("--gold", edge.light);
    st.setProperty("--gold-soft", "rgba(255, 255, 255, .14)");
  } else if (tone) {
    st.setProperty("--ivory", tone.soft);
    st.setProperty("--brown", tone.ink);
    st.setProperty("--gold", edge.color);
    st.setProperty("--gold-soft", edge.light);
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

      <section class="sec poster ${img.paper ? "paper" : "card"} reveal" ${img.paper ? `style="background-image:url('${img.paper}')"` : ""}>
        ${has(c.title) ? frame(c) : ""}
        ${has(c.intro) ? `<p class="intro">${esc(c.intro)}</p>` : ""}
        ${has(line.lead) ? `<p class="invite-line">${esc(line.lead)}</p>` : ""}
        ${has(line.name) ? `<p class="big-name">${esc(line.name)}</p>` : ""}
        ${has(line.tail) ? `<p class="tail">${esc(line.tail)}</p>` : ""}
        ${["majlis","zarf"].includes(t.id) && events[0]?.address ? `<p class="tail">في بيت العائلة الكائن في ${esc(events[0].address)}</p>` : ""}
        ${many ? "" : facts(events[0], 0)}
      </section>

      ${target && !["majlis","zarf"].includes(t.id) ? `
      <section class="sec reveal count-sec">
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
        <ol class="events">${events.map((e, i) => `<li class="event" style="--i:${i}"><h3>${esc(e.name || occ.phrase || "الموعد")}</h3>${facts(e, i) || '<p class="soon">الموعد والمكان قريب</p>'}</li>`).join("")}</ol>
      </section>` : ""}

      ${notes.length ? `
      <section class="sec notes-sec reveal">
        <h2>تنبيهات</h2>
        <ul class="notes">${notes.map((n, i) => `<li style="--i:${i}">${esc(n)}</li>`).join("")}</ul>
      </section>` : ""}

      ${marriage && c.dua ? `
      <section class="sec dua reveal">
        ${ORN}
        <p class="dua-text">«بارك الله لكما، وبارك عليكما، وجمع بينكما في خير»</p>
        <p class="ref">رواه أبو داود والترمذي</p>
      </section>` : ""}

      ${["majlis","zarf"].includes(t.id) ? `
      <section class="sec reveal">
        <h2>بحضوركم تكتمل الفرحة</h2>
        ${ORN}
        <p class="lead">حضوركم يتمّ لنا الفرح والسرور،<br>ويشرفنا أن تشاركونا ليلة حنّة ابنتنا ${esc(c.name || "")}</p>
        <p class="dua">بارك الله لها وبارك عليها، وجمع بينها وبين زوجها في خير</p>
      </section>` : ""}

      <footer class="end reveal">
        ${has(c.closing) ? `<p class="end-line">${esc(c.closing)}</p>` : ""}
        ${has(c.name) ? `<p class="end-names"><span class="nm">${esc(c.name)}</span></p>` : ""}
        <p class="made"><a href="/">صُممت على كروتلاين</a></p>
        ${creditsFor(t, c.tone) ? `<p class="credits">الصور: ${creditsFor(t, c.tone).map((p) => `<a href="${p.page}?utm_source=kroutline&utm_medium=referral" target="_blank" rel="noopener">${esc(p.author)}</a>`).join("، ")} على <a href="https://unsplash.com/?utm_source=kroutline&utm_medium=referral" target="_blank" rel="noopener">Unsplash</a></p>` : ""}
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
