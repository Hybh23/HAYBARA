// صفحة الطلب: نجيبوا حالة الطلب من /api/orders/<token> ونرسموا الصفحة على حسبها.
import { shortTitle } from "./templates.js";
const q = new URLSearchParams(location.search);
const token = q.get("o") || "";
const box = document.getElementById("order");
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
let poll;

const copyRow = (id, value) =>
  `<div class="copy-row"><input type="text" id="${id}" value="${esc(value)}" readonly><button class="btn small ghost" type="button" data-copy="${id}">انسخ</button></div>`;

function pending(o) {
  return `
    <section class="status pending">
      <h1>استلمنا طلبك</h1>
      <p>نتأكدوا إن <b><span class="num">${o.price}</span> د.ل</b> وصلت، وبعدها يطلع رابط الدعوة هني. الصفحة تتحدث وحدها.</p>
      <p class="hint">تقدر تعدل لين يتأكد الدفع. بعدها الدعوة تتقفل.</p>
      ${o.content.music === "upload" && !o.hasMusic ? `<p class="msg err">الأغنية ما وصلتش. افتح «عدّل الدعوة» وارفعها مرة ثانية قبل التأكيد.</p>` : ""}
    </section>
    <section class="panel">
      <h2>احفظ رابط الصفحة هذي</h2>
      <p class="hint">هو اللي ترجع بيه. ما فيش حساب ولا كلمة سر.</p>
      ${copyRow("self", location.href)}
    </section>
    <a class="btn ghost" href="/edit?o=${token}">عدّل الدعوة قبل التأكيد</a>`;
}

function active(o) {
  const link = `${location.origin}/i/${o.slug}`;
  const c = o.content;
  const msgFor = (name, url) =>
    `https://wa.me/?text=${encodeURIComponent(`السلام عليكم${name ? ` ${name}` : ""}، يسعدنا تشريفكم في ${shortTitle(c)}. الدعوة هني: ${url}`)}`;
  const guests = o.guests || [];
  return `
    <section class="status active">
      <h1>دعوتك جاهزة</h1>
      <p>${guests.length ? "كل معزوم عنده رابط فيه اسمه. اضغط «ابعت» جنب كل اسم." : "هذا رابطها، ابعته للمعازيم."}</p>
      ${copyRow("link", link)}
      <div class="row" style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">
        <a class="btn small" href="${link}" target="_blank" rel="noopener">افتح الدعوة</a>
        ${guests.length ? "" : `<a class="btn small ghost" href="${msgFor("", link)}" target="_blank" rel="noopener">ابعت على واتساب</a>`}
      </div>
      <p class="hint" style="margin-top:10px">الدعوة تأكدت وتقفلت، ما عادش تتعدل.</p>
    </section>
    ${guests.length ? `
    <section class="panel">
      <h2>المعازيم (<span class="num">${guests.length}</span>)</h2>
      <ul class="guests" id="guests">
        ${guests.map((g) => `<li data-code="${g.code}"><span>${esc(g.name)}</span><a class="btn small" data-name="${g.code}" href="${msgFor(g.name, `${link}/${g.code}`)}" target="_blank" rel="noopener">ابعت</a></li>`).join("")}
      </ul>
    </section>` : ""}
    ${c.wishes !== false ? `<section class="panel" id="wishes-panel" hidden>
      <h2>التهاني</h2>
      <p class="hint">اللي كتبوه المعازيم في دعوتك. تقدر تمسح أي وحدة.</p>
      <ul class="guests" id="wish-list"></ul>
    </section>` : ""}
    <section class="panel">
      <h2>احفظ رابط الصفحة هذي</h2>
      <p class="hint">منها تبعت للمعازيم. ما فيش حساب ولا كلمة سر.</p>
      ${copyRow("self", location.href)}
    </section>`;
}

// نعلموا على اللي بعتناله باش ما نعاودوش (في الجهاز هذا بس)
function markSent() {
  const key = `kl-sent-${token}`;
  let sent = {};
  try { sent = JSON.parse(localStorage.getItem(key) || "{}"); } catch { /* عادي */ }
  const paint = () =>
    document.querySelectorAll("#guests li").forEach((li) => {
      const on = Boolean(sent[li.dataset.code]);
      li.classList.toggle("sent", on);
      li.querySelector("a").textContent = on ? "تبعتت" : "ابعت";
    });
  document.getElementById("guests")?.addEventListener("click", (e) => {
    const a = e.target.closest("[data-name]");
    if (!a) return;
    sent[a.dataset.name] = 1;
    try { localStorage.setItem(key, JSON.stringify(sent)); } catch { /* عادي */ }
    setTimeout(paint, 300);
  });
  paint();
}

// التهاني: نجيبوهم، وكل وحدة بزر «امسح»
function paintWishes(list) {
  const panel = document.getElementById("wishes-panel");
  if (!panel) return;
  panel.hidden = !list.length;
  document.getElementById("wish-list").innerHTML = list
    .map((w) => `<li><span><b>${esc(w.name)}</b>: ${esc(w.text)}</span><button class="btn small ghost" type="button" data-wish="${esc(w.id)}">امسح</button></li>`)
    .join("");
}
async function loadWishes() {
  const r = await fetch(`/api/orders/${token}/wishes`).catch(() => null);
  if (r && r.ok) paintWishes((await r.json()).wishes || []);
}
box.addEventListener("click", async (e) => {
  const b = e.target.closest("[data-wish]");
  if (!b || !confirm("نمسحوا التهنئة هذي؟")) return;
  const r = await fetch(`/api/orders/${token}/wishes`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ remove: b.dataset.wish }) }).catch(() => null);
  if (r && r.ok) paintWishes((await r.json()).wishes || []);
});

async function load() {
  const r = /^[a-z0-9]{24}$/.test(token) ? await fetch(`/api/orders/${token}`).catch(() => null) : null;
  if (!r || !r.ok) {
    box.innerHTML = `<section class="status rejected"><h1>ما لقيناش الطلب</h1><p>تأكد من الرابط. الطلب اللي ما يتأكدش في أسبوعين يتمسح.</p></section>`;
    return;
  }
  const o = await r.json();
  if (o.status === "active") {
    clearInterval(poll);
    box.innerHTML = active(o);
    markSent();
    loadWishes();
  } else if (o.status === "rejected") {
    clearInterval(poll);
    box.innerHTML = `<section class="status rejected"><h1>ما وصلناش التحويل</h1><p>لو حوّلت فعلاً، كلمنا وابعتلنا الرقم اللي حوّلت منه.</p></section>`;
  } else if (!box.querySelector(".pending")) {
    box.innerHTML = pending(o);
  }
}

box.addEventListener("click", (e) => {
  const b = e.target.closest("[data-copy]");
  if (!b) return;
  const inp = document.getElementById(b.dataset.copy);
  navigator.clipboard?.writeText(inp.value).then(() => (b.textContent = "تنسخ"), () => inp.select());
});

await load();
poll = setInterval(load, 30000);
