// الرئيسية: نرسموا بطاقات القوالب من templates.js، باش السعر والاسم يتبدلوا من مكان واحد.
import { TEMPLATES } from "./templates.js";

const box = document.getElementById("tpls");
for (const t of TEMPLATES) {
  const card = document.createElement("article");
  card.className = "tpl";
  const cover = t.cover ? `style="background-image:url('${t.cover}')"` : "";
  card.innerHTML = `
    <div class="cover" ${cover}>${t.cover ? "" : '<span class="type">سارة & محمد</span>'}</div>
    <div class="body">
      <h3>${t.name}</h3>
      <p class="tag">${t.tag}</p>
      <p class="price"><span class="num">${t.price}</span> د.ل</p>
      <div class="row">
        <a class="btn small ghost" href="/invite?demo=${t.id}">شوف المثال</a>
        <a class="btn small" href="/edit?tpl=${t.id}">اختار هذا</a>
      </div>
    </div>`;
  box.append(card);
}
