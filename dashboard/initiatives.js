/* قسم المبادرات: نسبة إنجاز كل مبادرة كما يحسبها الشيت (عمود «نسبة إنجاز المبادرة» في الخطة الشاملة)،
   مع مؤشراتها ومستهدفاتها وعدد أنشطتها المكتملة. لا يضيف القسم أي حساب جديد للنسبة. */
(function () {
  const Y = window.RY || window.RATTIL_YEAR || 2027;
  const SEC = `
<section id="inits-sec" class="rt-page rt-sec in-full in-board in-strat band bd-ivory pt-navy">
  <h2 class="rt-h2">المبادرات</h2>
  <p class="rt-sub">نسبة إنجاز كل مبادرة كما في الشيت، ومؤشراتها ومستهدف ${Y}، وأنشطتها المكتملة. اضغط «المؤشرات» لعرض مؤشرات المبادرة.</p>
  <div class="rt-grid rt-inits dash-skeleton" data-draw="initiatives" data-source="initiatives"></div>
</section>`;
  const after = document.getElementById("pillars-sec");
  if (after) after.insertAdjacentHTML("afterend", SEC);

  /* يقرأ نفس قراءة «الخطة الشاملة»: اسم المبادرة (F) ومؤشرها (G) ومستهدفه (H) وحالة النشاط (AX) ونسبة إنجاز المبادرة (BA) */
  const txt = (v) => (v == null ? "" : String(v).replace(/[\u200e\u200f]/g, "").trim());
  const num = (v) => {
    let t = txt(v).replace(/\s/g, "");
    if (!t) return null;
    const p = t.endsWith("%");
    t = t.replace(/[%,$]/g, "");
    const n = Number(t);
    return Number.isFinite(n) ? (p ? n / 100 : n) : null;
  };
  dash.loader("initRows", {
    from: "activities",
    fn: ({ answer }) => {
      const vals = (answer && (answer.values || (answer.content && answer.content.values))) || [];
      return {
        columns: [],
        rows: vals.slice(1).filter((r) => txt(r[1])).map((r) => ({
          "الإدارة": txt(r[1]), "الركيزة": txt(r[2]), "المبادرة": txt(r[5]), "مؤشر_المبادرة": txt(r[6]),
          "مستهدف_مؤشر": num(r[7]), "الحالة": txt(r[49]), "نسبة_المبادرة": num(r[52]),
        })),
      };
    },
  });

  dash.calc("initiatives", {
    inputs: ["initRows"],
    fn: (acts) => {
      const map = new Map();
      acts.forEach((a) => {
        const name = a["المبادرة"];
        if (!name) return;
        let g = map.get(name);
        if (!g) {
          g = { "المبادرة": name, "الركيزة": a["الركيزة"], "الإدارة": a["الإدارة"], "نسبة_الإنجاز": null, inds: new Map(), "عدد_الأنشطة": 0, "الأنشطة_المكتملة": 0 };
          map.set(name, g);
        }
        if (g["نسبة_الإنجاز"] == null && a["نسبة_المبادرة"] != null) g["نسبة_الإنجاز"] = a["نسبة_المبادرة"];
        g["عدد_الأنشطة"]++;
        if (a["الحالة"] === "مكتمل") g["الأنشطة_المكتملة"]++;
        const ind = a["مؤشر_المبادرة"];
        if (ind && !g.inds.has(ind)) g.inds.set(ind, a["مستهدف_مؤشر"]);
      });
      return [...map.values()].map((g) => ({
        ...g,
        "عدد_المؤشرات": g.inds.size,
        "المؤشرات": [...g.inds].map(([n, t]) => ({ n, t })),
      }));
    },
  });

  const fmt = (v, ind) => {
    if (v == null) return "—";
    const pctLike = /نسبة|معدل|زيادة|%/.test(ind) && v <= 1.5;
    return pctLike ? RT.pct(v) : RT.nf(v);
  };

  dash.draw("initiatives", (el) => {
    const r = dash.data("initiatives");
    RT.unskel(el, r.status);
    if (r.status === "error") return RT.failed(el);
    if (r.status !== "ok") { el.textContent = "—"; return; }
    if (!r.data.length) { el.textContent = "لا توجد مبادرات مرتبطة بالأنشطة في الشيت."; return; }
    el.replaceChildren(...r.data.map((g) => {
      const d = RT.depts[g["الإدارة"]] || { c: "#A0743F", s: g["الإدارة"] };
      const pct = g["نسبة_الإنجاز"];
      const done = pct != null && pct >= 1;
      const card = document.createElement("div");
      card.className = "rt-card rt-pill rt-init";
      card.style.setProperty("--c", d.c);
      const top = document.createElement("div");
      top.className = "rt-init-top";
      const pil = document.createElement("small");
      pil.textContent = g["الركيزة"] || "";
      const chip = document.createElement("span");
      chip.className = "rt-chip " + (done ? "done" : "prog");
      chip.textContent = done ? "مكتملة" : "قيد التنفيذ";
      top.append(pil, chip);
      const nm = document.createElement("div");
      nm.className = "rt-pill-name";
      nm.textContent = g["المبادرة"];
      const big = document.createElement("div");
      big.className = "rt-big rt-serif";
      big.textContent = RT.pct(pct);
      const bar = document.createElement("div");
      bar.className = "rt-bar";
      const i = document.createElement("i");
      i.style.width = Math.min(100, 100 * (pct || 0)) + "%";
      i.style.background = d.c;
      bar.appendChild(i);
      const meta = document.createElement("div");
      meta.className = "rt-meta";
      const add = (b, t) => { const s = document.createElement("span"); const x = document.createElement("b"); x.textContent = b; s.append(x, " " + t); meta.appendChild(s); };
      add(d.s, "");
      add(g["عدد_المؤشرات"], "مؤشرات");
      add(`${g["الأنشطة_المكتملة"]}/${g["عدد_الأنشطة"]}`, "نشاط مكتمل");
      const det = document.createElement("details");
      det.className = "rt-init-inds";
      const sum = document.createElement("summary");
      sum.textContent = "المؤشرات";
      const ul = document.createElement("ul");
      g["المؤشرات"].forEach(({ n, t }) => {
        const li = document.createElement("li");
        const s = document.createElement("span");
        s.textContent = n;
        const b = document.createElement("b");
        b.textContent = fmt(t, n);
        b.title = "مستهدف " + Y;
        li.append(s, b);
        ul.appendChild(li);
      });
      det.append(sum, ul);
      card.append(top, nm, big, bar, meta, det);
      return card;
    }));
  });

  window.addEventListener("beforeprint", () => document.querySelectorAll(".rt-init-inds").forEach((d) => { d.open = true; }));

  /* العدّاد من 0 عند ظهور القسم، مثل الركائز والإدارات */
  const sec = document.getElementById("inits-sec");
  if (sec && "IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    let shown = false, visible = false;
    const run = () => {
      const vals = [...sec.querySelectorAll(".rt-big")];
      if (!vals.some((e) => /\d/.test(e.textContent))) return false;
      const ease = (t) => 1 - Math.pow(1 - t, 3);
      vals.forEach((el) => {
        const txt = el.textContent.trim(), m = txt.match(/^(-?[\d,]+(?:\.(\d+))?)(%?)$/);
        if (!m) return;
        const target = Number(m[1].replace(/,/g, "")), dec = m[2] ? m[2].length : 0;
        const t0 = performance.now();
        const step = (now) => {
          const p = Math.min(1, (now - t0) / 2200);
          el.textContent = (target * ease(p)).toLocaleString("en-US", { minimumFractionDigits: dec, maximumFractionDigits: dec }) + m[3];
          if (p < 1) requestAnimationFrame(step); else el.textContent = txt;
        };
        requestAnimationFrame(step);
      });
      sec.querySelectorAll(".rt-bar > i").forEach((b) => {
        const end = b.style.width;
        b.style.transition = "none"; b.style.width = "0%"; void b.offsetWidth;
        b.style.transition = "width 2.2s cubic-bezier(.22,1,.36,1)"; b.style.width = end;
      });
      return true;
    };
    new IntersectionObserver((en) => en.forEach((e) => {
      visible = e.isIntersecting;
      if (visible && !shown) shown = run();
      if (!visible) shown = false;
    }), { threshold: 0.3 }).observe(sec);
    dash.onData(() => setTimeout(() => { if (visible && !shown) shown = run(); }, 0));
  }
})();
