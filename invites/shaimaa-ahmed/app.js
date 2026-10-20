// حركة الدعوة: نرسموا الورد على القوس، نفتحوا الباب، نشغلوا الموسيقى، ونعبيوا التفاصيل من invite.js.
// ما فيش مكتبات. لو نبوا نبدلوا نص ولا تاريخ، نبدلوه في invite.js مش هني.

(function () {
  const D = structuredClone(window.INVITE);
  const has = (v) => typeof v === "string" && v.trim() !== "" && v !== "TODO";
  const $ = (s) => document.querySelector(s);
  const TZ = "Africa/Tripoli";
  const svgNS = "http://www.w3.org/2000/svg";
  const door = $("#door");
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

  // ===== الورد على القوس =====
  // عشوائي بس ثابت: نفس الشكل كل مرة نفتحوا الصفحة
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  const between = (a, b) => a + rnd() * (b - a);
  const el = (tag, attrs, parent) => {
    const n = document.createElementNS(svgNS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    parent.append(n);
    return n;
  };

  // حجارة القوس
  const joints = $("#joints");
  for (let a = 0; a <= 180; a += 12) {
    const r = (a * Math.PI) / 180;
    el("line", { x1: 100 + 100 * Math.cos(r), y1: 100 - 100 * Math.sin(r), x2: 100 + 124 * Math.cos(r), y2: 100 - 124 * Math.sin(r) }, joints);
  }
  for (let y = 140; y < 320; y += 40) {
    el("line", { x1: -24, y1: y, x2: 0, y2: y }, joints);
    el("line", { x1: 200, y1: y, x2: 224, y2: y }, joints);
  }

  // نقاط على طول القوس ونازلة على الجنبين (أكثف فوق)
  const spots = [];
  for (let a = 0; a <= 180; a += 7) {
    const r = (a * Math.PI) / 180;
    spots.push([100 + 124 * Math.cos(r), 100 - 124 * Math.sin(r), 1]);
  }
  for (let y = 108; y < 250; y += 11) {
    const fade = 1 - (y - 100) / 170;
    spots.push([-22, y, fade], [222, y, fade]);
  }

  const garland = $("#garland");
  const leaves = el("g", {}, garland);
  const blooms = el("g", {}, garland);
  const petalsColors = ["#B79AD8", "#A587CC", "#CDB8E6", "#F3CAD0", "#FFFFFF", "#E9D4F2"];

  const flower = (x, y, size, color) => {
    const g = el("g", { transform: `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${between(0, 72).toFixed(0)})` }, blooms);
    for (let k = 0; k < 5; k++) {
      el("ellipse", { cx: 0, cy: -size * 0.55, rx: size * 0.42, ry: size * 0.6, fill: color, stroke: "rgba(120,90,140,.25)", "stroke-width": 0.4, transform: `rotate(${k * 72})` }, g);
    }
    el("circle", { r: size * 0.24, fill: "#F2D58C" }, g);
  };
  const leaf = (x, y, size) => {
    el("ellipse", { cx: x, cy: y, rx: size * 0.45, ry: size, fill: rnd() > 0.5 ? "#7E9A62" : "#94AE74", transform: `rotate(${between(0, 360).toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})` }, leaves);
  };

  for (const [x, y, w] of spots) {
    const n = Math.round(1 + 2 * w);
    for (let i = 0; i < n + 1; i++) leaf(x + between(-11, 11), y + between(-10, 10), between(3, 5.5));
    for (let i = 0; i < n; i++) {
      if (rnd() > 0.35 + (1 - w) * 0.4) {
        flower(x + between(-10, 10), y + between(-9, 9), between(3.2, 6) * (0.7 + 0.3 * w), petalsColors[Math.floor(rnd() * petalsColors.length)]);
      }
    }
  }

  // عناقيد بنفسجية مدلية من القوس، زي الويستيريا
  for (const a of [150, 128, 104, 76, 52, 30]) {
    const r = (a * Math.PI) / 180;
    let x = 100 + 118 * Math.cos(r);
    let y = 100 - 118 * Math.sin(r) + 6;
    const len = Math.round(between(5, 9));
    for (let i = 0; i < len; i++) {
      const s = 3.4 - i * 0.28;
      el("circle", { cx: x + between(-1.5, 1.5), cy: y, r: s, fill: i % 2 ? "#B79AD8" : "#C9B2E4", opacity: 0.95 }, blooms);
      y += s * 1.5;
    }
  }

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
        if (door.classList.contains("open")) startMusic();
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
    if (!audio || !wantMusic || !door.classList.contains("open")) return;
    if (document.hidden) audio.pause();
    else audio.play().catch(() => {});
  });

  // ===== فتح الباب =====
  const open = () => {
    if (door.classList.contains("open")) return;
    door.classList.add("open");
    gate.classList.add("opened");
    startMusic();
    setTimeout(() => {
      document.body.classList.remove("locked");
      $("#down").focus({ preventScroll: true });
    }, 1800);
  };
  door.querySelectorAll(".leaf").forEach((b) => b.addEventListener("click", open));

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
