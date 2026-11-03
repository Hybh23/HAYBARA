// الرئيسية: نرسموا بطاقات القوالب من templates.js، باش السعر والاسم يتبدلوا من مكان واحد.
// فوقهم فلترين: المناسبة (زفاف، حنة، تخرج...) والستايل (راقي، فخم، تقليدي...).
// القالب اللي بأكثر من لون: دواير الألوان تحت صورته، والضغط على لون يبدل الصورة ورابط المعاينة.
import { GALLERY as TEMPLATES, OCCASIONS, STYLES, TONES, fits, photo } from "./templates.js";

const grid = document.getElementById("tpls");
const filters = { occasion: "", style: "" };

const chip = (group, id, label) =>
  `<button type="button" class="fchip${filters[group] === id ? " on" : ""}" data-group="${group}" data-id="${id}" aria-pressed="${filters[group] === id}">${label}</button>`;

function drawFilters() {
  document.getElementById("f-occasion").innerHTML = chip("occasion", "", "كل المناسبات") + OCCASIONS.map((o) => chip("occasion", o.id, o.label)).join("");
  document.getElementById("f-style").innerHTML = chip("style", "", "كل الستايلات") + STYLES.map((s) => chip("style", s.id, s.label)).join("");
}

function card(t) {
  const dots = (t.tones || []).length > 1
    ? `<div class="dots" role="group" aria-label="الألوان">${t.tones.map((x, i) => `<button type="button" class="dot${i ? "" : " on"}" style="background:${TONES[x].dot}" data-tone="${x}" aria-label="${TONES[x].label}" title="${TONES[x].label}"></button>`).join("")}</div>`
    : "";
  return `
  <article class="tpl" data-id="${t.id}">
    <div class="cover" ${t.cover ? `style="background-image:url('${t.cover}')"` : ""}>${t.cover ? "" : '<span class="type">[الاسم]</span>'}</div>
    ${dots}
    <div class="meta"><h3>${t.name}</h3><span class="price"><span class="num">${t.price}</span> د.ل</span></div>
    <p class="tag">${t.tag}</p>
    <div class="row">
      <a class="btn small ghost" data-demo href="/invite?demo=${t.id}">معاينة</a>
      <a class="btn small" data-pick href="/edit?tpl=${t.id}">اختار هذا</a>
    </div>
  </article>`;
}

function draw() {
  const list = TEMPLATES.filter((t) => (!filters.occasion || fits(t, filters.occasion)) && (!filters.style || t.style === filters.style));
  grid.innerHTML = list.length ? list.map(card).join("") : `<p class="hint">${TEMPLATES.length ? "ما فيش قالب بالفلتر هذا توا. جرب ستايل ثاني." : "القوالب الجديدة قريب."}</p>`;
  document.getElementById("count").textContent = `${list.length} قالب`;
}

document.querySelector(".filters").addEventListener("click", (e) => {
  const b = e.target.closest(".fchip");
  if (!b) return;
  filters[b.dataset.group] = b.dataset.id;
  drawFilters();
  draw();
});

// لون: نبدلوا الصورة، ونخلوا المعاينة والاختيار يفتحوا بنفس اللون
grid.addEventListener("click", (e) => {
  const d = e.target.closest(".dot");
  if (!d) return;
  const box = d.closest(".tpl");
  const t = TEMPLATES.find((x) => x.id === box.dataset.id);
  box.querySelectorAll(".dot").forEach((x) => x.classList.toggle("on", x === d));
  box.querySelector(".cover").style.backgroundImage = `url('${photo(t.variants[d.dataset.tone].closed, 540)}')`;
  box.querySelector("[data-demo]").href = `/invite?demo=${t.id}&tone=${d.dataset.tone}`;
  box.querySelector("[data-pick]").href = `/edit?tpl=${t.id}&tone=${d.dataset.tone}`;
});

drawFilters();
draw();
