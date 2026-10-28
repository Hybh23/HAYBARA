// الرئيسية: نرسموا بطاقات القوالب من templates.js، باش السعر والاسم يتبدلوا من مكان واحد.
import { GALLERY as TEMPLATES } from "./templates.js";

document.getElementById("tpls").innerHTML = TEMPLATES.map(
  (t) => `
  <article class="tpl">
    <div class="cover" ${t.cover ? `style="background-image:url('${t.cover}')"` : ""}>${t.cover ? "" : '<span class="type">[الاسم]</span>'}</div>
    <div class="meta"><h3>${t.name}</h3><span class="price"><span class="num">${t.price}</span> د.ل</span></div>
    <p class="tag">${t.tag}</p>
    <div class="row">
      <a class="btn small ghost" href="/invite?demo=${t.id}">معاينة</a>
      <a class="btn small" href="/edit?tpl=${t.id}">اختار هذا</a>
    </div>
  </article>`
).join("");
