/* وضع شاشة المقر: صفحة واحدة ثابتة (#wall) بلا تقليب، يبدأ تلقائياً على الشاشات العريضة */
document.querySelectorAll(".rt").forEach((rt) => {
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
    rt.classList.remove("rt-show");
    try { if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(() => {}); } catch (e) {}
  };
  document.addEventListener("click", (e) => {
    if (e.target.closest("#show-start")) start();
    else if (e.target.closest("#show-exit, #wall-exit")) stop();
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && rt.classList.contains("rt-show")) stop(); });
  if (wide.addEventListener) wide.addEventListener("change", (e) => { if (!e.matches) stop(); });
  if (location.hash === "#screen" && wide.matches) start();
});
