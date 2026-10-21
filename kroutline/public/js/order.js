// صفحة الطلب: نجيبوا حالة الطلب من /api/orders/<token> ونرسموا الصفحة على حسبها.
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
    </section>
    <section class="panel">
      <h2>احفظ رابط الصفحة هذي</h2>
      <p class="hint">هو اللي ترجع بيه وتعدل منه. ما فيش حساب ولا كلمة سر.</p>
      ${copyRow("self", location.href)}
    </section>
    <a class="btn ghost" href="/edit?o=${token}">عدّل الدعوة قبل التأكيد</a>`;
}

function active(o) {
  const link = `${location.origin}/i/${o.slug}`;
  return `
    <section class="status active">
      <h1>دعوتك جاهزة</h1>
      <p>هذا رابطها. أي تعديل تديره يبان في نفس الرابط.</p>
      ${copyRow("link", link)}
      <div class="row" style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">
        <a class="btn small" href="${link}" target="_blank" rel="noopener">افتح الدعوة</a>
        <a class="btn small ghost" href="/edit?o=${token}">عدّل الدعوة</a>
      </div>
    </section>
    <section class="panel">
      <h2>ابعت لكل معزوم باسمه</h2>
      <p class="hint">اكتب الأسماء، كل اسم في سطر. كل واحد ياخذ رابط فيه «إلى: اسمه»، وزر يفتح واتساب برسالة جاهزة.</p>
      <textarea id="names" placeholder="خالتي فاطمة&#10;عائلة الورفلي"></textarea>
      <ul class="guests" id="guests"></ul>
    </section>
    <section class="panel">
      <h2>احفظ رابط الصفحة هذي</h2>
      <p class="hint">منها تعدل وتبعت. ما فيش حساب ولا كلمة سر.</p>
      ${copyRow("self", location.href)}
    </section>`;

}

function guestsList(o) {
  const link = `${location.origin}/i/${o.slug}`;
  const c = o.content;
  const key = `kl-guests-${token}`;
  const ta = document.getElementById("names");
  const ul = document.getElementById("guests");
  let sent = {};
  try { ta.value = localStorage.getItem(key) || ""; sent = JSON.parse(localStorage.getItem(key + "-sent") || "{}"); } catch { /* عادي */ }
  const draw = () => {
    const names = [...new Set(ta.value.split("\n").map((s) => s.trim()).filter(Boolean))].slice(0, 300);
    ul.innerHTML = names
      .map((n) => {
        const url = `${link}?to=${encodeURIComponent(n)}`;
        const text = `السلام عليكم ${n}، يسعدنا تشريفكم في فرح ${c.bride} و${c.groom}. الدعوة هني: ${url}`;
        return `<li class="${sent[n] ? "sent" : ""}"><span>${esc(n)}</span><a class="btn small" data-name="${esc(n)}" href="https://wa.me/?text=${encodeURIComponent(text)}" target="_blank" rel="noopener">${sent[n] ? "تبعتت" : "ابعت"}</a></li>`;
      })
      .join("");
  };
  ta.addEventListener("input", () => { try { localStorage.setItem(key, ta.value); } catch { /* عادي */ } draw(); });
  // نعلموا على اللي بعتناله باش ما نعاودوش
  ul.addEventListener("click", (e) => {
    const a = e.target.closest("[data-name]");
    if (!a) return;
    sent[a.dataset.name] = 1;
    try { localStorage.setItem(key + "-sent", JSON.stringify(sent)); } catch { /* عادي */ }
    setTimeout(draw, 300);
  });
  draw();
}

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
    guestsList(o);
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
