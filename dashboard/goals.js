/* قسم الأهداف الاستراتيجية: نسبة إنجاز كل هدف = متوسط «نسبة إنجاز المؤشر الاستراتيجي» لمؤشراته في تبويب «الخطة الإستراتيجية»،
   والمؤشر اللي ما أُدخل محققه ما يدخل المتوسط. نفس طريقة عمود «نسبة إنجاز الهدف الاستراتيجي» في «إحصائيات». */
(function () {
  const Y = window.RY || window.RATTIL_YEAR || 2027;
  const SEC = `
<section id="goals-sec" class="rt-page rt-sec in-full in-board in-strat band bd-sand pt-gold">
  <h2 class="rt-h2">الأهداف الاستراتيجية</h2>
  <p class="rt-sub">نسبة إنجاز كل هدف استراتيجي في ${Y}، وهي متوسط إنجاز مؤشراته الاستراتيجية. الخط العمودي يمثل 100%.</p>
  <div class="rt-card rt-goals-card"><div class="rt-goals dash-skeleton" data-draw="goals" data-source="goals"></div></div>
</section>`;
  /* يُضاف القسم بعد تحميل الصفحة حتى يأتي مباشرة بعد الركائز وقبل المبادرات */
  const mount = () => {
    const after = document.getElementById("pillars-sec");
    if (after && !document.getElementById("goals-sec")) after.insertAdjacentHTML("afterend", SEC);
    counter();
  };

  const SHORT = [
    ["بناء مشاريع قرآنية", "بناء مشاريع قرآنية نوعية"],
    ["رفع جودة نواتج", "رفع جودة نواتج التعلم القرآني"],
    ["توسيع قاعدة المستفيدين", "توسيع قاعدة المستفيدين"],
    ["تعزيز الشراكات", "تعزيز الشراكات المجتمعية والإعلامية"],
    ["تنويع مصادر الإيراد", "تنويع مصادر الإيراد"],
    ["تطوير مبادرات تحقق كفاءة", "زيادة مصادر الإيرادات الذاتية"],
    ["تعزيز قدرات الكوادر الإدارية", "تعزيز قدرات الكوادر الإدارية"],
    ["تطوير الأنظمة التقنية", "تطوير الأنظمة التقنية والإدارية"],
    ["بناء وتطوير قدرات الكوادر التعليمية", "بناء قدرات الكوادر التعليمية"],
  ];
  const short = (g) => {
    const hit = SHORT.find(([k]) => g.startsWith(k));
    return hit ? hit[1] : g.split(/\s+/).slice(0, 5).join(" ");
  };
  const PC = { "تعليم قرآني مميز": "#A47A36", "حضور مجتمعي واسع": "#22324A", "الاستدامة المالية": "#B5653A", "الممكنات": "#2E7D57" };

  dash.calc("goals", {
    inputs: ["strategy"],
    fn: (rows) => {
      const map = new Map();
      rows.forEach((r) => {
        const g = r["الهدف"];
        if (!g) return;
        let o = map.get(g);
        if (!o) { o = { "الهدف": g, "الركيزة": r["الركيزة"], vals: [], "عدد_المؤشرات": 0, "المتحققة": 0 }; map.set(g, o); }
        o["عدد_المؤشرات"]++;
        if (r["المحقق"] != null && r["نسبة_الإنجاز"] != null) {
          /* النسبة المعروضة في الشيت مقرّبة؛ نعيد حسابها من المحقق ÷ مستهدف السنة إذا طابقتها، لدقة أعلى */
          const t = r["سنة_" + Y], shown = r["نسبة_الإنجاز"];
          const exact = typeof t === "number" && t > 0 ? r["المحقق"] / t : null;
          const v = exact != null && Math.abs(exact - shown) <= 0.01 ? exact : shown;
          o.vals.push(v);
          if (v >= 1) o["المتحققة"]++;
        }
      });
      return [...map.values()]
        .map((o) => ({ ...o, "نسبة_الإنجاز": o.vals.length ? o.vals.reduce((a, b) => a + b, 0) / o.vals.length : null }))
        .sort((a, b) => (b["نسبة_الإنجاز"] ?? -1) - (a["نسبة_الإنجاز"] ?? -1));
    },
  });

  dash.draw("goals", (el) => {
    const r = dash.data("goals");
    RT.unskel(el, r.status);
    if (r.status === "error") return RT.failed(el);
    if (r.status !== "ok") { el.textContent = "—"; return; }
    if (!r.data.length) { el.textContent = "لا توجد أهداف في تبويب الخطة الإستراتيجية."; return; }
    const max = Math.max(1.2, ...r.data.map((g) => g["نسبة_الإنجاز"] || 0));
    const legend = document.createElement("div");
    legend.className = "rt-legend rt-goals-legend";
    [...new Set(r.data.map((g) => g["الركيزة"]))].forEach((p) => {
      const s = document.createElement("span");
      s.style.setProperty("--c", PC[p] || "#A0743F");
      s.textContent = p;
      legend.appendChild(s);
    });
    const list = document.createElement("ol");
    list.className = "rt-goal-list";
    list.style.setProperty("--t", (100 / max) + "%");
    r.data.forEach((g) => {
      const pct = g["نسبة_الإنجاز"];
      const li = document.createElement("li");
      li.className = "rt-goal";
      li.style.setProperty("--c", PC[g["الركيزة"]] || "#A0743F");
      li.title = g["الهدف"];
      const nm = document.createElement("div");
      nm.className = "rt-goal-nm";
      const b = document.createElement("b");
      b.textContent = short(g["الهدف"]);
      const sm = document.createElement("small");
      sm.textContent = `${g["الركيزة"]} · ${g["المتحققة"]} من ${g["عدد_المؤشرات"]} مؤشرات متحققة`;
      nm.append(b, sm);
      const track = document.createElement("div");
      track.className = "rt-goal-track";
      const i = document.createElement("i");
      i.style.width = (100 * Math.min(max, pct || 0) / max) + "%";
      const v = document.createElement("span");
      v.className = "rt-goal-v rt-big";
      v.textContent = pct == null ? "—" : RT.pct(pct);
      track.append(i);
      li.append(nm, track, v);
      list.appendChild(li);
    });
    el.replaceChildren(legend, list);
  });

  /* العدّاد من 0 عند ظهور القسم */
  function counter() {
  const sec = document.getElementById("goals-sec");
  if (sec && "IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    let shown = false;
    const run = () => {
      const vals = [...sec.querySelectorAll(".rt-goal-v")];
      if (!vals.some((e) => /\d/.test(e.textContent))) return false;
      const ease = (t) => 1 - Math.pow(1 - t, 3);
      vals.forEach((el) => {
        const txt = el.textContent.trim(), m = txt.match(/^(-?[\d,]+(?:\.(\d+))?)(%?)$/);
        if (!m) return;
        const target = Number(m[1].replace(/,/g, "")), dec = m[2] ? m[2].length : 0, t0 = performance.now();
        const step = (now) => {
          const p = Math.min(1, (now - t0) / 2000);
          el.textContent = (target * ease(p)).toLocaleString("en-US", { minimumFractionDigits: dec, maximumFractionDigits: dec }) + m[3];
          if (p < 1) requestAnimationFrame(step); else el.textContent = txt;
        };
        requestAnimationFrame(step);
      });
      return true;
    };
    new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting && !shown) shown = run(); }), { threshold: 0.3 }).observe(sec);
    dash.onData(() => { if (shown) return; const b = sec.getBoundingClientRect(); if (b.top < innerHeight && b.bottom > 0) setTimeout(() => { if (!shown) shown = run(); }, 60); });
  }
  }
  if (document.readyState === "complete") mount(); else window.addEventListener("DOMContentLoaded", mount);
})();
