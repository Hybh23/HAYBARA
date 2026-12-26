// المحرر: يقرا الخانات ويحطهم في content، يحفظ المسودة في الجهاز، ويوري المعاينة.
// على الشاشة الكبيرة المعاينة جنب المحرر (iframe). على الموبايل زر «معاينة» يفتحها صفحة كاملة،
// لأن الـiframe فوق المحرر على الموبايل ما يتحركش صح.
// في آخر خطوة يبعت الطلب للـWorker (POST /api/orders)، ولا يحفظ التعديل (PUT) لو جاي من صفحة طلب.

import {
  GALLERY, findTemplate, sampleContent, EVENT_PRESETS, MUSIC, LIMITS,
  OCCASIONS, findOccasion, HOSTS, RELATIONS, genderOf, withPronoun, composeInvite, NOTE_PRESETS,
  FRAME_SHAPES, FRAME_COLORS, FRAME_EDGES, TONES, FONTS, EFFECTS, findFont, effectOf, placeholders, MUSIC_MAX, fits,
} from "./templates.js";
import { getMusic, putMusic, dropMusic } from "./music-store.js";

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
// الأغنية من الجهاز: نحطوها في IndexedDB بالمفتاح هذا لين نبعتوا الطلب
const MKEY = orderToken ? `order-${orderToken}` : "draft";
let musicVer = 0; // يتبدل مع كل ملف جديد، باش المعاينة تعاود تقراه
let localSong = null; // { blob, name } لو اختار ملف من جهازه

const blankEvent = () => ({ name: "", date: "", time: "", venue: "", address: "", map: "" });
const store = {
  get: (st, k) => { try { return JSON.parse(st.getItem(k)); } catch { return null; } },
  set: (st, k, v) => { try { st.setItem(k, JSON.stringify(v)); } catch { /* الجهاز ما يخليش نحفظوا: نكملوا عادي */ } },
};

// المثال القديم كان بأسماء (قبل ما نديروا [ ... ]). لو المسودة لسا فيها هذوما، نفرغوهم
const OLD_SAMPLE = ["هديل", "طه عزيز", "أفراح عائلة عزيز", "قاعة الغزالة"];
function clearOldSample(d) {
  if (!d) return d;
  for (const k of ["name", "host", "title"]) if (OLD_SAMPLE.includes(d[k])) d[k] = "";
  for (const e of d.events || []) if (OLD_SAMPLE.includes(e.venue)) e.venue = "";
  return d;
}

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
  const draft = clearOldSample(store.get(localStorage, DRAFT_KEY));
  const tpl = findTemplate(q.get("tpl")) ? q.get("tpl") : findTemplate(draft?.template) ? draft.template : GALLERY[0].id;
  // مسودة قديمة من قبل أنواع الدعوات: نبداو من جديد
  const c = draft && findTemplate(draft.template) && draft.occasion ? { ...draft, template: tpl } : sampleContent(tpl);
  // جاي من المعرض بلون معين، ولا القالب مخصص لمناسبة (تخرج، ميلاد): نبداو بيهم
  const t = findTemplate(tpl);
  if (t.tones?.includes(q.get("tone"))) c.tone = q.get("tone");
  if (!fits(t, c.occasion)) c.occasion = t.for[0];
  return c;
}

// ===== الاختيارات =====
function drawOccasions() {
  $("#occasions").innerHTML = OCCASIONS.map(
    (o) => `<input type="radio" name="occasion" id="o-${o.id}" value="${o.id}" ${o.id === content.occasion ? "checked" : ""}><label for="o-${o.id}">${o.label}</label>`
  ).join("");
}

function drawPicker() {
  // القوالب القديمة ما تطلعش، إلا لو الطلب نفسه عليها
  // اللي يناسبوا نوع الدعوة بس (والقالب المختار ديما يطلع حتى لو مش من نوعها)
  const ok = GALLERY.filter((t) => fits(t, content.occasion) || t.id === content.template);
  const list = ok.some((t) => t.id === content.template) ? ok : [...ok, findTemplate(content.template)].filter(Boolean);
  $("#picker").innerHTML = list.map((t) => {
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
  const sw = content.template === "swans";
  $("#swans-panel").hidden = !sw;
  if (sw) { $("#composed").hidden = true; $("#free").hidden = true; $("#title-panel").hidden = true; $("#notes-panel").hidden = true; $("#marriage-opts").hidden = true;
    document.querySelectorAll(".opt").forEach((o) => (o.hidden = true)); return; }
  $("#title-panel").hidden = false; $("#notes-panel").hidden = false;
  document.querySelectorAll(".opt").forEach((o) => (o.hidden = false));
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
  const l = composeInvite(placeholders(content));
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

// ===== خط الأسماء والحركة في الخلفية =====
function drawLook() {
  const t = findTemplate(content.template);
  const font = findFont(content.font, t).id;
  const fx = effectOf(content, t);
  $("#fonts").innerHTML = FONTS.map(
    (f) => `<input type="radio" name="font" id="f-${f.id}" value="${f.id}" ${f.id === font ? "checked" : ""}><label for="f-${f.id}">${f.label}</label>`
  ).join("");
  $("#effects").innerHTML = EFFECTS.map(
    (e) => `<input type="radio" name="effect" id="e-${e.id}" value="${e.id}" ${e.id === fx ? "checked" : ""}><label for="e-${e.id}">${e.label}</label>`
  ).join("");
}

// ===== الموسيقى: بلا، ولا من قائمتنا، ولا أغنية من الجهاز =====
const player = $("#music-player");
function drawMusic() {
  const opts = [{ id: "none", name: "بلا موسيقى" }, ...MUSIC, { id: "upload", name: "أغنية من جهازي" }];
  const cur = content.music || "none";
  $("#music-opts").innerHTML = opts.map(
    (m) => `<input type="radio" name="music" id="m-${m.id}" value="${m.id}" ${m.id === cur ? "checked" : ""}><label for="m-${m.id}">${m.name}</label>`
  ).join("");
  F.musicStart.value = content.musicStart || 0;
  drawUpload();
}
// اللي يطلع تحت «أغنية من جهازي»: اسم الملف، ومشغل يسمع منه ويختار منين تبدا
function drawUpload() {
  const on = content.music === "upload";
  $("#upload-box").hidden = !on;
  const server = !localSong && order?.hasMusic;
  const has = Boolean(localSong) || server;
  $("#music-pick").textContent = has ? "بدّل الأغنية" : "اختار أغنية من جهازك";
  $("#music-info").textContent = localSong ? `${localSong.name} (${(localSong.blob.size / 1048576).toFixed(1)} ميجا)` : server ? "الأغنية اللي رفعتها قبل." : "";
  $("#start-row").hidden = !has;
  player.hidden = !has;
  const src = localSong ? URL.createObjectURL(localSong.blob) : server ? `/api/orders/${orderToken}/music` : "";
  if (player.dataset.src !== String(musicVer) + server) {
    if (player.src.startsWith("blob:")) URL.revokeObjectURL(player.src);
    player.dataset.src = String(musicVer) + server;
    if (src) player.src = src;
    else player.removeAttribute("src");
  } else if (src.startsWith("blob:")) URL.revokeObjectURL(src);
}
$("#music-file").addEventListener("change", async (e) => {
  const file = e.target.files[0];
  e.target.value = "";
  if (!file) return;
  if (file.size > MUSIC_MAX) return ($("#music-info").textContent = "الملف أكبر من 4 ميجا. اختار أغنية أقصر ولا بجودة أقل.");
  if (file.type && !file.type.startsWith("audio/")) return ($("#music-info").textContent = "الملف هذا مش أغنية.");
  localSong = { blob: file, name: file.name };
  musicVer = Date.now();
  await putMusic(MKEY, file, file.name);
  drawUpload();
  changed();
});
$("#start-here").addEventListener("click", () => {
  F.musicStart.value = Math.floor(player.currentTime || 0);
  changed();
});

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
  for (const k of ["bride", "groom", "brideLatin", "groomLatin", "inviteText"]) if (F[k]) F[k].value = content[k] || "";
  if (content.monogram) $("#monogram-info").textContent = "صورة الحرفين متاعكم محفوظة. ارفعوا وحدة ثانية للتبديل.";
  F.side.value = content.side;
  F.gender.value = content.gender;
  F.verse.checked = Boolean(content.verse);
  F.dua.checked = Boolean(content.dua);
  F.guestsOn.checked = Boolean(content.guestsOn);
  F.guests.value = (content.guests || []).join("\n");
  drawMusic();
  drawOccasions();
  drawPicker();
  drawTones();
  drawLook();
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
    font: F.font?.value || "",
    effect: F.effect?.value || "",
    hostType: F.hostType.value || "family",
    host: F.host.value.trim(),
    side: F.side.value || "bride",
    gender: F.gender.value || "f",
    relation: F.relation.value,
    name: F.template.value === "swans" ? [F.bride?.value.trim(), F.groom?.value.trim()].filter(Boolean).join(" & ") : (occ.free ? F.freeName.value : F.name.value).trim(),
    intro: F.intro.value.trim(),
    body: F.body.value.trim(),
    verse: F.verse.checked,
    dua: F.dua.checked,
    notes: [
      ...[...document.querySelectorAll("[data-note]:checked")].map((b) => NOTE_PRESETS[Number(b.dataset.note)]),
      ...lines(F.notes.value, LIMITS.text * 2),
    ].slice(0, LIMITS.notes),
    closing: F.closing.value.trim(),
    bride: F.bride?.value.trim() || "", groom: F.groom?.value.trim() || "",
    brideLatin: F.brideLatin?.value.trim() || "", groomLatin: F.groomLatin?.value.trim() || "",
    inviteText: F.inviteText?.value.trim() || "", monogram: content.monogram || "",
    music: F.music.value === "none" ? "" : F.music.value,
    musicStart: Math.max(0, Math.min(900, Math.floor(Number(F.musicStart.value) || 0))),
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
// المعاينة تحتاج تعرف منين تجيب الأغنية: من الجهاز (_mkey) ولا من الطلب (_murl)
const forPreview = () => ({
  ...content,
  _mkey: localSong ? MKEY : "",
  _murl: !localSong && order?.hasMusic ? `/api/orders/${orderToken}/music` : "",
  _mver: musicVer,
});
const post = () => frame.src && frame.contentWindow?.postMessage({ type: "kl-content", content: forPreview() }, location.origin);
frame.addEventListener("load", post);
let timer;
function save() {
  store.set(localStorage, PREVIEW_KEY, forPreview());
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
    if (e.target.name === "occasion") drawPicker();
  }
  // الرسمات الصغيرة متاع الأشكال تاخذ اللون المختار
  if (e.target.name === "template") {
    read();
    const t = findTemplate(content.template);
    content.font = t.font || "";
    content.effect = t.effect || "";
    drawTones();
    drawLook();
    drawMode();
    read();
  }
  if (e.target.name === "music") {
    read();
    drawUpload();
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

// صورة الحرفين لظرف البجعتين: نصغروها ونحفظوها مع المحتوى
$("#monogram-file")?.addEventListener("change", async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const bmp = await createImageBitmap(file).catch(() => null);
  if (!bmp) return ($("#monogram-info").textContent = "الصورة هذي ما تقرتش. جرّبوا صورة ثانية.");
  const scale = Math.min(1, 600 / Math.max(bmp.width, bmp.height));
  const cv = document.createElement("canvas");
  cv.width = Math.round(bmp.width * scale); cv.height = Math.round(bmp.height * scale);
  cv.getContext("2d").drawImage(bmp, 0, 0, cv.width, cv.height);
  read();
  content.monogram = cv.toDataURL("image/png");
  $("#monogram-info").textContent = "صورة الحرفين متاعكم محفوظة. ارفعوا وحدة ثانية للتبديل.";
  save(); post();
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
  if (content.template === "swans" && (!content.bride || !content.groom)) err = "نحتاجوا اسم العروسة واسم العريس.";
  else if (occ.free && !content.body && !content.name) err = "اكتب نص الدعوة.";
  else if (content.template !== "swans" && !occ.free && !content.name) err = "نحتاجوا اسم صاحب المناسبة.";
  else if (content.template !== "swans" && !occ.free && !content.host) err = "نحتاجوا اسم صاحب الدعوة (العائلة ولا الشخص).";
  else if (content.guestsOn && !content.guests.length) err = "اخترت كل معزوم باسمه: اكتب الأسماء، ولا شيل العلامة.";
  $("#form-msg").textContent = err;
  return !err;
}

$("#next").addEventListener("click", async () => {
  if (!valid()) return;
  if (order) {
    $("#next").disabled = true;
    const song = await syncSong(orderToken);
    $("#next").disabled = false;
    if (!song.ok) return ($("#form-msg").textContent = song.msg);
    const r = await fetch(`/api/orders/${orderToken}`, { method: "PUT", headers: { "content-type": "application/json" }, body: JSON.stringify({ content }) }).catch(() => null);
    if (r && r.ok) {
      try { sessionStorage.removeItem(EDIT_KEY); } catch { /* عادي */ }
      await dropMusic(MKEY);
      return (location.href = `/order?o=${orderToken}`);
    }
    const data = r ? await r.json().catch(() => ({})) : {};
    $("#form-msg").textContent = data.error === "locked" ? "الدعوة تأكدت وتقفلت، ما عادش تتعدل." : "ما تحفظش التعديل. جرب مرة ثانية.";
    return;
  }
  openPay();
});

// الأغنية: نرفعوا الملف الجديد لو فيه، ونشيلوا اللي في السيرفر لو بدل لبلا موسيقى
const SONG_ERR = { too_big: "الأغنية أكبر من 4 ميجا.", not_audio: "الملف هذا مش أغنية نعرفوها (mp3 ولا m4a).", too_many: "رفعت أغاني واجد للطلب هذا.", locked: "الدعوة تقفلت." };
async function syncSong(token) {
  const url = `/api/orders/${token}/music`;
  if (content.music === "upload" && localSong) {
    const r = await fetch(url, { method: "PUT", headers: { "content-type": localSong.blob.type || "application/octet-stream" }, body: localSong.blob }).catch(() => null);
    if (!r || !r.ok) {
      const data = r ? await r.json().catch(() => ({})) : {};
      return { ok: false, msg: SONG_ERR[data.error] || "ما ترفعتش الأغنية. جرب مرة ثانية." };
    }
  } else if (content.music !== "upload" && order?.hasMusic) {
    await fetch(url, { method: "DELETE" }).catch(() => null);
  }
  return { ok: true };
}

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
  // الأغنية ترتفع بعد الطلب (تحتاج الـtoken). لو ما ترفعتش، صفحة الطلب تقول ويقدر يعاود من «عدّل»
  if (content.music === "upload" && localSong) {
    $("#send-step").textContent = "نرفعوا في الأغنية...";
    await syncSong(data.token);
    await dropMusic(MKEY);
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
  localSong = await getMusic(MKEY);
  if (localSong) musicVer = Date.now();
  fill();
  read();
  save();
  if (matchMedia("(min-width: 980px)").matches) frame.src = "/invite?preview=1";
} else {
  form.querySelectorAll("input, textarea, select, button").forEach((el) => (el.disabled = true));
  $("#next").disabled = true;
  $("#open-preview").disabled = true;
}
