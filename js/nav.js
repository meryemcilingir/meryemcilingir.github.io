/* nav.js — page transitions between the home page and the case studies.
   Browsers with cross-document View Transitions use the CSS rule (@view-transition) and need nothing here.
   Others get a short curtain: it covers the page on click and lifts on the next page (html.curtain-in, set in <head>). */
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || 'onpagereveal' in window) return;
  const d = document;
  addEventListener('pageshow', e => { if (e.persisted) d.querySelectorAll('.curtain').forEach(c => c.remove()); });
  d.addEventListener('click', e => {
    const a = e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target || a.hasAttribute('download')) return;
    const u = new URL(a.href, location.href);
    if (u.origin !== location.origin || u.pathname === location.pathname || !/(\.html|\/)$/.test(u.pathname)) return;
    e.preventDefault();
    const c = d.createElement('div'); c.className = 'curtain'; d.body.appendChild(c);
    requestAnimationFrame(() => requestAnimationFrame(() => c.classList.add('on')));
    try { sessionStorage.setItem('curtain', '1'); } catch (_) {}
    setTimeout(() => { location.href = u.href; }, 460);
  });
})();
