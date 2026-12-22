/* قفل بسيط لرابط الكمبيوتر بكلمة مرور (لا تُحفظ كلمة المرور نفسها هنا، فقط بصمتها).
   ملاحظة: هذا قفل للعرض فقط، لأن الصفحة ثابتة على GitHub. */
(function () {
  const HASH = "66eba0f8578c53acb353d399405165153f066adaf9c6567bdd25b31fceb8a83e";
  const KEY = "rattil-dash-unlock";
  let ok = false;
  try { ok = localStorage.getItem(KEY) === HASH; } catch (e) {}
  if (ok) return;
  document.documentElement.classList.add("rt-locked");
  document.write(`<style>
html.rt-locked #dash-root{display:none}
.rt-gate{min-height:100vh;display:flex;align-items:center;justify-content:center;background:#FAF7F1;padding:24px;box-sizing:border-box;direction:rtl;font-family:"thmanyah sans","Thmanyah Sans","IBM Plex Sans Arabic",system-ui,sans-serif}
html:not(.rt-locked) .rt-gate{display:none}
.rt-gate form{background:#fff;border:1px solid #ECE4D5;border-radius:22px;box-shadow:0 1px 2px rgba(59,40,20,.04),0 18px 40px -20px rgba(59,40,20,.25);padding:36px 32px;width:min(100%,380px);display:flex;flex-direction:column;align-items:center;gap:14px;text-align:center}
.rt-gate img{height:84px}
.rt-gate h1{margin:4px 0 0;font-family:"thmanyah serif display","Thmanyah Serif Display","Amiri",serif;font-weight:900;font-size:26px;color:#3B2814}
.rt-gate p{margin:0;color:#776C5F;font-size:14px}
.rt-gate input{width:100%;box-sizing:border-box;font:inherit;font-size:22px;letter-spacing:.4em;text-align:center;padding:12px;border:1px solid #ECE4D5;border-radius:14px;background:#FAF7F1;color:#3B2814;direction:ltr}
.rt-gate input:focus{outline:2px solid #C49958;outline-offset:1px}
.rt-gate button{width:100%;font:inherit;font-size:16px;font-weight:700;padding:12px;border:0;border-radius:14px;background:#3B2814;color:#fff;cursor:pointer}
.rt-gate button:hover{background:#6E4A1F}
.rt-gate .err{color:#7A2E2A;font-size:14px;min-height:1.4em}
</style>`);
  const sha = async (t) => {
    const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t));
    return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
  };
  window.addEventListener("DOMContentLoaded", () => {
    const g = document.createElement("div");
    g.className = "rt-gate";
    g.innerHTML = `<form autocomplete="off">
      <img src="logo.svg" alt="شعار جمعية رتّل">
      <h1>لوحة أداء الخطة ${window.RATTIL_YEAR || 2027}</h1>
      <p>أدخل كلمة المرور لعرض اللوحة</p>
      <input type="password" inputmode="numeric" aria-label="كلمة المرور" required>
      <span class="err" role="alert"></span>
      <button type="submit">دخول</button>
    </form>`;
    document.body.prepend(g);
    const f = g.querySelector("form"), i = g.querySelector("input"), err = g.querySelector(".err");
    i.focus();
    f.addEventListener("submit", async (e) => {
      e.preventDefault();
      let h = "";
      try { h = await sha(i.value.trim()); } catch (x) {}
      if (h === HASH) {
        try { localStorage.setItem(KEY, HASH); } catch (x) {}
        document.documentElement.classList.remove("rt-locked");
        g.remove();
        try { window.scrollTo(0, 0); } catch (x) {}
      } else {
        err.textContent = "كلمة المرور غير صحيحة. حاول مرة أخرى.";
        i.select();
      }
    });
  });
})();
