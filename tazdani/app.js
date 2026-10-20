// تزداني: كل المنطق هني. البيانات في localStorage تحت مفتاح واحد، وما تطلعش من الموبايل.
// لو زدنا بند مصروف ولا دخل، نزيدوه في CATS تحت.

const KEY = "tazdani:v1";
const CATS = {
  out: ["أكل وبقالة", "بنزينة ومواصلات", "فواتير وشحن", "كراء", "صحة ودوا", "لبس", "عيلة ومناسبات", "قراية", "أخرى"],
  in: ["مرتب", "شغل حر", "هدية", "أخرى"],
};

const empty = () => ({
  tx: [],
  loans: [],
  jams: [],
  hold: { usd: 0, eur: 0, gold: 0 },
  rates: { usd: 0, eur: 0, gold: 0 },
});

// ===== الحفظ =====
let storageOk = true;
function load() {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? { ...empty(), ...JSON.parse(raw) } : empty();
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
const money = (n) => `<span class="num">${fmt(n)}</span> د.ل`;
const today = () => new Date().toISOString().slice(0, 10);
const thisMonth = () => today().slice(0, 7);
const MONTHS = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];
const monthName = (ym) => MONTHS[Number(ym.slice(5, 7)) - 1] + " " + ym.slice(0, 4);
function addMonths(ym, n) {
  const [y, m] = ym.split("-").map(Number);
  const d = new Date(Date.UTC(y, m - 1 + n, 1));
  return d.toISOString().slice(0, 7);
}

// ===== الحسابات =====
function balance(account) {
  return db.tx.filter((t) => t.account === account).reduce((s, t) => s + (t.kind === "in" ? t.amount : -t.amount), 0);
}
function totals() {
  const cash = balance("cash");
  const bank = balance("bank");
  const usd = db.hold.usd * db.rates.usd;
  const eur = db.hold.eur * db.rates.eur;
  const gold = db.hold.gold * db.rates.gold;
  return { cash, bank, usd, eur, gold, all: cash + bank + usd + eur + gold };
}

// ===== الرئيسية =====
function renderHome() {
  const t = totals();
  $("total").innerHTML = money(t.all);
  // لو عنده عملة ولا ذهب من غير سعر، نقولوله
  const missing = (db.hold.usd && !db.rates.usd) || (db.hold.eur && !db.rates.eur) || (db.hold.gold && !db.rates.gold);
  $("total-hint").textContent = missing ? "فيه عملة ولا ذهب من غير سعر، ما تحسبوش. حط السعر في «الذهب»." : "كاش + مصرف + عملات + ذهب";
  const tiles = [
    ["كاش", t.cash],
    ["مصرف", t.bank],
    [`دولار (${fmt(db.hold.usd)})`, t.usd],
    [`ذهب (${fmt(db.hold.gold)} جرام)`, t.gold],
  ];
  if (db.hold.eur) tiles.splice(3, 0, [`يورو (${fmt(db.hold.eur)})`, t.eur]);
  $("tiles").innerHTML = tiles.map(([k, v]) => `<div class="tile"><p class="k">${k}</p><p class="v">${money(v)}</p></div>`).join("");

  const ym = thisMonth();
  const mtx = db.tx.filter((x) => x.date.startsWith(ym));
  const inSum = mtx.filter((x) => x.kind === "in").reduce((s, x) => s + x.amount, 0);
  const outSum = mtx.filter((x) => x.kind === "out").reduce((s, x) => s + x.amount, 0);
  $("month").innerHTML = `
    <div class="tile"><p class="k">دخل</p><p class="v in">${money(inSum)}</p></div>
    <div class="tile"><p class="k">مصاريف</p><p class="v out">${money(outSum)}</p></div>
    <div class="tile"><p class="k">الباقي</p><p class="v">${money(inSum - outSum)}</p></div>`;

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

// ===== حركة جديدة =====
function fillCats() {
  const kind = document.querySelector('input[name="kind"]:checked').value;
  $("tx-cat").innerHTML = CATS[kind].map((c) => `<option>${c}</option>`).join("");
}
document.querySelectorAll('input[name="kind"]').forEach((r) => r.addEventListener("change", fillCats));
$("tx-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const amount = Number($("tx-amount").value);
  if (!(amount > 0)) return;
  db.tx.push({
    id: uid(),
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
        <p class="s hint">تدفع ${money(j.amount)} كل شهر · دورك: ${monthName(myMonth)} وتاخذ ${money(j.amount * j.members)}</p>
        <p class="s hint">دفعت ${paidCount} من ${j.members} شهر. اضغط على الشهر لما تدفع.</p>
        <div class="months">
          ${months.map((m) => `<button type="button" class="mo${j.paid[m] ? " paid" : ""}${m === myMonth ? " mine" : ""}${m === now ? " now" : ""}" data-jam="${j.id}" data-m="${m}" aria-pressed="${Boolean(j.paid[m])}">${MONTHS[Number(m.slice(5)) - 1]}<br><span class="num">${m.slice(0, 4)}</span></button>`).join("")}
        </div>
        <div class="row"><button class="mini" type="button" data-del-jam="${j.id}">امسح الجمعية</button></div>
      </article>`;
  }).join("") || '<p class="empty">ما عندكش جمعية مسجلة.</p>';
}
$("jam-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const members = Number($("jam-members").value);
  const turn = Math.min(Number($("jam-turn").value), members);
  db.jams.push({ id: uid(), name: $("jam-name").value.trim(), amount: Number($("jam-amount").value), members, start: $("jam-start").value, turn, paid: {} });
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
    j.paid[b.dataset.m] = !j.paid[b.dataset.m];
  } else if (b.dataset.delJam) {
    if (b.dataset.confirm !== "1") { b.dataset.confirm = "1"; b.textContent = "متأكد؟ اضغط مرة ثانية"; return; }
    db.jams = db.jams.filter((x) => x.id !== b.dataset.delJam);
  } else return;
  save();
  renderJams();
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
function fillHold() {
  $("h-usd").value = db.hold.usd || ""; $("r-usd").value = db.rates.usd || "";
  $("h-eur").value = db.hold.eur || ""; $("r-eur").value = db.rates.eur || "";
  $("h-gold").value = db.hold.gold || ""; $("r-gold").value = db.rates.gold || "";
}
$("hold-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const n = (id) => Math.max(0, Number($(id).value) || 0);
  db.hold = { usd: n("h-usd"), eur: n("h-eur"), gold: n("h-gold") };
  db.rates = { usd: n("r-usd"), eur: n("r-eur"), gold: n("r-gold") };
  save();
  show("home");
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
    db = { ...empty(), ...data };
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
  document.querySelectorAll(".tabs button").forEach((b) => b.toggleAttribute("aria-current", b.dataset.view === name));
  document.querySelectorAll(".tabs button[aria-current]").forEach((b) => b.setAttribute("aria-current", "page"));
  if (name === "home") renderHome();
  if (name === "loans") renderLoans();
  if (name === "jam") renderJams();
  if (name === "more") fillHold();
  if (name === "add") { $("tx-date").value = today(); fillCats(); }
  scrollTo(0, 0);
}
document.querySelector(".tabs").addEventListener("click", (e) => {
  const b = e.target.closest("button[data-view]");
  if (b) show(b.dataset.view);
});

function renderAll() { renderHome(); renderLoans(); renderJams(); fillHold(); }

$("storage-warn").hidden = storageOk;
fillCats();
renderAll();

// يخدم بلا نت بعد أول فتحة
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
