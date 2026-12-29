/* Restaurant Berlinchen – quiet motion, shared by all pages.
   Everything here is decoration: without this file, or with "reduce motion",
   the page shows all content at once. The <head> sets html.js before CSS hides anything. */
{
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const root = document.documentElement;

/* Photos fade in once loaded */
document.querySelectorAll('main img').forEach(i => {
  if (reduce || (i.complete && i.naturalWidth)) return;
  i.classList.add('warte', 'da');
  const show = () => i.classList.remove('warte');
  i.addEventListener('load', show, { once: true });
  i.addEventListener('error', show, { once: true });
});

if (reduce || !('IntersectionObserver' in window)) {
  root.classList.remove('motion');
} else {
  /* Scroll reveal: elements with data-reveal rise in once.
     Children of [data-reveal-stagger] follow one after another, like a menu card being laid out. */
  document.querySelectorAll('[data-reveal-stagger]').forEach(g =>
    [...g.children].forEach((c, n) => { c.setAttribute('data-reveal', ''); c.style.setProperty('--n', Math.min(n, 8)); }));

  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('sichtbar');
    io.unobserve(e.target);
  }), { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });

  document.querySelectorAll('[data-reveal], .schrift, .ruf .ha').forEach(el => io.observe(el));

  /* Safety net: never leave content hidden (e.g. printing, odd browsers) */
  addEventListener('beforeprint', () => document.querySelectorAll('[data-reveal]').forEach(el => el.classList.add('sichtbar')));
  setTimeout(() => document.querySelectorAll('[data-reveal]').forEach(el => {
    const r = el.getBoundingClientRect();
    if (r.top < innerHeight && r.bottom > 0) el.classList.add('sichtbar');
  }), 1500);
}
}
