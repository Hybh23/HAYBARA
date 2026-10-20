// حركة الدعوة: نفتحوا الباب (نبدلوا الصورة)، نشغلوا الموسيقى، ونعبيوا التفاصيل من invite.js.
// ما فيش مكتبات. لو نبوا نبدلوا نص ولا تاريخ، نبدلوه في invite.js مش هني.

(function () {
  const D = structuredClone(window.INVITE);
  const has = (v) => typeof v === "string" && v.trim() !== "" && v !== "TODO";
  const $ = (s) => document.querySelector(s);
  const TZ = "Africa/Tripoli";
  const gate = $("#gate");

  // ===== المعاينة: ?preview يعبي الناقص بقيم مثال، باش نشوفوا الشكل كامل =====
  if (new URLSearchParams(location.search).has("preview")) {
    const day = (n) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);
    if (!has(D.groomFamily)) D.groomFamily = "ابن السيد (مثال)";
    D.events.forEach((e, i) => {
      if (!has(e.date)) e.date = day(40 + i);
      if (!has(e.time)) e.time = ["19:00", "20:30", "21:00"][i] || "20:00";
      if (!has(e.venue)) e.venue = "قاعة مثال";
      if (!has(e.address)) e.address = "طرابلس";
      if (!has(e.map)) e.map = "https://maps.google.com";
    });
    const bar = document.createElement("div");
    bar.className = "preview-bar";
    bar.textContent = "معاينة: التواريخ والأماكن مثال، مش حقيقية";
    document.body.prepend(bar);
  }

  // ===== الأسماء =====
  document.querySelectorAll("[data-k]").forEach((el) => {
    const v = D[el.dataset.k];
    if (has(v)) el.textContent = v;
    else el.hidden = true;
  });

  // التاريخ والوقت بتوقيت ليبيا، والأرقام عادية (1 2 3)
  const when = (e) => new Date(`${e.date}T${has(e.time) ? e.time : "00:00"}:00+02:00`);
  const fmtDate = (d) =>
    new Intl.DateTimeFormat("ar-LY-u-nu-latn", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: TZ }).format(d);
  const fmtTime = (d) => new Intl.DateTimeFormat("ar-LY-u-nu-latn", { hour: "numeric", minute: "2-digit", timeZone: TZ }).format(d);

  // ===== أيام الفرح =====
  const list = $("#events");
  for (const e of D.events) {
    const li = document.createElement("li");
    li.className = "event";
    const add = (tag, cls, text) => {
      const el = document.createElement(tag);
      el.className = cls;
      el.textContent = text;
      li.append(el);
      return el;
    };
    add("h3", "", e.name);
    if (has(e.date)) add("p", "date", fmtDate(when(e)));
    if (has(e.date) && has(e.time)) add("p", "time", "الساعة " + fmtTime(when(e)));
    if (has(e.venue)) add("p", "venue", e.venue);
    if (has(e.address)) add("p", "addr", e.address);
    if (![e.date, e.venue].some(has)) add("p", "soon", "الموعد والمكان قريب");
    if (has(e.map) && /^https?:\/\//.test(e.map)) {
      const a = add("a", "map", "");
      a.href = e.map;
      a.target = "_blank";
      a.rel = "noopener";
      a.innerHTML =
        '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>';
      a.append("الموقع على الخريطة");
    }
    list.append(li);
  }

  // ===== العد التنازلي =====
  const main = D.events.find((e) => e.id === D.countdownTo && has(e.date));
  if (main) {
    const target = when(main);
    $("#hero-date").textContent = fmtDate(target);
    $("#countdown-sec").hidden = false;
    const cells = {};
    document.querySelectorAll("#countdown b").forEach((b) => (cells[b.dataset.u] = b));
    const tick = () => {
      const left = target - Date.now();
      if (left <= 0) {
        $("#countdown").hidden = true;
        $("#arrived").hidden = false;
        return clearInterval(timer);
      }
      const s = Math.floor(left / 1000);
      cells.d.textContent = Math.floor(s / 86400);
      cells.h.textContent = Math.floor((s % 86400) / 3600);
      cells.m.textContent = Math.floor((s % 3600) / 60);
      cells.s.textContent = s % 60;
    };
    const timer = setInterval(tick, 1000);
    tick();
  }

  // ===== التنبيهات =====
  const notes = (D.notes || []).filter(has);
  if (notes.length) {
    $("#notes-sec").hidden = false;
    for (const n of notes) {
      const li = document.createElement("li");
      li.textContent = n;
      $("#notes").append(li);
    }
  }

  // عشوائي بس ثابت: الورد يطيح بنفس الشكل كل مرة
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  const between = (a, b) => a + rnd() * (b - a);

  // ===== الورد اللي يطيح =====
  const fall = $(".petals");
  const fallColors = ["#F1C9CF", "#F7DDE0", "#FFFFFF", "#E5D4F0"];
  for (let i = 0; i < 14; i++) {
    const p = document.createElement("i");
    p.className = "petal";
    p.style.left = `${between(0, 100).toFixed(1)}%`;
    p.style.setProperty("--s", `${between(8, 14).toFixed(0)}px`);
    p.style.setProperty("--c", fallColors[i % fallColors.length]);
    p.style.setProperty("--t", `${between(11, 19).toFixed(1)}s`);
    p.style.setProperty("--d", `${between(0, 12).toFixed(1)}s`);
    p.style.setProperty("--sway", `${between(-70, 70).toFixed(0)}px`);
    fall.append(p);
  }

  // ===== الموسيقى =====
  // ما تشتغلش وحدها (المتصفح يمنعها)، فنشغلوها مع ضغطة فتح الباب
  const btn = $("#music");
  let audio = null;
  if (has(D.music)) {
    fetch(D.music, { method: "HEAD" })
      .then((r) => {
        if (!r.ok || !(r.headers.get("content-type") || "").startsWith("audio")) return;
        audio = new Audio(D.music);
        audio.loop = true;
        audio.preload = "auto";
        if (gate.classList.contains("opened")) startMusic();
      })
      .catch(() => {});
  }
  let wantMusic = true;
  const setBtn = (on) => {
    btn.setAttribute("aria-pressed", String(on));
    btn.setAttribute("aria-label", on ? "إيقاف الموسيقى" : "تشغيل الموسيقى");
  };
  function startMusic() {
    if (!audio || !wantMusic) return;
    btn.hidden = false;
    // نطلعوا الصوت بشوية بدل ما يضرب فجأة
    audio.volume = 0;
    audio.play().then(() => {
      setBtn(true);
      let v = 0;
      const up = setInterval(() => {
        v = Math.min(0.7, v + 0.05);
        audio.volume = v;
        if (v >= 0.7) clearInterval(up);
      }, 200);
    }).catch(() => setBtn(false));
  }
  btn.addEventListener("click", () => {
    if (!audio) return;
    if (audio.paused) {
      wantMusic = true;
      audio.volume = 0.7;
      audio.play().then(() => setBtn(true)).catch(() => {});
    } else {
      wantMusic = false;
      audio.pause();
      setBtn(false);
    }
  });
  // لو سكروا الصفحة ولا بدلوا التطبيق، نوقفوها، ولما يرجعوا ترجع
  document.addEventListener("visibilitychange", () => {
    if (!audio || !wantMusic || !gate.classList.contains("opened")) return;
    if (document.hidden) audio.pause();
    else audio.play().catch(() => {});
  });

  // ===== فتح الباب =====
  const open = () => {
    if (gate.classList.contains("opened")) return;
    gate.classList.add("opened");
    startMusic();
    // نخلوهم ينزلوا بعد ما تكمل الفتحة وتطلع الأسماء
    setTimeout(() => {
      document.body.classList.remove("locked");
      $("#down").focus({ preventScroll: true });
    }, 2600);
  };
  $("#hit").addEventListener("click", open);

  // ===== الأقسام تظهر وحدة وحدة مع النزول =====
  const io = new IntersectionObserver(
    (entries) => entries.forEach((en) => {
      if (en.isIntersecting) {
        en.target.classList.add("in");
        io.unobserve(en.target);
      }
    }),
    { threshold: 0.15 }
  );
  document.querySelectorAll(".reveal").forEach((s) => io.observe(s));
})();
