// تزداني: كل المنطق هني. البيانات في localStorage تحت مفتاح واحد، وما تطلعش من الموبايل.
// الشي الوحيد اللي يجي من النت هو الأسعار (/api/rates من worker.js)، وما نبعتوا فيه حتى بيانات.
// لو زدنا بند مصروف ولا دخل، نزيدوه في CATS تحت.

const KEY = "tazdani:v1";
const CATS = {
  out: ["أكل وبقالة", "بنزينة ومواصلات", "فواتير وشحن", "كراء", "صحة ودوا", "لبس", "عيلة ومناسبات", "قراية", "صدقة", "جمعية", "أخرى"],
  in: ["مرتب", "شغل حر", "جمعية", "هدية", "أخرى"],
};

const empty = () => ({
  tx: [],
  loans: [],
  jams: [],
  sadaqa: [],
  hold: { usd: 0, eur: 0, gold: 0, karat: 21 },
  // سعر الدولار يكتبه المستخدم بروحه (يتبدل كل شوية في السوق). اليورو والذهب اختياري:
  // لو فاضيين يتحسبوا من سعر الدولار ومن الأسعار العالمية (world)
  rates: { usd: 0, eur: 0, gold: 0, usdAt: "" },
  world: null, // آخر أسعار عالمية جت من النت: { eurUsd, gold24Usd, updated }
});

// ===== الحفظ =====
let storageOk = true;
function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return empty();
    const data = JSON.parse(raw);
    // النسخة الأولى ما كانش فيها شوية حاجات، فنعبّوهم من empty
    return { ...empty(), ...data, hold: { ...empty().hold, ...data.hold } };
  } catch {
    storageOk = false;
    return empty();
  }
}
let db = load();
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(db)); } catch { storageOk = false; }
  $("storage-warn").hidden = storageOk;
}

// ===== أدوات صغيرة =====
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const fmt = (n) => new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 }).format(Math.round(n * 100) / 100);
// \u2066...\u2069 تعزل الرقم كأنه إنجليزي، باش علامة السالب تقعد قدامه في العربي (−1,760 مش 1,760−)
const money = (n) => `<span class="num">\u2066${fmt(n)}\u2069</span> د.ل`;
const pad = (n) => String(n).padStart(2, "0");
// التاريخ بتوقيت الموبايل (مش UTC)، باش «اليوم» يكون اليوم الصح في ليبيا
const localDate = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const today = () => localDate();
const thisMonth = () => today().slice(0, 7);
const MONTHS = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];
const monthName = (ym) => MONTHS[Number(ym.slice(5, 7)) - 1] + " " + ym.slice(0, 4);
function addMonths(ym, n) {
  const [y, m] = ym.split("-").map(Number);
  const d = new Date(y, m - 1 + n, 1);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
}
/** مفتاح الأسبوع: تاريخ الجمعة متاعه (كل جمعة = أسبوع) */
function fridayKey(d = new Date()) {
  const x = new Date(d);
  x.setDate(x.getDate() + ((5 - x.getDay() + 7) % 7));
  return localDate(x);
}

// ===== الأسعار =====
// اليورو بالدينار = سعر الدولار × كم دولار في اليورو. الذهب = سعر جرام 24 بالدولار × سعر الدولار × العيار/24
function rate(kind) {
  const usd = db.rates.usd;
  if (kind === "usd") return usd;
  if (kind === "eur") return db.rates.eur || (usd && db.world ? usd * db.world.eurUsd : 0);
  if (kind === "gold") return db.rates.gold || (usd && db.world ? (db.world.gold24Usd * usd * db.hold.karat) / 24 : 0);
  return 0;
}
async function refreshRates() {
  try {
    const res = await fetch("/api/rates", { cache: "no-store" });
    if (!res.ok) throw new Error();
    const r = await res.json();
    if (!r.eurUsd || !r.gold24Usd) throw new Error();
    db.world = { eurUsd: r.eurUsd, gold24Usd: r.gold24Usd, updated: r.updated };
    save();
    renderAll();
  } catch {
    // بلا نت ولا المصدر طايح: نقعدوا على آخر أسعار عندنا
  }
}
function setUsd(v) {
  db.rates.usd = Math.max(0, Number(v) || 0);
  db.rates.usdAt = today();
  save();
}

// ===== الحسابات =====
function balance(account) {
  return db.tx.filter((t) => t.account === account).reduce((s, t) => s + (t.kind === "in" ? t.amount : -t.amount), 0);
}
function totals() {
  const cash = balance("cash");
  const bank = balance("bank");
  const usd = db.hold.usd * (rate("usd") || 0);
  const eur = db.hold.eur * (rate("eur") || 0);
  const gold = db.hold.gold * (rate("gold") || 0);
  return { cash, bank, usd, eur, gold, all: cash + bank + usd + eur + gold };
}
function monthSums(ym) {
  const mtx = db.tx.filter((x) => x.date.startsWith(ym));
  const inSum = mtx.filter((x) => x.kind === "in").reduce((s, x) => s + x.amount, 0);
  const outSum = mtx.filter((x) => x.kind === "out").reduce((s, x) => s + x.amount, 0);
  return { mtx, inSum, outSum };
}

// ===== التذكيرات (تطلع في الرئيسية) =====
function reminders() {
  const out = [];
  const now = new Date();
  const ym = thisMonth();
  const day = now.getDate();
  for (const j of db.jams) {
    const months = Array.from({ length: j.members }, (_, i) => addMonths(j.start, i));
    if (!months.includes(ym) || j.paid[ym]) continue;
    const late = day > (j.day || 1);
    out.push({ text: `دفعة «${j.name}»: ${fmt(j.amount)} د.ل${late ? "، فاتت يوم " + (j.day || 1) : "، يوم " + (j.day || 1)}`, warn: late });
    if (months[j.turn - 1] === ym) out.push({ text: `الشهر هذا دورك في «${j.name}»: تاخذ ${fmt(j.amount * j.members)} د.ل`, good: true });
  }
  for (const s of db.sadaqa) {
    const key = s.freq === "weekly" ? fridayKey() : ym;
    if (s.done[key]) continue;
    const when = s.freq === "weekly" ? (now.getDay() === 5 ? "اليوم الجمعة" : "الجمعة هذي") : "يوم " + s.day;
    out.push({ text: `${s.name}: ${fmt(s.amount)} د.ل، ${when}` });
  }
  const week = localDate(new Date(now.getTime() + 7 * 864e5));
  for (const l of db.loans) {
    if (l.done || !l.due || l.due > week) continue;
    const who = l.dir === "lent" ? `${l.person} يرجعلك` : `ترجّع لـ${l.person}`;
    out.push({ text: `${who} ${fmt(l.amount)} د.ل، ${l.due < today() ? "فات موعدها" : "يوم " + l.due}`, warn: l.due < today() });
  }
  return out;
}

// ===== الرئيسية =====
let viewMonth = thisMonth();
function renderHome() {
  const t = totals();
  $("total").innerHTML = money(t.all);
  const missing = ["usd", "eur", "gold"].some((k) => db.hold[k] && !rate(k));
  let hint = "كاش + مصرف + عملات + ذهب";
  if (missing) hint = "اكتب سعر الدولار اليوم تحت، باش نحسبوا العملات والذهب.";
  else if (db.rates.usd && (db.hold.usd || db.hold.eur || db.hold.gold)) hint += ` · الدولار بـ${fmt(db.rates.usd)}`;
  $("total-hint").textContent = hint;
  $("q-usd").value = db.rates.usd || "";

  const tiles = [["كاش", t.cash], ["مصرف", t.bank]];
  if (db.hold.usd) tiles.push([`دولار (${fmt(db.hold.usd)})`, t.usd]);
  if (db.hold.eur) tiles.push([`يورو (${fmt(db.hold.eur)})`, t.eur]);
  if (db.hold.gold) tiles.push([`ذهب ${db.hold.karat} (${fmt(db.hold.gold)} جرام)`, t.gold]);
  $("tiles").innerHTML = tiles.map(([k, v]) => `<div class="tile"><p class="k">${k}</p><p class="v">${money(v)}</p></div>`).join("");

  const rem = reminders();
  $("reminders").innerHTML = rem.length
    ? `<div class="rem"><p class="rem-title">لازم تتذكر</p><ul>${rem.map((r) => `<li class="${r.warn ? "out" : r.good ? "in" : ""}">${esc(r.text)}</li>`).join("")}</ul></div>`
    : "";

  // تقرير الشهر اللي مختارينه
  $("m-title").textContent = viewMonth === thisMonth() ? "الشهر هذا" : monthName(viewMonth);
  $("m-next").disabled = viewMonth >= thisMonth();
  const { mtx, inSum, outSum } = monthSums(viewMonth);
  $("month").innerHTML = `
    <div class="tile"><p class="k">دخل</p><p class="v in">${money(inSum)}</p></div>
    <div class="tile"><p class="k">مصاريف</p><p class="v out">${money(outSum)}</p></div>
    <div class="tile"><p class="k">الباقي</p><p class="v">${money(inSum - outSum)}</p></div>`;
  const byCat = {};
  for (const x of mtx) if (x.kind === "out") byCat[x.cat] = (byCat[x.cat] || 0) + x.amount;
  const cats = Object.entries(byCat).sort((a, b) => b[1] - a[1]);
  $("cats").innerHTML = cats.map(([c, v]) => `
    <li><span class="c-name">${esc(c)}</span><span class="c-bar"><i style="inline-size:${Math.max(3, (v / outSum) * 100)}%"></i></span><span class="c-v">${money(v)}</span></li>`).join("");
  $("cats-empty").hidden = cats.length > 0;

  // آخر 6 أشهر: دخل ومصروف لكل شهر
  const hist = Array.from({ length: 6 }, (_, i) => addMonths(thisMonth(), -i));
  $("history").innerHTML = hist.map((ym) => {
    const s = monthSums(ym);
    return `<li><button type="button" class="h-row${ym === viewMonth ? " on" : ""}" data-ym="${ym}">
      <span>${monthName(ym)}</span><span class="in">+${money(s.inSum)}</span><span class="out">−${money(s.outSum)}</span></button></li>`;
  }).join("");

  const recent = [...db.tx].sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id)).slice(0, 15);
  $("recent").innerHTML = recent.map((x) => `
    <li class="item">
      <div class="main">
        <p class="t">${esc(x.cat)}</p>
        <p class="s">${x.account === "cash" ? "كاش" : "مصرف"} · <span class="num">${x.date}</span>${x.note ? " · " + esc(x.note) : ""}</p>
      </div>
      <span class="amt ${x.kind}">${x.kind === "in" ? "+" : "−"}${money(x.amount)}</span>
      <button class="mini" type="button" data-del-tx="${x.id}" aria-label="امسح الحركة">امسح</button>
    </li>`).join("");
  $("recent-empty").hidden = recent.length > 0;
}
$("m-prev").addEventListener("click", () => { viewMonth = addMonths(viewMonth, -1); renderHome(); });
$("m-next").addEventListener("click", () => { if (viewMonth < thisMonth()) viewMonth = addMonths(viewMonth, 1); renderHome(); });
$("history").addEventListener("click", (e) => {
  const b = e.target.closest("[data-ym]");
  if (b) { viewMonth = b.dataset.ym; renderHome(); }
});

// ===== حركة جديدة =====
function fillCats() {
  const kind = document.querySelector('input[name="kind"]:checked').value;
  $("tx-cat").innerHTML = CATS[kind].map((c) => `<option>${c}</option>`).join("");
}
document.querySelectorAll('input[name="kind"]').forEach((r) => r.addEventListener("change", fillCats));
function addTx(t) { db.tx.push({ id: uid(), note: "", date: today(), account: "cash", ...t }); }
$("tx-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const amount = Number($("tx-amount").value);
  if (!(amount > 0)) return;
  addTx({
    kind: document.querySelector('input[name="kind"]:checked').value,
    account: document.querySelector('input[name="account"]:checked').value,
    amount,
    cat: $("tx-cat").value,
    note: $("tx-note").value.trim(),
    date: $("tx-date").value || today(),
  });
  save();
  $("tx-amount").value = "";
  $("tx-note").value = "";
  // نرجعوا لـ«مصروف»، لأنه اللي يتسجل أكثر حاجة
  $("k-out").checked = true;
  viewMonth = thisMonth();
  show("home");
});

// ===== السلف =====
function renderLoans() {
  const open = db.loans.filter((l) => !l.done);
  const lent = open.filter((l) => l.dir === "lent").reduce((s, l) => s + l.amount, 0);
  const borrowed = open.filter((l) => l.dir === "borrowed").reduce((s, l) => s + l.amount, 0);
  $("loan-sum").innerHTML = `
    <div class="tile"><p class="k">ليك عند الناس</p><p class="v in">${money(lent)}</p></div>
    <div class="tile"><p class="k">عليك للناس</p><p class="v out">${money(borrowed)}</p></div>`;
  const list = [...db.loans].sort((a, b) => Number(a.done) - Number(b.done));
  $("loans").innerHTML = list.map((l) => `
    <li class="item${l.done ? " done" : ""}">
      <div class="main">
        <p class="t">${esc(l.person)}</p>
        <p class="s">${l.dir === "lent" ? "سلّفته" : "تسلّفت منه"}${l.due ? " · يرجعها " + l.due : ""}${l.done ? " · رجعت" : ""}</p>
      </div>
      <span class="amt ${l.dir === "lent" ? "in" : "out"}">${money(l.amount)}</span>
      <button class="mini" type="button" data-loan="${l.id}">${l.done ? "رجّعها" : "رجعت"}</button>
    </li>`).join("");
}
$("loan-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const amount = Number($("loan-amount").value);
  const person = $("loan-person").value.trim();
  if (!(amount > 0) || !person) return;
  db.loans.push({ id: uid(), dir: document.querySelector('input[name="dir"]:checked').value, person, amount, due: $("loan-due").value, done: false });
  save();
  e.target.reset();
  renderLoans();
});
$("loans").addEventListener("click", (e) => {
  const id = e.target.dataset.loan;
  if (!id) return;
  const l = db.loans.find((x) => x.id === id);
  l.done = !l.done;
  save();
  renderLoans();
});

// ===== التقويم: ملف .ics فيه تذكير يتعاود، والموبايل هو اللي ينبه =====
function downloadIcs(name, lines) {
  const stamp = new Date().toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
  const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Tazdani//AR", "BEGIN:VEVENT",
    "UID:" + uid() + "@tazdani", "DTSTAMP:" + stamp, ...lines,
    "BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:" + name, "TRIGGER:-PT0M", "END:VALARM",
    "END:VEVENT", "END:VCALENDAR"].join("\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
  a.download = "tazdani.ics";
  a.click();
}
/** أول تاريخ جاي (من اليوم) لليوم هذا من الشهر، بصيغة التقويم 20261101T100000 */
function nextMonthDay(day, fromYm) {
  let ym = fromYm && fromYm > thisMonth() ? fromYm : thisMonth();
  if (ym === thisMonth() && new Date().getDate() > day) ym = addMonths(ym, 1);
  return ym.replace("-", "") + pad(day) + "T100000";
}

// ===== الجمعية =====
function renderJams() {
  const now = thisMonth();
  $("jams").innerHTML = db.jams.map((j) => {
    const months = Array.from({ length: j.members }, (_, i) => addMonths(j.start, i));
    const myMonth = months[j.turn - 1];
    const paidCount = months.filter((m) => j.paid[m]).length;
    const idx = months.indexOf(now);
    const status = idx === -1 ? (now < j.start ? "لسا ما بدتش" : "خلصت") : `الشهر ${idx + 1} من ${j.members}`;
    return `
      <article class="jam">
        <div class="jam-head">
          <p class="t">${esc(j.name)}</p>
          <span class="hint">${status}</span>
        </div>
        <p class="s hint">تدفع ${money(j.amount)} يوم ${j.day || 1} كل شهر · دورك: ${monthName(myMonth)} وتاخذ ${money(j.amount * j.members)}</p>
        <p class="s hint">دفعت ${paidCount} من ${j.members} شهر. اضغط على الشهر لما تدفع، وتتسجل في المصاريف وحدها.</p>
        <div class="months">
          ${months.map((m) => `<button type="button" class="mo${j.paid[m] ? " paid" : ""}${m === myMonth ? " mine" : ""}${m === now ? " now" : ""}" data-jam="${j.id}" data-m="${m}" aria-pressed="${Boolean(j.paid[m])}">${MONTHS[Number(m.slice(5)) - 1]}<br><span class="num">${m.slice(0, 4)}</span></button>`).join("")}
        </div>
        <div class="row">
          <button class="mini" type="button" data-ics-jam="${j.id}">زيده للتقويم</button>
          <button class="mini" type="button" data-del-jam="${j.id}">امسح الجمعية</button>
        </div>
      </article>`;
  }).join("") || '<p class="empty">ما عندكش جمعية مسجلة.</p>';
}
$("jam-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const members = Number($("jam-members").value);
  const turn = Math.min(Number($("jam-turn").value), members);
  const day = Math.min(28, Math.max(1, Number($("jam-day").value) || 1));
  db.jams.push({ id: uid(), name: $("jam-name").value.trim(), amount: Number($("jam-amount").value), members, start: $("jam-start").value, turn, day, paid: {} });
  save();
  e.target.reset();
  e.target.closest("details").open = false;
  renderJams();
});
$("jams").addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  if (b.dataset.jam) {
    const j = db.jams.find((x) => x.id === b.dataset.jam);
    const m = b.dataset.m;
    j.paid[m] = !j.paid[m];
    // الدفعة تتسجل مصروف (والرجوع يمسحها)، باش التقرير الشهري يكون صحيح
    const tag = `jam:${j.id}:${m}`;
    if (j.paid[m]) addTx({ kind: "out", amount: j.amount, cat: "جمعية", note: j.name, date: m === thisMonth() ? today() : m + "-" + pad(j.day || 1), tag });
    else db.tx = db.tx.filter((x) => x.tag !== tag);
  } else if (b.dataset.icsJam) {
    const j = db.jams.find((x) => x.id === b.dataset.icsJam);
    const end = addMonths(j.start, j.members - 1);
    downloadIcs(`دفعة ${j.name}`, [
      "SUMMARY:دفعة " + j.name + " (" + fmt(j.amount) + " د.ل)",
      "DTSTART:" + nextMonthDay(j.day || 1, j.start),
      "RRULE:FREQ=MONTHLY;UNTIL=" + end.replace("-", "") + "28T235959",
    ]);
    return;
  } else if (b.dataset.delJam) {
    if (b.dataset.confirm !== "1") { b.dataset.confirm = "1"; b.textContent = "متأكد؟ اضغط مرة ثانية"; return; }
    db.jams = db.jams.filter((x) => x.id !== b.dataset.delJam);
  } else return;
  save();
  renderJams();
});

// ===== الصدقة =====
function renderSadaqa() {
  $("sadaqa").innerHTML = db.sadaqa.map((s) => {
    const key = s.freq === "weekly" ? fridayKey() : thisMonth();
    const done = Boolean(s.done[key]);
    const count = Object.keys(s.done).length;
    return `
      <article class="jam">
        <div class="jam-head">
          <p class="t">${esc(s.name)}</p>
          <span class="hint">${s.freq === "weekly" ? "كل جمعة" : "يوم " + s.day + " كل شهر"}</span>
        </div>
        <p class="s hint">${money(s.amount)} · تصدقت ${count} مرة</p>
        <div class="row">
          <button class="mini${done ? " on" : ""}" type="button" data-sad="${s.id}">${done ? (s.freq === "weekly" ? "تصدقت الجمعة هذي ✓" : "تصدقت الشهر هذا ✓") : "تصدقت"}</button>
          <button class="mini" type="button" data-ics-sad="${s.id}">زيده للتقويم</button>
          <button class="mini" type="button" data-del-sad="${s.id}">امسح</button>
        </div>
      </article>`;
  }).join("") || '<p class="empty">ما عندكش صدقة ثابتة مسجلة.</p>';
}
document.querySelectorAll('input[name="sfreq"]').forEach((r) =>
  r.addEventListener("change", () => ($("sad-day-wrap").hidden = !$("sf-month").checked)));
$("sad-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const freq = document.querySelector('input[name="sfreq"]:checked').value;
  db.sadaqa.push({ id: uid(), name: $("sad-name").value.trim(), amount: Number($("sad-amount").value) || 0, freq, day: Math.min(28, Math.max(1, Number($("sad-day").value) || 1)), done: {} });
  save();
  e.target.reset();
  $("sad-day-wrap").hidden = true;
  e.target.closest("details").open = false;
  renderSadaqa();
});
$("sadaqa").addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  if (b.dataset.sad) {
    const s = db.sadaqa.find((x) => x.id === b.dataset.sad);
    const key = s.freq === "weekly" ? fridayKey() : thisMonth();
    const tag = `sad:${s.id}:${key}`;
    if (s.done[key]) { delete s.done[key]; db.tx = db.tx.filter((x) => x.tag !== tag); }
    else { s.done[key] = true; if (s.amount) addTx({ kind: "out", amount: s.amount, cat: "صدقة", note: s.name, tag }); }
  } else if (b.dataset.icsSad) {
    const s = db.sadaqa.find((x) => x.id === b.dataset.icsSad);
    const rule = s.freq === "weekly"
      ? ["DTSTART:" + fridayKey().replace(/-/g, "") + "T100000", "RRULE:FREQ=WEEKLY;BYDAY=FR"]
      : ["DTSTART:" + nextMonthDay(s.day), "RRULE:FREQ=MONTHLY"];
    downloadIcs(s.name, ["SUMMARY:" + s.name + (s.amount ? " (" + fmt(s.amount) + " د.ل)" : ""), ...rule]);
    return;
  } else if (b.dataset.delSad) {
    if (b.dataset.confirm !== "1") { b.dataset.confirm = "1"; b.textContent = "متأكد؟"; return; }
    db.sadaqa = db.sadaqa.filter((x) => x.id !== b.dataset.delSad);
  } else return;
  save();
  renderSadaqa();
});

// ===== مسح حركة (ضغطتين، باش ما تنمسحش بالغلط) =====
$("recent").addEventListener("click", (e) => {
  const b = e.target.closest("[data-del-tx]");
  if (!b) return;
  if (b.dataset.confirm !== "1") { b.dataset.confirm = "1"; b.textContent = "متأكد؟"; return; }
  db.tx = db.tx.filter((x) => x.id !== b.dataset.delTx);
  save();
  renderHome();
});

// ===== العملات والذهب =====
function renderRatesBox() {
  const w = db.world;
  const usd = db.rates.usd;
  let html = usd
    ? `<p class="k">بسعر الدولار اللي كتبته (${fmt(usd)} د.ل${db.rates.usdAt ? "، يوم " + esc(db.rates.usdAt) : ""})</p>
       <p>يورو <b class="num">${fmt(rate("eur"))}</b> · جرام ذهب ${db.hold.karat} <b class="num">${fmt(rate("gold"))}</b> د.ل</p>`
    : `<p class="k">اكتب سعر الدولار اليوم تحت، واليورو والذهب يتحسبوا وحدهم.</p>`;
  if (!w) html += `<p class="k">الأسعار العالمية تجي أول ما يكون فيه نت.</p>`;
  $("rates-box").innerHTML = html;
  // نوريوا الحساب الأوتوماتيكي في الخانات الاختيارية، باش يعرف شن يطلع لو خلاها فاضية
  $("r-eur").placeholder = usd && w ? fmt(usd * w.eurUsd) : "";
  $("r-gold").placeholder = usd && w ? fmt((w.gold24Usd * usd * db.hold.karat) / 24) : "";
}
function fillHold() {
  $("h-usd").value = db.hold.usd || "";
  $("h-eur").value = db.hold.eur || "";
  $("h-gold").value = db.hold.gold || "";
  $("h-karat").value = String(db.hold.karat);
  $("r-usd").value = db.rates.usd || "";
  $("r-eur").value = db.rates.eur || "";
  $("r-gold").value = db.rates.gold || "";
  renderRatesBox();
}
$("hold-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const n = (id) => Math.max(0, Number($(id).value) || 0);
  db.hold = { usd: n("h-usd"), eur: n("h-eur"), gold: n("h-gold"), karat: Number($("h-karat").value) };
  if (n("r-usd") !== db.rates.usd) setUsd(n("r-usd"));
  db.rates.eur = n("r-eur");
  db.rates.gold = n("r-gold");
  save();
  show("home");
});
$("usd-quick").addEventListener("submit", (e) => {
  e.preventDefault();
  setUsd($("q-usd").value);
  renderHome();
});

// ===== النسخة الاحتياطية =====
$("export").addEventListener("click", () => {
  const blob = new Blob([JSON.stringify(db, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `tazdani-${today()}.json`;
  a.click();
  $("backup-msg").textContent = "نزلت النسخة. خليها في مكان آمن.";
});
$("import").addEventListener("change", async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  try {
    const data = JSON.parse(await file.text());
    if (!Array.isArray(data.tx)) throw new Error("bad");
    db = { ...empty(), ...data, hold: { ...empty().hold, ...data.hold } };
    save();
    renderAll();
    $("backup-msg").textContent = "رجعت النسخة.";
  } catch {
    $("backup-msg").textContent = "الملف هذا مش نسخة من تزداني.";
  }
  e.target.value = "";
});
$("wipe").addEventListener("click", (e) => {
  const b = e.currentTarget;
  if (b.dataset.confirm !== "1") { b.dataset.confirm = "1"; b.textContent = "متأكد؟ كل شي يمشي. اضغط مرة ثانية"; return; }
  db = empty();
  save();
  b.dataset.confirm = "";
  b.textContent = "امسح كل شي";
  renderAll();
  show("home");
});

// ===== التنقل بين الأقسام =====
function show(name) {
  document.querySelectorAll(".view").forEach((v) => (v.hidden = v.id !== "view-" + name));
  document.querySelectorAll(".tabs button").forEach((b) => {
    if (b.dataset.view === name) b.setAttribute("aria-current", "page");
    else b.removeAttribute("aria-current");
  });
  if (name === "home") renderHome();
  if (name === "loans") renderLoans();
  if (name === "jam") { renderJams(); renderSadaqa(); }
  if (name === "more") fillHold();
  if (name === "add") { $("tx-date").value = today(); fillCats(); }
  scrollTo(0, 0);
}
document.querySelector(".tabs").addEventListener("click", (e) => {
  const b = e.target.closest("button[data-view]");
  if (b) show(b.dataset.view);
});

function renderAll() { renderHome(); renderLoans(); renderJams(); renderSadaqa(); fillHold(); }

$("storage-warn").hidden = storageOk;
fillCats();
renderAll();
refreshRates();

// يخدم بلا نت بعد أول فتحة
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
