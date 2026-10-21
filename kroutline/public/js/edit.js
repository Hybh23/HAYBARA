// المحرر: يقرا الخانات ويحطهم في content، يحفظ المسودة في الجهاز، ويبعت المحتوى للمعاينة.
// في آخر خطوة يبعت الطلب للـWorker (POST /api/orders)، ولا يحفظ التعديل (PUT) لو جاي من صفحة طلب.

import { TEMPLATES, findTemplate, sampleContent, EVENT_PRESETS, MUSIC, LIMITS } from "./templates.js";

const q = new URLSearchParams(location.search);
const $ = (s) => document.querySelector(s);
const form = $("#form");
const DRAFT_KEY = "kl-draft";
const orderToken = /^[a-z0-9]{24}$/.test(q.get("o") || "") ? q.get("o") : "";
let order = null; // لو نعدلوا طلب موجود
let content = null;

const blankEvent = () => ({ name: "", date: "", time: "", venue: "", address: "", map: "" });

// ===== منين نبداو =====
async function load() {
  if (orderToken) {
    const r = await fetch(`/api/orders/${orderToken}`).catch(() => null);
    if (!r || !r.ok) {
      $("#mode-note").textContent = "ما لقيناش الطلب هذا. تأكد من الرابط.";
      return null;
    }
    order = await r.json();
    // بعد التأكيد الدعوة تتقفل
    if (order.status !== "pending") {
      $("#mode-note").textContent = "الدعوة هذي تأكدت وتقفلت، ما عادش تتعدل.";
      return null;
    }
    $("#mode-note").textContent = "تعدّل قبل التأكيد. بعد ما يتأكد الدفع الدعوة تتقفل.";
    $("#next").textContent = "احفظ التعديل";
    return order.content;
  }
  let draft = null;
  try { draft = JSON.parse(localStorage.getItem(DRAFT_KEY)); } catch { /* مسودة خربانة: نبداو من جديد */ }
  const tpl = findTemplate(q.get("tpl")) ? q.get("tpl") : draft?.template || "bab";
  if (draft && findTemplate(draft.template)) return { ...draft, template: tpl };
  return sampleContent(tpl);
}

// ===== القوالب =====
function drawPicker() {
  const box = $("#picker");
  box.innerHTML = "";
  for (const t of TEMPLATES) {
    const tooPricey = order && t.price > order.price;
    const label = document.createElement("label");
    label.innerHTML = `
      <input type="radio" name="template" value="${t.id}" ${t.id === content.template ? "checked" : ""} ${tooPricey ? "disabled" : ""}>
      <span class="thumb" ${t.cover ? `style="background-image:url('${t.cover}')"` : ""}>${t.cover ? "" : "هادي"}</span>
      <span>${t.name}</span><span class="hint"><span class="num">${t.price}</span> د.ل</span>`;
    box.append(label);
  }
}

// ===== الليالي =====
function drawEvents() {
  const box = $("#events");
  box.innerHTML = "";
  content.events.forEach((e, i) => {
    const div = document.createElement("div");
    div.className = "ev";
    div.dataset.i = i;
    div.innerHTML = `
      <div class="ev-head"><b>الليلة ${i + 1}</b>${content.events.length > 1 ? '<button class="link-btn" type="button" data-del>شيل</button>' : ""}</div>
      <label class="f">اسم الليلة<input type="text" data-k="name" maxlength="${LIMITS.text}"></label>
      <div class="presets">${EVENT_PRESETS.map((p) => `<button type="button" data-preset="${p}">${p}</button>`).join("")}</div>
      <div class="pair">
        <label class="f">التاريخ<input type="date" data-k="date"></label>
        <label class="f">الوقت<input type="time" data-k="time"></label>
      </div>
      <label class="f">الصالة<input type="text" data-k="venue" maxlength="${LIMITS.text}"></label>
      <label class="f">العنوان<input type="text" data-k="address" maxlength="${LIMITS.text * 2}"></label>
      <label class="f">رابط الخريطة (Google Maps)<input type="url" data-k="map" dir="ltr" placeholder="https://maps.app.goo.gl/..."></label>`;
    div.querySelectorAll("[data-k]").forEach((inp) => (inp.value = e[inp.dataset.k] || ""));
    box.append(div);
  });
  $("#add-event").hidden = content.events.length >= LIMITS.events;
  drawCountdown();
}

function drawCountdown() {
  const sel = $("#countdown");
  sel.innerHTML = content.events.map((e, i) => `<option value="${i}">${e.name || `الليلة ${i + 1}`}</option>`).join("");
  sel.value = String(Math.min(content.countdown, content.events.length - 1));
}

// ===== من المحتوى للخانات ومن الخانات للمحتوى =====
function fill() {
  for (const k of ["bride", "groom", "brideFamily", "groomFamily", "intro", "closing"]) form.elements[k].value = content[k] || "";
  form.elements.verse.checked = Boolean(content.verse);
  form.elements.dua.checked = Boolean(content.dua);
  form.elements.notes.value = (content.notes || []).join("\n");
  form.elements.guestsOn.checked = Boolean(content.guestsOn);
  form.elements.guests.value = (content.guests || []).join("\n");
  drawGuests();
  if (MUSIC.length) {
    $("#music-field").hidden = false;
    form.elements.music.innerHTML = `<option value="">بلا موسيقى</option>` + MUSIC.map((m) => `<option value="${m.id}">${m.name}</option>`).join("");
    form.elements.music.value = content.music || "";
  }
  drawPicker();
  drawEvents();
}

function read() {
  const f = form.elements;
  content = {
    ...content,
    template: f.template.value || content.template,
    bride: f.bride.value.trim(),
    groom: f.groom.value.trim(),
    brideFamily: f.brideFamily.value.trim(),
    groomFamily: f.groomFamily.value.trim(),
    intro: f.intro.value.trim(),
    verse: f.verse.checked,
    dua: f.dua.checked,
    notes: f.notes.value.split("\n").map((s) => s.trim()).filter(Boolean).slice(0, LIMITS.notes),
    closing: f.closing.value.trim(),
    guestsOn: f.guestsOn.checked,
    guests: [...new Set(f.guests.value.split("\n").map((s) => s.trim().slice(0, LIMITS.guest)).filter(Boolean))].slice(0, LIMITS.guests),
    music: MUSIC.length ? f.music.value : "",
    countdown: Number($("#countdown").value) || 0,
    events: [...document.querySelectorAll(".ev")].map((div) => {
      const e = blankEvent();
      div.querySelectorAll("[data-k]").forEach((inp) => (e[inp.dataset.k] = inp.value.trim()));
      return e;
    }),
  };
}

function drawGuests() {
  const on = form.elements.guestsOn.checked;
  $("#guests-box").hidden = !on;
  const n = new Set(form.elements.guests.value.split("\n").map((s) => s.trim()).filter(Boolean)).size;
  $("#guests-count").textContent = n ? `${n} اسم${n > LIMITS.guests ? ` (الحد ${LIMITS.guests})` : ""}` : "";
}

// ===== المعاينة =====
const frames = [$("#frame"), $("#frame-m")];
const post = (fr) => fr.contentWindow?.postMessage({ type: "kl-content", content }, location.origin);
let timer;
function changed() {
  read();
  if (!order) {
    try { localStorage.setItem(DRAFT_KEY, JSON.stringify(content)); } catch { /* الجهاز ما يخليش نحفظوا: نكملوا عادي */ }
  }
  clearTimeout(timer);
  timer = setTimeout(() => frames.forEach((fr) => fr.src && post(fr)), 250);
}
frames.forEach((fr) => fr.addEventListener("load", () => post(fr)));

form.addEventListener("input", (e) => {
  if (e.target.dataset.k === "name") drawCountdown();
  if (e.target.name === "guests" || e.target.name === "guestsOn") drawGuests();
  changed();
});
form.addEventListener("change", changed);
form.addEventListener("click", (e) => {
  const preset = e.target.closest("[data-preset]");
  if (preset) {
    preset.closest(".ev").querySelector('[data-k="name"]').value = preset.dataset.preset;
    read();
    drawCountdown();
    changed();
  }
  if (e.target.closest("[data-del]")) {
    read();
    content.events.splice(Number(e.target.closest(".ev").dataset.i), 1);
    drawEvents();
    changed();
  }
});
$("#add-event").addEventListener("click", () => {
  read();
  content.events.push(blankEvent());
  drawEvents();
  changed();
});

$("#open-preview").addEventListener("click", () => {
  read();
  $("#overlay").hidden = false;
  const fr = $("#frame-m");
  if (!fr.src) fr.src = "/invite?preview=1";
  else post(fr);
});
$("#close-preview").addEventListener("click", () => ($("#overlay").hidden = true));

// ===== خلصت =====
function valid() {
  read();
  const msg = $("#form-msg");
  if (!content.bride || !content.groom) {
    msg.textContent = "نحتاجوا اسم العروس واسم العريس.";
    form.elements[content.bride ? "groom" : "bride"].focus();
    return false;
  }
  if (content.guestsOn && !content.guests.length) {
    msg.textContent = "اخترت كل معزوم باسمه: اكتب الأسماء، ولا شيل العلامة.";
    form.elements.guests.focus();
    return false;
  }
  msg.textContent = "";
  return true;
}

$("#next").addEventListener("click", async () => {
  if (!valid()) return;
  if (order) {
    const r = await fetch(`/api/orders/${orderToken}`, { method: "PUT", headers: { "content-type": "application/json" }, body: JSON.stringify({ content }) }).catch(() => null);
    if (r && r.ok) return (location.href = `/order?o=${orderToken}`);
    $("#form-msg").textContent = "ما تحفظش التعديل. جرب مرة ثانية.";
    return;
  }
  openPay();
});

async function openPay() {
  $("#pay").hidden = false;
  $("#price").textContent = findTemplate(content.template).price;
  const r = await fetch("/api/config").catch(() => null);
  const cfg = r && r.ok ? await r.json() : {};
  const nums = [["ليبيانا", cfg.libyana], ["المدار", cfg.madar]].filter(([, n]) => n);
  $("#pay-open").hidden = !nums.length;
  $("#pay-closed").hidden = Boolean(nums.length);
  $("#numbers").innerHTML = nums
    .map(([name, n]) => `<div class="number"><span>${name}</span><b class="num">${n}</b><button class="btn small ghost" type="button" data-copy="${n}">انسخ</button></div>`)
    .join("");
}
$("#numbers").addEventListener("click", (e) => {
  const b = e.target.closest("[data-copy]");
  if (b) navigator.clipboard?.writeText(b.dataset.copy).then(() => (b.textContent = "تنسخ"));
});
$("#close-pay").addEventListener("click", () => ($("#pay").hidden = true));

$("#pay-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const f = e.target.elements;
  const msg = $("#pay-msg");
  const payer = f.payer.value.replace(/[^\d+]/g, "");
  if (payer.replace("+", "").length < 9) {
    msg.textContent = "اكتب الرقم اللي حوّلت منه كامل.";
    return f.payer.focus();
  }
  const slug = f.slug.value.trim().toLowerCase();
  if (slug && !/^[a-z0-9](?:[a-z0-9-]{1,38}[a-z0-9])$/.test(slug)) {
    msg.textContent = "اسم الرابط: حروف إنجليزية صغيرة وأرقام و- بس.";
    return f.slug.focus();
  }
  $("#send").disabled = true;
  msg.textContent = "";
  const r = await fetch("/api/orders", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ content, payer, network: f.network.value, slug, company: f.company.value }),
  }).catch(() => null);
  const data = r ? await r.json().catch(() => ({})) : {};
  if (!r || !r.ok || !data.token) {
    $("#send").disabled = false;
    msg.textContent = { too_many: "بعتت طلبات واجد. استنى ساعة وجرب.", payments_closed: "الدفع مسكر توا." }[data.error] || "ما وصلش الطلب. جرب مرة ثانية.";
    return;
  }
  // نحفظوا رابط الطلب في الجهاز باش يلقاه لو سكر الصفحة
  try {
    const list = JSON.parse(localStorage.getItem("kl-orders") || "[]");
    list.unshift({ token: data.token, names: `${content.bride} و${content.groom}`, at: Date.now() });
    localStorage.setItem("kl-orders", JSON.stringify(list.slice(0, 10)));
    localStorage.removeItem(DRAFT_KEY);
  } catch { /* مش مشكلة: الرابط يطلع في صفحة الطلب */ }
  location.href = `/order?o=${data.token}`;
});

// ===== البداية =====
content = await load();
if (content) {
  fill();
  read();
  if (matchMedia("(min-width: 980px)").matches) $("#frame").src = "/invite?preview=1";
} else {
  form.querySelectorAll("input, textarea, select, button").forEach((el) => (el.disabled = true));
  $("#next").disabled = true;
}
