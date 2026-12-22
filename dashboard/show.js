/* شاشة المقر (#wall): صفحة واحدة ثابتة.
   رابط المقر (screen.html) يفتحها دائماً، ورابط الكمبيوتر يفتحها بزر «عرض على شاشة المقر». */
document.querySelectorAll(".rt").forEach((rt) => {
  const screenMode = window.RATTIL_MODE === "screen";
  const wide = matchMedia("(min-width: 1024px)");
  const start = () => {
    rt.classList.add("rt-show");
    rt.querySelectorAll(".rt-page.on").forEach((p) => p.classList.remove("on"));
    try { window.scrollTo(0, 0); } catch (e) {}
    try {
      const d = document.documentElement;
      if (d.requestFullscreen && !document.fullscreenElement) d.requestFullscreen().catch(() => {});
    } catch (e) {}
  };
  const stop = () => {
    if (screenMode) return;
    rt.classList.remove("rt-show");
    try { if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(() => {}); } catch (e) {}
  };
  document.addEventListener("click", (e) => {
    if (e.target.closest("#show-start")) start();
    else if (e.target.closest("#show-exit, #wall-exit")) stop();
    else if (screenMode && !document.fullscreenElement) start();
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && rt.classList.contains("rt-show")) stop(); });
  if (!screenMode && wide.addEventListener) wide.addEventListener("change", (e) => { if (!e.matches) stop(); });
  if (screenMode) start();
});
