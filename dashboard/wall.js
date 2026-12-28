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
      <a class="rt-btn rt-start wl-next" href="#overview">تفاصيل الخطة</a>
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
    <div class="wl-card wl-map">
      <h2 class="wl-h">الخريطة الاستراتيجية<small class="wl-hs">كل ركيزة وأهدافها الاستراتيجية</small></h2>
      <div class="wl-mapbox dash-skeleton" data-draw="wall-map" data-source="pillars goals"></div>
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

  /* الاسم الجديد لإدارة العلاقات العامة والإعلام: «إدارة الاتصال المؤسسي» بنفس اللون (الاسم القديم يبقى لشيت 2026) */
  try { RT.depts["إدارة الاتصال المؤسسي"] = { c: "#22324A", s: "الاتصال المؤسسي" }; RT.depts["إدارة العلاقات العامة والإعلام"].s = "الاتصال المؤسسي"; } catch (e) {}

  /* لوحة سنة أخرى (مثل ?year=2026): تُعدَّل السنة في النصوص الثابتة قبل وصول البيانات */
  const YEAR = window.RATTIL_YEAR || 2027;
  if (YEAR !== 2027) {
    const y = String(YEAR);
    const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walk.nextNode())) if (node.nodeValue.includes("2027")) node.nodeValue = node.nodeValue.replace(/2027/g, y);
    document.querySelectorAll("[aria-label*='2027'],[title*='2027']").forEach((el) => {
      ["aria-label", "title"].forEach((a) => { const v = el.getAttribute(a); if (v) el.setAttribute(a, v.replace(/2027/g, y)); });
    });
    document.title = document.title.replace(/2027/g, y);
  }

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

  /* الخريطة الاستراتيجية: عمود لكل ركيزة بعرض يتناسب مع عدد أهدافها، وتحت نسبة الركيزة حلقة لكل هدف */
  const PCOL = { "تعليم قرآني مميز": "#A47A36", "حضور مجتمعي واسع": "#22324A", "الاستدامة المالية": "#B5653A", "الممكنات": "#2E7D57" };
  const SHORTG = [["بناء مشاريع قرآنية", "بناء مشاريع قرآنية نوعية"], ["رفع جودة نواتج", "رفع جودة نواتج التعلم"], ["توسيع قاعدة المستفيدين", "توسيع قاعدة المستفيدين"], ["تعزيز الشراكات", "تعزيز الشراكات المجتمعية"], ["تنويع مصادر الإيراد", "تنويع مصادر الإيراد"], ["تطوير مبادرات تحقق كفاءة", "زيادة الإيرادات الذاتية"], ["تعزيز قدرات الكوادر الإدارية", "تأهيل الكوادر الإدارية"], ["تطوير الأنظمة التقنية", "الأنظمة التقنية والحوكمة"], ["بناء وتطوير قدرات الكوادر التعليمية", "تأهيل الكوادر التعليمية"]];
  const gshort = (g) => { const h = SHORTG.find(([k]) => g.startsWith(k)); return h ? h[1] : g.split(/\s+/).slice(0, 4).join(" "); };
  const NS = "http://www.w3.org/2000/svg";
  const ring = (pct, c) => {
    const R = 42, L = 2 * Math.PI * R, f = Math.max(0, Math.min(1, pct || 0));
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", "0 0 100 100");
    svg.classList.add("wl-gsvg");
    const bg = document.createElementNS(NS, "circle");
    bg.setAttribute("cx", 50); bg.setAttribute("cy", 50); bg.setAttribute("r", R); bg.setAttribute("class", "wl-gbg");
    const arc = document.createElementNS(NS, "circle");
    arc.setAttribute("cx", 50); arc.setAttribute("cy", 50); arc.setAttribute("r", R); arc.setAttribute("class", "wl-garc");
    arc.style.stroke = c;
    arc.style.strokeDasharray = L;
    arc.style.strokeDashoffset = L * (1 - f);
    arc.dataset.len = L;
    svg.append(bg, arc);
    return svg;
  };
  dash.draw("wall-map", (el) => {
    const P = dash.data("pillars"), G = dash.data("goals");
    const st = P.status !== "ok" ? P.status : G.status;
    RT.unskel(el, st);
    if (st === "error") return RT.failed(el);
    if (st !== "ok") { el.textContent = "—"; return; }
    const cols = P.data.map((p) => ({ p, goals: G.data.filter((g) => g["الركيزة"] === p["الركيزة"]) }));
    el.style.gridTemplateColumns = cols.map((c) => `minmax(0,${Math.max(1, c.goals.length)}fr)`).join(" ");
    el.replaceChildren(...cols.map(({ p, goals }) => {
      const c = PCOL[p["الركيزة"]] || "#A0743F";
      const col = document.createElement("div");
      col.className = "wl-pcol";
      col.style.setProperty("--c", c);
      const head = document.createElement("div");
      head.className = "wl-phead";
      const nm = document.createElement("span");
      nm.className = "wl-pn";
      nm.textContent = p["الركيزة"];
      const v = document.createElement("b");
      v.className = "wl-tv wl-pv";
      v.textContent = RT.pct(p["نسبة_الإنجاز"]);
      const bar = document.createElement("div");
      bar.className = "rt-bar";
      const i = document.createElement("i");
      i.style.width = Math.min(100, 100 * (p["نسبة_الإنجاز"] || 0)) + "%";
      i.style.background = c;
      bar.appendChild(i);
      const m = document.createElement("small");
      m.className = "wl-tm";
      m.textContent = `${p["المؤشرات_المكتملة"] ?? 0} مكتمل من ${p["عدد_المؤشرات"] ?? 0} مؤشرات · ${goals.length} أهداف`;
      head.append(nm, v, bar, m);
      const row = document.createElement("div");
      row.className = "wl-grow";
      goals.forEach((g) => {
        const it = document.createElement("div");
        it.className = "wl-gitem";
        it.title = g["الهدف"];
        const box = document.createElement("div");
        box.className = "wl-gbox";
        box.appendChild(ring(g["نسبة_الإنجاز"], c));
        const gv = document.createElement("b");
        gv.className = "wl-gv";
        gv.textContent = g["نسبة_الإنجاز"] == null ? "—" : RT.pct(g["نسبة_الإنجاز"]);
        box.appendChild(gv);
        const gn = document.createElement("span");
        gn.className = "wl-gn";
        gn.textContent = gshort(g["الهدف"]);
        it.append(box, gn);
        row.appendChild(it);
      });
      col.append(head, row);
      return col;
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

  /* حركة العدّاد: كل الأرقام تنطلق معاً من 0 إلى القيمة المحققة في 2.2 ثانية، والأشرطة والأعمدة تمتلئ معها */
  /* رسم الحلقات بنفس مدة العدّاد (2.2 ثانية) حتى تكتمل كل الأرقام والرسوم معاً */
  try {
    const dur0 = d3.transition.prototype.duration;
    d3.transition.prototype.duration = function (v) { return arguments.length ? dur0.call(this, v === 1400 ? 2200 : v) : dur0.call(this); };
  } catch (e) {}
  const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const ease = (t) => 1 - Math.pow(1 - t, 3);
  const countUp = (el, delay) => {
    const txt = (el.textContent || "").trim();
    const m = txt.match(/^(-?[\d,]+(?:\.(\d+))?)(%?)$/);
    if (!m) return;
    const target = Number(m[1].replace(/,/g, ""));
    if (!Number.isFinite(target)) return;
    const dec = m[2] ? m[2].length : 0, suf = m[3];
    const fmt = (v) => v.toLocaleString("en-US", { minimumFractionDigits: dec, maximumFractionDigits: dec }) + suf;
    const dur = 2200;
    el.textContent = fmt(0);
    const t0 = performance.now() + delay;
    const step = (now) => {
      const p = Math.min(1, Math.max(0, (now - t0) / dur));
      el.textContent = fmt(target * ease(p));
      if (p < 1) requestAnimationFrame(step); else el.textContent = txt;
    };
    requestAnimationFrame(step);
  };
  const fill = (el, prop, delay) => {
    const end = el.style[prop];
    if (!end) return;
    el.style.transition = "none";
    el.style[prop] = "0%";
    void el.offsetWidth;
    el.style.transition = `${prop} 2.2s cubic-bezier(.22,1,.36,1) ${delay}ms`;
    el.style[prop] = end;
  };
  const animate = () => {
    if (calm()) return;
    const wall = document.getElementById("wall");
    if (!wall) return;
    wall.querySelectorAll(".rt-ring-val, .wl-tv, .rt-oc .n, .rt-goal-v, .wl-gv").forEach((el, i) => countUp(el, 0));
    wall.querySelectorAll(".rt-bar > i, .rt-goal-track > i").forEach((el, i) => fill(el, "width", 0));
    wall.querySelectorAll(".rt-ocol > i").forEach((el, i) => fill(el, "height", 0));
    wall.querySelectorAll(".wl-garc").forEach((el) => {
      const end = el.style.strokeDashoffset;
      el.style.transition = "none";
      el.style.strokeDashoffset = el.dataset.len;
      void el.getBoundingClientRect();
      el.style.transition = "stroke-dashoffset 2.2s cubic-bezier(.22,1,.36,1)";
      el.style.strokeDashoffset = end;
    });
  };
  /* إعادة العرض كاملاً: الحلقات تُرسم من جديد ثم تبدأ العدّادات */
  const replay = () => {
    if (calm()) return;
    const ok = dash.data("overall").status === "ok";
    if (!ok) return;
    document.querySelectorAll("#wall .rt-ringbox").forEach((b) => { delete b.dataset.played; });
    dash.setParams({});
    setTimeout(animate, 0);
  };
  let first = true;
  dash.onData(() => {
    if (window.RATTIL_MODE !== "screen") return;
    if (!first || dash.data("overall").status !== "ok") return;
    first = false;
    setTimeout(animate, 0);
  });
  document.addEventListener("click", (e) => { if (e.target.closest("#show-start")) setTimeout(replay, 60); });
  /* رابط الكمبيوتر: لوحة المقر في أعلى الصفحة، ونفس العدّاد لها ولأقسام الركائز والإدارات والمسؤولين عند ظهور كل قسم على الشاشة */
  if (window.RATTIL_MODE !== "screen" && "IntersectionObserver" in window) {
    const SECTIONS = [
      ["#wall", ".wl-tv", null, null, true],
      ["#pillars-sec", ".rt-big", ".rt-bar > i", null],
      ["#depts-sec", ".rt-big", ".rt-stack > i", null],
      ["#owners-sec", ".rt-oc .n", null, ".rt-ocol > i"],
    ];
    const ready = (sec, q) => [...sec.querySelectorAll(q)].some((el) => /\d/.test(el.textContent || ""));
    const run = (sec, cfg) => {
      if (calm() || !ready(sec, cfg[1])) return false;
      if (cfg[4]) { replay(); return true; }
      sec.querySelectorAll(cfg[1]).forEach((el, i) => countUp(el, 0));
      if (cfg[2]) sec.querySelectorAll(cfg[2]).forEach((el, i) => fill(el, "width", 0));
      if (cfg[3]) sec.querySelectorAll(cfg[3]).forEach((el, i) => fill(el, "height", 0));
      return true;
    };
    const state = new Map();
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        const st = state.get(en.target);
        if (!st) return;
        if (en.isIntersecting) {
          if (!st.shown) st.shown = run(en.target, st.cfg);
          st.visible = true;
        } else {
          st.visible = false;
          st.shown = false;
        }
      });
    }, { threshold: 0.3 });
    window.addEventListener("DOMContentLoaded", () => {
      SECTIONS.forEach((cfg) => {
        const sec = document.querySelector(cfg[0]);
        if (!sec) return;
        state.set(sec, { cfg, shown: false, visible: false });
        io.observe(sec);
      });
    });
    /* إذا ظهر القسم قبل وصول البيانات، يبدأ العدّاد حين تصل */
    dash.onData(() => setTimeout(() => {
      state.forEach((st, sec) => { if (st.visible && !st.shown) st.shown = run(sec, st.cfg); });
    }, 0));
  }
  /* رابط الكمبيوتر: تصدير التقارير PDF من نافذة الطباعة في المتصفح */
  if (window.RATTIL_MODE !== "screen") {
    const rep = document.getElementById("reports");
    const card = rep && rep.querySelector(".rt-repcard");
    if (card) {
      const steps = card.querySelector(".rt-steps");
      if (steps) steps.innerHTML = `
        <li>اختر نوع التقرير، وللتقرير الشهري اختر الشهر من «قياس حتى شهر» في قسم المؤشرات الرئيسية.</li>
        <li>اضغط «تصدير PDF»، ثم اختر في نافذة الطباعة «حفظ بتنسيق PDF».</li>
        <li>يُطبع التقرير المختار وحده بترويسة الجمعية وتاريخ الإصدار.</li>`;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "rt-btn rt-start wl-print";
      btn.textContent = "تصدير PDF";
      btn.addEventListener("click", () => window.print());
      card.appendChild(btn);
    }
    /* أول قسم في التقرير المختار لا يبدأ بصفحة جديدة، حتى لا تبقى الصفحة الأولى فارغة تحت الترويسة */
    const markFirst = () => {
      const sel = document.getElementById("f-report");
      const kind = (sel && sel.value) || "full";
      document.querySelectorAll(".rt-print-first").forEach((el) => el.classList.remove("rt-print-first"));
      const first = [...document.querySelectorAll(".rt .rt-hero, .rt .rt-sec")].find((el) => el.classList.contains("in-" + kind));
      if (first) first.classList.add("rt-print-first");
    };
    window.addEventListener("beforeprint", markFirst);
    document.addEventListener("change", (e) => { if (e.target.id === "f-report") markFirst(); });
    markFirst();
  }
  /* شاشة المقر: تُعاد الحركة كل 10 دقائق حتى تبقى الشاشة حيّة */
  if (window.RATTIL_MODE === "screen") setInterval(replay, 10 * 60 * 1000);
})();
