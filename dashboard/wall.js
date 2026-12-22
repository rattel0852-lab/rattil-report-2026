/* شاشة المقر: صفحة واحدة تجمع نسب الأداء والركائز والإدارات والمسؤولين */
(function () {
  const HTML = `
<section id="wall" class="rt-showonly rt-wall" aria-label="شاشة المقر">
  <header class="wl-head">
    <div class="wl-brand">
      <img class="wl-logo" src="logo.svg" alt="شعار جمعية رتّل">
      <div>
        <h1 class="wl-title">لوحة أداء الخطة التشغيلية 2027</h1>
        <p class="wl-sub">جمعية رتّل لتحفيظ القرآن الكريم بنجران</p>
      </div>
    </div>
    <div class="wl-meta">
      <div class="wl-clock"><b id="wl-time">—</b><span id="wl-date">—</span></div>
      <span class="rt-fresh" data-draw="fresh">—</span>
      <button type="button" class="rt-btn wl-exit" id="wall-exit">خروج</button>
    </div>
  </header>
  <div class="wl-grid">
    <div class="wl-card wl-rings">
      <h2 class="wl-h">نسب الأداء</h2>
      <div class="rt-ring xl wl-main"><div class="rt-ringbox dash-skeleton" data-draw="ring" data-col="العام" data-source="overall"></div><span class="rt-ring-lbl">الأداء العام</span></div>
      <div class="wl-two">
        <div class="rt-ring"><div class="rt-ringbox dash-skeleton" data-draw="ring" data-col="الاستراتيجي" data-source="overall"></div><span class="rt-ring-lbl">الاستراتيجي</span></div>
        <div class="rt-ring"><div class="rt-ringbox dash-skeleton" data-draw="ring" data-col="التشغيلي" data-source="overall"></div><span class="rt-ring-lbl">التشغيلي</span></div>
      </div>
    </div>
    <div class="wl-card wl-pil">
      <h2 class="wl-h">إنجاز الركائز الاستراتيجية</h2>
      <div class="wl-tiles dash-skeleton" data-draw="wall-tiles" data-src="pillars"></div>
    </div>
    <div class="wl-card wl-dep">
      <h2 class="wl-h">إنجاز الإدارات</h2>
      <div class="wl-tiles dash-skeleton" data-draw="wall-tiles" data-src="depts"></div>
    </div>
    <div class="wl-card wl-own">
      <h2 class="wl-h">أداء المسؤولين</h2>
      <div class="rt-own dash-skeleton" data-draw="owners" data-source="ownerStats"></div>
    </div>
  </div>
</section>`;

  document.querySelectorAll(".rt").forEach((rt) => rt.insertAdjacentHTML("afterbegin", HTML));

  dash.draw("wall-tiles", (el) => {
    const src = el.getAttribute("data-src");
    const r = dash.data(src);
    RT.unskel(el, r.status);
    if (r.status === "error") return RT.failed(el);
    if (r.status !== "ok") { el.textContent = "—"; return; }
    const isP = src === "pillars";
    el.replaceChildren(...r.data.map((row) => {
      const name = isP ? row["الركيزة"] : row["الإدارة"];
      const d = isP ? { c: "#22324A", s: name } : (RT.depts[name] || { c: "#A0743F", s: name });
      const pct = row["نسبة_الإنجاز"];
      const t = document.createElement("div");
      t.className = "wl-tile";
      t.style.setProperty("--c", d.c);
      const n = document.createElement("span");
      n.className = "wl-tn";
      n.textContent = d.s;
      const v = document.createElement("b");
      v.className = "wl-tv";
      v.textContent = RT.pct(pct);
      const bar = document.createElement("div");
      bar.className = "rt-bar";
      const i = document.createElement("i");
      i.style.width = Math.min(100, 100 * (pct || 0)) + "%";
      i.style.background = d.c;
      bar.appendChild(i);
      const m = document.createElement("small");
      m.className = "wl-tm";
      m.textContent = isP
        ? `${row["المؤشرات_المكتملة"] ?? 0} مكتمل من ${row["عدد_المؤشرات"] ?? 0} مؤشرات`
        : `${row["الأنشطة_المكتملة"] ?? 0} مكتمل من ${row["عدد_الأنشطة"] ?? 0} نشاطاً`;
      t.append(n, v, bar, m);
      return t;
    }));
  });

  const tick = () => {
    const now = new Date();
    let time = "", date = "";
    try { time = now.toLocaleTimeString("ar-SA-u-nu-latn", { hour: "numeric", minute: "2-digit", timeZone: "Asia/Riyadh" }); } catch (e) { time = now.toTimeString().slice(0, 5); }
    try {
      date = now.toLocaleDateString("ar-SA-u-ca-islamic-umalqura-nu-latn", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Riyadh" })
        + " · " + now.toLocaleDateString("ar-SA-u-ca-gregory-nu-latn", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Riyadh" });
    } catch (e) {}
    const a = document.getElementById("wl-time"), b = document.getElementById("wl-date");
    if (a) a.textContent = time;
    if (b) b.textContent = date;
  };
  tick();
  setInterval(tick, 20000);
})();
