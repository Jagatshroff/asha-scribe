// Moves the specular highlight with the pointer, or with scroll on touch
// screens (no motion-sensor permission needed). Skipped for Reduce Motion.
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const surfaces = () => document.querySelectorAll('.lg-card, .lg-btn');
  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    for (const el of surfaces()) {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--lg-mx', `${((e.clientX - r.left) / r.width) * 100}%`);
      el.style.setProperty('--lg-my', `${((e.clientY - r.top) / r.height) * 100}%`);
    }
  }, { passive: true });
  let queued = false;
  addEventListener('scroll', () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      for (const el of surfaces()) {
        const r = el.getBoundingClientRect();
        const t = Math.min(1, Math.max(0, r.top / innerHeight));
        el.style.setProperty('--lg-my', `${-20 + t * 40}%`);
      }
    });
  }, { passive: true });
})();
