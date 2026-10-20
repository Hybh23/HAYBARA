// بابلاين: نقروا data/services.csv، ونعرضوا الكروت، ونخدموا البحث والفلتر.
// من غير مكتبات. لو زدنا قسم جديد، نزيدوه في CATEGORIES تحت وفي عمود category في الجدول.

// الأقسام بالترتيب اللي تطلع بيه. المفتاح هو اللي نكتبوه في عمود category
const CATEGORIES = {
  gov: "خدمات حكومية",
  money: "مصارف ودفع",
  telecom: "اتصالات وإنترنت",
  energy: "كهرباء ونفط",
  education: "تعليم",
  health: "صحة",
  travel: "سفر ومواصلات",
  shopping: "تسوق",
  food: "أكل وتوصيل",
  jobs: "شغل",
  news: "أخبار",
};

const TYPES = { website: "موقع", app: "تطبيق", both: "موقع وتطبيق" };

// ?draft في الرابط = نشوفوا حتى اللي لسا ما تحققناش منه (للمراجعة بس)
const DRAFT = new URLSearchParams(location.search).has("draft");

const state = { q: "", cat: "all", type: "all" };
let items = [];

/** CSV بسيط: يفهم الخانات اللي بين "..." واللي فيها فواصل */
function parseCSV(text) {
  const rows = [];
  let row = [], cell = "", quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') quoted = false;
      else cell += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") { row.push(cell); cell = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(cell); rows.push(row); row = []; cell = "";
    } else cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  const [head, ...body] = rows.filter((r) => r.some((x) => x.trim()));
  return body.map((r) => Object.fromEntries(head.map((h, i) => [h.trim(), (r[i] || "").trim()])));
}

/** نوحدوا الحروف باش البحث يلقى «أحوال» حتى لو كتبوا «احوال»، و«مكتبة» لو كتبوا «مكتبه» */
function norm(s) {
  return s
    .toLowerCase()
    .replace(/[ً-ْـ]/g, "") // التشكيل والتطويل
    .replace(/[أإآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي");
}

const $ = (id) => document.getElementById(id);
const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

function isApp(it) { return it.type === "app" || it.type === "both"; }
function isSite(it) { return it.type === "website" || it.type === "both"; }

function card(it) {
  const verified = Boolean(it.verified_on);
  const links = [];
  if (it.website) links.push(`<a class="main" href="${esc(it.website)}" target="_blank" rel="noopener">افتح الموقع</a>`);
  if (it.android) links.push(`<a href="${esc(it.android)}" target="_blank" rel="noopener">Google Play</a>`);
  if (it.ios) links.push(`<a href="${esc(it.ios)}" target="_blank" rel="noopener">App Store</a>`);
  return `
    <article class="card${verified ? "" : " unverified"}">
      <div class="card-head">
        <h3>${esc(it.name)}</h3>
      </div>
      <div class="meta">
        ${it.official === "نعم" ? '<span class="tag official">رسمي</span>' : ""}
        <span class="tag">${esc(CATEGORIES[it.category] || it.category)}</span>
        <span class="tag">${esc(TYPES[it.type] || "")}</span>
      </div>
      <p class="desc">${esc(it.description)}</p>
      <div class="links">${links.join("") || '<span class="checked">الرابط لسا ما جبناهش</span>'}</div>
      <p class="checked">${verified ? "آخر تحقق: " + esc(it.verified_on) : "لسا ما تحققناش منه"} · <button type="button" class="report" data-report="${esc(it.id)}" data-name="${esc(it.name)}">الرابط غلط؟</button></p>
    </article>`;
}

function render() {
  const q = norm(state.q.trim());
  const shown = items.filter((it) =>
    (state.cat === "all" || it.category === state.cat) &&
    (state.type === "all" || (state.type === "app" ? isApp(it) : isSite(it))) &&
    (!q || norm(`${it.name} ${it.description} ${CATEGORIES[it.category] || ""}`).includes(q))
  );
  $("list").innerHTML = shown.map(card).join("");
  $("empty").hidden = shown.length > 0;
  // لو الدليل كله فاضي (لسا ما تحققناش من حتى رابط)، نقولوها بصراحة بدل «ما لقيناش»
  if (items.length === 0) $("empty").textContent = "قاعدين نتحققوا من أول الروابط واحد واحد. قريب.";
  $("count").textContent = `${shown.length} من ${items.length}`;
}

function renderCats() {
  // نعرضوا بس الأقسام اللي فيها حاجة
  const used = Object.keys(CATEGORIES).filter((k) => items.some((it) => it.category === k));
  $("cats").innerHTML = [["all", "الكل"], ...used.map((k) => [k, CATEGORIES[k]])]
    .map(([k, label]) => `<button type="button" data-cat="${k}" aria-pressed="${k === state.cat}">${label}</button>`)
    .join("");
}

$("cats").addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  state.cat = b.dataset.cat;
  $("cats").querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b));
  render();
});

$("types").addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  state.type = b.dataset.type;
  $("types").querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b));
  render();
});

$("q").addEventListener("input", (e) => { state.q = e.target.value; render(); });

// ===== نموذج «زيد موقعك» و«الرابط غلط؟» (يبعت لـ/api/submit في worker.js) =====
$("f-category").innerHTML = Object.entries(CATEGORIES).map(([k, v]) => `<option value="${k}">${v}</option>`).join("");

function setKind(kind) {
  const report = kind === "report";
  $(report ? "kind-report" : "kind-add").checked = true;
  // في «رابط غلط» ما نحتاجوش القسم والنوع وروابط التطبيق
  $("f-meta").hidden = report;
  $("f-apps").hidden = report;
  $("f-owner-wrap").hidden = report;
  $("f-desc-label").firstChild.textContent = report ? "شن الغلط؟ (والرابط الصح لو تعرفه)" : "شن تدير بيه؟ (سطر واحد)";
  $("add-title").textContent = report ? "لقيت رابط غلط؟" : "عندك موقع ولا تطبيق ليبي؟";
  if (!report) $("f-about").value = "";
}
document.querySelectorAll('input[name="kind"]').forEach((r) => r.addEventListener("change", () => setKind(r.value)));

$("list").addEventListener("click", (e) => {
  const b = e.target.closest("[data-report]");
  if (!b) return;
  setKind("report");
  $("f-about").value = b.dataset.report;
  $("f-name").value = b.dataset.name;
  $("add").scrollIntoView({ behavior: "smooth" });
  $("f-description").focus({ preventScroll: true });
});

const ERRORS = {
  name_required: "اكتب الاسم.",
  link_required: "حط رابط واحد على الأقل (موقع ولا تطبيق).",
  bad_url: "الرابط لازم يبدا بـ https://",
  too_many: "بعتت برشا في ساعة وحدة. جرب بعد شوية.",
  not_ready: "النموذج قريب يخدم. جرب بعدين.",
};

$("add-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const msg = $("form-msg");
  const v = (id) => $(id).value.trim();
  const body = {
    kind: document.querySelector('input[name="kind"]:checked').value,
    about: v("f-about"),
    name: v("f-name"),
    category: v("f-category"),
    type: v("f-type"),
    website: v("f-website"),
    android: v("f-android"),
    ios: v("f-ios"),
    description: v("f-description"),
    owner: $("f-owner").checked,
    contact: v("f-contact"),
    company: v("f-company"),
  };
  if (!body.name) { msg.textContent = ERRORS.name_required; return; }
  const btn = e.target.querySelector("button[type=submit]");
  btn.disabled = true;
  msg.textContent = "قاعد يتبعت...";
  try {
    const res = await fetch("/api/submit", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || "x");
    e.target.reset();
    setKind("add");
    msg.textContent = body.kind === "report" ? "وصلنا، يعطيك الصحة. نشوفوه ونصلحوه." : "وصلنا، يعطيك الصحة. نراجعوه ونتحققوا منه، ولو تمام ينزل في الدليل.";
  } catch (err) {
    msg.textContent = ERRORS[err.message] || "ما تبعتش. تأكد من النت وجرب مرة ثانية.";
  } finally {
    btn.disabled = false;
  }
});

fetch("data/services.csv")
  .then((r) => r.text())
  .then((text) => {
    const all = parseCSV(text);
    // الزوار يشوفوا بس اللي تحققنا منه. في وضع المراجعة نشوفوا الكل
    items = DRAFT ? all : all.filter((it) => it.verified_on);
    $("draft-note").hidden = !DRAFT;
    renderCats();
    render();
  });
