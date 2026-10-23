// المحرر: يقرا الخانات ويحطهم في content، يحفظ المسودة في الجهاز، ويوري المعاينة.
// على الشاشة الكبيرة المعاينة جنب المحرر (iframe). على الموبايل زر «معاينة» يفتحها صفحة كاملة،
// لأن الـiframe فوق المحرر على الموبايل ما يتحركش صح.
// في آخر خطوة يبعت الطلب للـWorker (POST /api/orders)، ولا يحفظ التعديل (PUT) لو جاي من صفحة طلب.

import {
  READY as TEMPLATES, findTemplate, sampleContent, EVENT_PRESETS, MUSIC, LIMITS,
  OCCASIONS, findOccasion, HOSTS, RELATIONS, genderOf, withPronoun, composeInvite, NOTE_PRESETS,
  FRAME_SHAPES, FRAME_COLORS, FRAME_EDGES, TONES,
} from "./templates.js";

const q = new URLSearchParams(location.search);
const $ = (s) => document.querySelector(s);
const form = $("#form");
const F = form.elements;
const DRAFT_KEY = "kl-draft";
const PREVIEW_KEY = "kl-preview";
const orderToken = /^[a-z0-9]{24}$/.test(q.get("o") || "") ? q.get("o") : "";
const EDIT_KEY = `kl-edit-${orderToken}`; // تعديلات طلب موجود لين يحفظها (باش ما تضيعش لما يفتح المعاينة)
let order = null;
let content = null;

const blankEvent = () => ({ name: "", date: "", time: "", venue: "", address: "", map: "" });
const store = {
  get: (st, k) => { try { return JSON.parse(st.getItem(k)); } catch { return null; } },
  set: (st, k, v) => { try { st.setItem(k, JSON.stringify(v)); } catch { /* الجهاز ما يخليش نحفظوا: نكملوا عادي */ } },
};

// ===== منين نبداو =====
async function load() {
  if (orderToken) {
    const r = await fetch(`/api/orders/${orderToken}`).catch(() => null);
    if (!r || !r.ok) {
      $("#mode-note").textContent = "ما لقيناش الطلب هذا. تأكد من الرابط.";
      return null;
    }
    order = await r.json();
    if (order.status !== "pending") {
      $("#mode-note").textContent = "الدعوة هذي تأكدت وتقفلت، ما عادش تتعدل.";
      return null;
    }
    $("#mode-note").textContent = "تعدّل قبل التأكيد. بعد ما يتأكد الدفع الدعوة تتقفل.";
    $("#next").textContent = "احفظ التعديل";
    return store.get(sessionStorage, EDIT_KEY) || order.content;
  }
  const draft = store.get(localStorage, DRAFT_KEY);
  const tpl = findTemplate(q.get("tpl")) ? q.get("tpl") : draft?.template || "bab";
  // مسودة قديمة من قبل أنواع الدعوات: نبداو من جديد
  if (draft && findTemplate(draft.template) && draft.occasion) return { ...draft, template: tpl };
  return sampleContent(tpl);
}

// ===== الاختيارات =====
function drawOccasions() {
  $("#occasions").innerHTML = OCCASIONS.map(
    (o) => `<input type="radio" name="occasion" id="o-${o.id}" value="${o.id}" ${o.id === content.occasion ? "checked" : ""}><label for="o-${o.id}">${o.label}</label>`
  ).join("");
}

function drawPicker() {
  $("#picker").innerHTML = TEMPLATES.map((t) => {
    const tooPricey = order && t.price > order.price;
    return `<label>
      <input type="radio" name="template" value="${t.id}" ${t.id === content.template ? "checked" : ""} ${tooPricey ? "disabled" : ""}>
      <span class="thumb" ${t.cover ? `style="background-image:url('${t.cover}')"` : ""}>${t.cover ? "" : "هادي"}</span>
      <span>${t.name}</span><span class="hint"><span class="num">${t.price}</span> د.ل</span>
    </label>`;
  }).join("");
}

function drawRelations() {
  const opts = RELATIONS[genderOf(content)];
  if (!opts.includes(content.relation) && content.relation) content.relation = opts[0];
  F.relation.innerHTML =
    `<option value="">بلا</option>` + opts.map((r) => `<option value="${r}">${withPronoun(r, content.hostType)}</option>`).join("");
  F.relation.value = content.relation;
}

// الخانات اللي تبان وتختفي على حسب نوع الدعوة
function drawMode() {
  const occ = findOccasion(content.occasion);
  $("#composed").hidden = Boolean(occ.free);
  $("#free").hidden = !occ.free;
  $("#side-seg").hidden = !occ.family;
  $("#gender-seg").hidden = Boolean(occ.family);
  $("#marriage-opts").hidden = !occ.marriage;
  const who = occ.family ? (content.side === "groom" ? "اسم العريس" : "اسم العروسة") : genderOf(content) === "m" ? "اسم صاحب المناسبة" : "اسم صاحبة المناسبة";
  $("#name-label span").textContent = who;
  drawRelations();
  drawSentence();
}

function drawSentence() {
  const l = composeInvite(content);
  $("#sentence").textContent = [l.lead, l.name, l.tail].filter(Boolean).join(" ");
}

// ===== لون القالب (للقوالب اللي عندها نفس الصور بأكثر من لون) =====
function drawTones() {
  const t = findTemplate(content.template);
  $("#tone-box").hidden = !t?.tones;
  if (!t?.tones) return;
  if (!t.tones.includes(content.tone)) content.tone = t.tones[0];
  $("#tones").innerHTML = t.tones.map(
    (id) => `<input type="radio" name="tone" id="tn-${id}" value="${id}" ${id === content.tone ? "checked" : ""}>
    <label for="tn-${id}"><i style="background:${TONES[id].dot}"></i><span>${TONES[id].label}</span></label>`
  ).join("");
}

// ===== الإطار: شكل ولون، كل واحد برسمة صغيرة باش يختار بعينه =====
function drawFrame() {
  const color = FRAME_COLORS.find((f) => f.id === content.frameColor) || FRAME_COLORS[0];
  const edge = (FRAME_EDGES.find((f) => f.id === content.frameEdge) || FRAME_EDGES[0]).color;
  $("#shapes").innerHTML = FRAME_SHAPES.map(
    (s) => `<input type="radio" name="frameShape" id="fs-${s.id}" value="${s.id}" ${s.id === (content.frameShape || "cartouche") ? "checked" : ""}>
    <label for="fs-${s.id}"><svg viewBox="0 0 300 100" preserveAspectRatio="none" aria-hidden="true">${
      s.path ? `<path d="${s.path}" fill="${color.fill}" stroke="${edge}" stroke-width="3" vector-effect="non-scaling-stroke"/>` : `<path d="M30 20 H270 M30 80 H270" stroke="${edge}" stroke-width="3"/>`
    }</svg><span>${s.label}</span></label>`
  ).join("");
  $("#swatches").innerHTML = FRAME_COLORS.map(
    (f) => `<input type="radio" name="frameColor" id="fc-${f.id}" value="${f.id}" ${f.id === color.id ? "checked" : ""}>
    <label for="fc-${f.id}" title="${f.label}"><i style="background:${f.fill};border-color:${edge}"></i><span>${f.label}</span></label>`
  ).join("");
  $("#edges").innerHTML = FRAME_EDGES.map(
    (f) => `<input type="radio" name="frameEdge" id="fe-${f.id}" value="${f.id}" ${f.color === edge ? "checked" : ""}>
    <label for="fe-${f.id}"><i style="background:${f.color}"></i><span>${f.label}</span></label>`
  ).join("");
}

// ===== المواعيد =====
function drawEvents() {
  const box = $("#events");
  box.innerHTML = "";
  const many = content.events.length > 1;
  content.events.forEach((e, i) => {
    const div = document.createElement("div");
    div.className = "ev";
    div.dataset.i = i;
    div.innerHTML = `
      ${many ? `<div class="ev-head"><b>الموعد ${i + 1}</b><button class="link-btn" type="button" data-del>شيل</button></div>
      <label class="f">اسم الموعد<input type="text" data-k="name" maxlength="${LIMITS.text}"></label>
      <div class="presets">${EVENT_PRESETS.map((p) => `<button type="button" data-preset="${p}">${p}</button>`).join("")}</div>` : ""}
      <div class="pair">
        <label class="f">التاريخ<input type="date" data-k="date"></label>
        <label class="f">الوقت<input type="time" data-k="time"></label>
      </div>
      <label class="f">المكان<input type="text" data-k="venue" maxlength="${LIMITS.text}" placeholder="قاعة ... ولا: في المنزل"></label>
      <label class="f">العنوان (اختياري)<input type="text" data-k="address" maxlength="${LIMITS.text * 2}"></label>
      <label class="f">رابط الخريطة (اختياري)<input type="url" data-k="map" dir="ltr" placeholder="https://maps.app.goo.gl/..."></label>`;
    div.querySelectorAll("[data-k]").forEach((inp) => (inp.value = e[inp.dataset.k] || ""));
    box.append(div);
  });
  $("#add-event").hidden = content.events.length >= LIMITS.events;
  $("#countdown-field").hidden = !many;
  drawCountdown();
}

function drawCountdown() {
  const sel = $("#countdown");
  sel.innerHTML = content.events.map((e, i) => `<option value="${i}">${e.name || `الموعد ${i + 1}`}</option>`).join("");
  sel.value = String(Math.min(content.countdown, content.events.length - 1));
}

function drawNotes() {
  $("#note-presets").innerHTML = NOTE_PRESETS.map(
    (n, i) => `<label class="check"><input type="checkbox" data-note="${i}" ${content.notes.includes(n) ? "checked" : ""}> ${n}</label>`
  ).join("");
  F.notes.value = content.notes.filter((n) => !NOTE_PRESETS.includes(n)).join("\n");
}

function drawGuests() {
  $("#guests-box").hidden = !F.guestsOn.checked;
  const n = new Set(F.guests.value.split("\n").map((s) => s.trim()).filter(Boolean)).size;
  $("#guests-count").textContent = n ? `${n} اسم${n > LIMITS.guests ? ` (الحد ${LIMITS.guests})` : ""}` : "";
}

// ===== من المحتوى للخانات ومن الخانات للمحتوى =====
function fill() {
  F.hostType.innerHTML = HOSTS.map((h) => `<option value="${h.id}">${h.label}</option>`).join("");
  for (const k of ["host", "title", "intro", "body", "closing", "hostType"]) F[k].value = content[k] || "";
  F.name.value = F.freeName.value = content.name || "";
  F.side.value = content.side;
  F.gender.value = content.gender;
  F.verse.checked = Boolean(content.verse);
  F.dua.checked = Boolean(content.dua);
  F.guestsOn.checked = Boolean(content.guestsOn);
  F.guests.value = (content.guests || []).join("\n");
  if (MUSIC.length) {
    $("#music-field").hidden = false;
    F.music.innerHTML = `<option value="">بلا موسيقى</option>` + MUSIC.map((m) => `<option value="${m.id}">${m.name}</option>`).join("");
    F.music.value = content.music || "";
  }
  drawOccasions();
  drawPicker();
  drawTones();
  drawEvents();
  drawNotes();
  drawGuests();
  drawFrame();
  drawMode();
}

const lines = (v, max) => [...new Set(v.split("\n").map((s) => s.trim().slice(0, max)).filter(Boolean))];

function read() {
  const occ = findOccasion(F.occasion.value || content.occasion);
  content = {
    ...content,
    template: F.template.value || content.template,
    occasion: occ.id,
    title: F.title.value.trim(),
    frameShape: F.frameShape.value || "cartouche",
    frameColor: F.frameColor.value || "sage",
    frameEdge: F.frameEdge.value || "gold",
    tone: F.tone?.value || "",
    hostType: F.hostType.value || "family",
    host: F.host.value.trim(),
    side: F.side.value || "bride",
    gender: F.gender.value || "f",
    relation: F.relation.value,
    name: (occ.free ? F.freeName.value : F.name.value).trim(),
    intro: F.intro.value.trim(),
    body: F.body.value.trim(),
    verse: F.verse.checked,
    dua: F.dua.checked,
    notes: [
      ...[...document.querySelectorAll("[data-note]:checked")].map((b) => NOTE_PRESETS[Number(b.dataset.note)]),
      ...lines(F.notes.value, LIMITS.text * 2),
    ].slice(0, LIMITS.notes),
    closing: F.closing.value.trim(),
    music: MUSIC.length ? F.music.value : "",
    countdown: Number($("#countdown").value) || 0,
    guestsOn: F.guestsOn.checked,
    guests: lines(F.guests.value, LIMITS.guest).slice(0, LIMITS.guests),
    events: [...document.querySelectorAll(".ev")].map((div) => {
      const e = blankEvent();
      div.querySelectorAll("[data-k]").forEach((inp) => (e[inp.dataset.k] = inp.value.trim()));
      return e;
    }),
  };
}

// ===== الحفظ والمعاينة =====
const frame = $("#frame");
const post = () => frame.src && frame.contentWindow?.postMessage({ type: "kl-content", content }, location.origin);
frame.addEventListener("load", post);
let timer;
function save() {
  store.set(localStorage, PREVIEW_KEY, content);
  if (order) store.set(sessionStorage, EDIT_KEY, content);
  else store.set(localStorage, DRAFT_KEY, content);
}
function changed() {
  read();
  save();
  drawSentence();
  clearTimeout(timer);
  timer = setTimeout(post, 250);
}

form.addEventListener("input", (e) => {
  if (e.target.dataset.k === "name") drawCountdown();
  if (e.target.name === "guests" || e.target.name === "guestsOn") drawGuests();
  changed();
});
form.addEventListener("change", (e) => {
  if (["occasion", "side", "gender", "hostType"].includes(e.target.name)) {
    read();
    drawMode();
  }
  // الرسمات الصغيرة متاع الأشكال تاخذ اللون المختار
  if (e.target.name === "template") {
    read();
    drawTones();
    read();
  }
  if (e.target.name === "frameColor" || e.target.name === "frameEdge") {
    read();
    drawFrame();
  }
  changed();
});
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

// المعاينة على الموبايل: صفحة كاملة، وفيها زر يرجعنا لنفس المحرر
$("#open-preview").addEventListener("click", () => {
  read();
  save();
  const back = orderToken ? `/edit?o=${orderToken}` : `/edit?tpl=${content.template}`;
  location.href = `/invite?preview=1&back=${encodeURIComponent(back)}`;
});

// ===== خلصت =====
function valid() {
  read();
  const occ = findOccasion(content.occasion);
  let err = "";
  if (occ.free && !content.body && !content.name) err = "اكتب نص الدعوة.";
  else if (!occ.free && !content.name) err = "نحتاجوا اسم صاحب المناسبة.";
  else if (!occ.free && !content.host) err = "نحتاجوا اسم صاحب الدعوة (العائلة ولا الشخص).";
  else if (content.guestsOn && !content.guests.length) err = "اخترت كل معزوم باسمه: اكتب الأسماء، ولا شيل العلامة.";
  $("#form-msg").textContent = err;
  return !err;
}

$("#next").addEventListener("click", async () => {
  if (!valid()) return;
  if (order) {
    const r = await fetch(`/api/orders/${orderToken}`, { method: "PUT", headers: { "content-type": "application/json" }, body: JSON.stringify({ content }) }).catch(() => null);
    if (r && r.ok) {
      try { sessionStorage.removeItem(EDIT_KEY); } catch { /* عادي */ }
      return (location.href = `/order?o=${orderToken}`);
    }
    const data = r ? await r.json().catch(() => ({})) : {};
    $("#form-msg").textContent = data.error === "locked" ? "الدعوة تأكدت وتقفلت، ما عادش تتعدل." : "ما تحفظش التعديل. جرب مرة ثانية.";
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
  if (b) navigator.clipboard?.writeText(b.dataset.copy).then(() => (b.textContent = "تنسخ"), () => {});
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
    msg.textContent = { too_many: "بعتت طلبات واجد. استنى ساعة وجرب.", payments_closed: "الدفع مسكر توا.", bad_content: "فيه خانة ناقصة. ارجع وراجع البيانات." }[data.error] || "ما وصلش الطلب. جرب مرة ثانية.";
    return;
  }
  // نحفظوا رابط الطلب في الجهاز باش يلقاه لو سكر الصفحة
  try {
    const list = JSON.parse(localStorage.getItem("kl-orders") || "[]");
    list.unshift({ token: data.token, name: content.name, at: Date.now() });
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
  save();
  if (matchMedia("(min-width: 980px)").matches) frame.src = "/invite?preview=1";
} else {
  form.querySelectorAll("input, textarea, select, button").forEach((el) => (el.disabled = true));
  $("#next").disabled = true;
  $("#open-preview").disabled = true;
}
