// Shared 3D pointer motion. Tiny and cheap: one delegated, rAF-throttled pointermove listener.
// It only runs on devices with a real mouse and when the visitor has not asked for less motion.
// Usage: add data-tilt="8" (max degrees) to any element, even ones built later by JavaScript.
// It sets --rx, --ry, --gx, --gy on that element; CSS decides what moves (.tilt and .hero-card in portal.css).
(function () {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var VARS = ['--rx', '--ry', '--gx', '--gy'];
  var cur = null, raf = 0, last = null;

  function reset(el) {
    if (!el) return;
    el.classList.remove('is-tilting');
    VARS.forEach(function (v) { el.style.removeProperty(v); });
  }

  function apply() {
    raf = 0;
    if (!cur || !last) return;
    var max = parseFloat(cur.getAttribute('data-tilt')) || 8;
    var r = cur.getBoundingClientRect();
    var x = (last.clientX - r.left) / r.width;
    var y = (last.clientY - r.top) / r.height;
    cur.style.setProperty('--ry', ((x - 0.5) * 2 * max).toFixed(2) + 'deg');
    cur.style.setProperty('--rx', ((0.5 - y) * 2 * max).toFixed(2) + 'deg');
    cur.style.setProperty('--gx', (x * 100).toFixed(1) + '%');
    cur.style.setProperty('--gy', (y * 100).toFixed(1) + '%');
    cur.classList.add('is-tilting');
  }

  document.addEventListener('pointermove', function (e) {
    var t = e.target.closest ? e.target.closest('[data-tilt]') : null;
    if (t !== cur) { reset(cur); cur = t; }
    if (!cur) return;
    last = e;
    if (!raf) raf = requestAnimationFrame(apply);
  }, { passive: true });

  // Pointer left the window: settle the card back.
  document.documentElement.addEventListener('mouseleave', function () {
    if (raf) cancelAnimationFrame(raf);
    raf = 0; reset(cur); cur = null;
  });
})();
