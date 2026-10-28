import { shortTitle } from "./templates.js";

// الإدارة: نجيبوا الطلبات من /api/admin/orders، ونفعّلوا ولا نرفضوا.
// قبل ما نضغط «تأكيد»: نشوفوا في الموبايل إن الرصيد وصل من الرقم المكتوب وبنفس المبلغ.
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const NET = { libyana: "ليبيانا", madar: "المدار" };
const ST = { pending: "قيد التأكيد", active: "مفعّلة", rejected: "مرفوضة" };
let key = "";
let orders = [];
try { key = localStorage.getItem("kl-admin") || ""; } catch { /* عادي */ }

const api = (path, opts = {}) =>
  fetch(path, { ...opts, headers: { authorization: `Bearer ${key}`, "content-type": "application/json", ...(opts.headers || {}) } });

function draw() {
  const only = document.querySelector('[name="st"]:checked')?.value !== "all";
  const list = orders.filter((o) => !only || o.status === "pending");
  $("#msg").textContent = list.length ? "" : "ما فيش طلبات هني.";
  $("#list").innerHTML = list
    .map((o) => {
      const c = o.content;
      const time = new Date(o.createdAt).toLocaleString("ar-LY-u-nu-latn", { dateStyle: "short", timeStyle: "short", timeZone: "Africa/Tripoli" });
      const page = `${location.origin}/order?o=${o.token}`;
      return `
      <li class="admin-item">
        <div class="row"><b>${esc(shortTitle(c))}</b><span class="hint">${esc(c.host || "")}</span><span class="pill ${o.status}">${ST[o.status]}</span></div>
        <div class="meta">
          <span><span class="num">${o.price}</span> د.ل</span><span>${NET[o.network] || ""}</span>
          <span class="num">${esc(o.payer)}</span><span>${time}</span><span>${esc(o.template)}</span>${c.guestsOn ? `<span>${(c.guests || []).length} معزوم باسمه</span>` : ""}${o.music ? "<span>فيها أغنية مرفوعة</span>" : ""}
        </div>
        ${o.status === "active"
          ? `<div class="row"><a class="btn small ghost" href="/i/${o.slug}" target="_blank" rel="noopener">/i/${esc(o.slug)}</a><button class="btn small ghost" type="button" data-copy="${page}">انسخ رابط صفحة الطلب</button></div>`
          : `<div class="row">
              <input type="text" value="${esc(o.wantedSlug || "")}" placeholder="اسم الرابط (اختياري)" data-slug="${o.token}">
              <button class="btn small" type="button" data-act="activate" data-t="${o.token}">تأكيد، الرصيد وصل</button>
              ${o.status === "pending" ? `<button class="btn small ghost" type="button" data-act="reject" data-t="${o.token}">ما وصلش</button>` : ""}
            </div>`}
      </li>`;
    })
    .join("");
}

async function load() {
  const r = await api("/api/admin/orders").catch(() => null);
  // كل سبب برسالته، باش نعرفوا نصلحوه وين
  const data = r ? await r.clone().json().catch(() => ({})) : {};
  const problem = !r
    ? "ما وصلناش للسيرفر. تأكد من الإنترنت وجرب مرة ثانية."
    : data.error === "admin_key_missing"
      ? "ADMIN_KEY مش واصل للـWorker. نحطوه في Worker كروتلاين: Settings ← Variables and Secrets (مش في إعدادات الـBuild)، ونوعه Secret."
      : data.error === "not_ready"
        ? "الـKV متاع الطلبات مش مربوط بالـWorker."
        : r.status === 401
          ? "المفتاح غلط. ننسخوه من غير مسافات قبله ولا بعده."
          : !r.ok
            ? `فيه مشكلة في السيرفر (${r.status}).`
            : "";
  if (problem) {
    $("#msg").textContent = problem;
    $("#key-form").hidden = false;
    return;
  }
  orders = await r.json();
  $("#key-form").hidden = true;
  $("#filter").hidden = false;
  draw();
}

$("#key-form").addEventListener("submit", (e) => {
  e.preventDefault();
  key = e.target.elements.key.value.trim();
  try { localStorage.setItem("kl-admin", key); } catch { /* عادي */ }
  load();
});
$("#filter").addEventListener("change", draw);
$("#list").addEventListener("click", async (e) => {
  const cp = e.target.closest("[data-copy]");
  if (cp) return navigator.clipboard?.writeText(cp.dataset.copy).then(() => (cp.textContent = "تنسخ"));
  const b = e.target.closest("[data-act]");
  if (!b) return;
  if (b.dataset.act === "reject" && !confirm("متأكد إن الرصيد ما وصلش؟")) return;
  b.disabled = true;
  const slug = document.querySelector(`[data-slug="${b.dataset.t}"]`)?.value.trim().toLowerCase() || "";
  const r = await api(`/api/admin/orders/${b.dataset.t}`, { method: "POST", body: JSON.stringify({ action: b.dataset.act, slug }) }).catch(() => null);
  if (!r || !r.ok) { b.disabled = false; $("#msg").textContent = "ما تمش. جرب مرة ثانية."; return; }
  load();
});

if (key) load();
