/* Lightweight same-origin page prefetch on intent. Native links remain the fallback. */
(() => {
  const seen = new Set();
  const warm = link => {
    if (!link || link.target || link.hasAttribute("download")) return;
    let url;
    try { url = new URL(link.href, location.href); } catch (_) { return; }
    if (url.origin !== location.origin || !/\.html?$/.test(url.pathname) || url.pathname === location.pathname || seen.has(url.href)) return;
    seen.add(url.href);
    const hint = document.createElement("link");
    hint.rel = "prefetch";
    hint.href = url.href;
    hint.as = "document";
    document.head.appendChild(hint);
  };
  document.addEventListener("pointerover", event => warm(event.target.closest("a[href]")), { passive: true });
  document.addEventListener("focusin", event => warm(event.target.closest("a[href]")));
})();