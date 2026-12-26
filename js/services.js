/* =========================================================
   SERVICES — pinned list + one showcase card
   Scrolling lights the list row by row; the card on the right turns to
   that service: number, one slowly turning object, description. Hovering
   a row previews it, clicking scrolls to it. Only one object is ever on
   show, and it changes with a soft turn-and-fade.
   ========================================================= */
import { showObjects } from './objects.js';

const $ = id => document.getElementById(id);
const wrap = $('svcs'), list = $('svcList'), show = $('svcShow'), canvas = $('svcGl'), bars = $('svcBars');
const S = window.NYSKAP.services, N = S.length, pad2 = n => String(n).padStart(2, '0');
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- markup ---------- */
list.innerHTML = S.map((s, i) => `
  <button type="button" class="svcs__row" data-i="${i}">
    <span class="svcs__n">${pad2(i + 1)}</span><span class="svcs__name">${s.name}</span><span class="svcs__ico" aria-hidden="true">${s.icon}</span>
  </button>`).join('');
show.insertAdjacentHTML('beforeend', S.map((s, i) => `
  <div class="svcs__panel">
    <span class="svcs__big" aria-hidden="true">${pad2(i + 1)}</span>
    <span class="svcs__fallback" aria-hidden="true">${s.icon}</span>
    <h4 class="svcs__pname">${s.name}</h4>
    <p class="svcs__desc">${s.desc}</p>
    <p class="svcs__tags">${s.tags.join(' · ')}</p>
  </div>`).join(''));
bars.innerHTML = '<i></i>'.repeat(N);
const rows = [...list.children], panels = [...show.querySelectorAll('.svcs__panel')], dashes = [...bars.children];

/* ---------- which service is on ---------- */
let current = -1, hovered = -1;
function select(i) {
  if (i === current) return;
  current = i;
  [rows, panels, dashes].forEach(set => set.forEach((el, k) => el.classList.toggle('is-on', k === i)));
  rows.forEach((r, k) => r.setAttribute('aria-pressed', String(k === i)));
}
let top = 0, travel = 1;                                    // measured when the page changes size, not while it scrolls
function measure() { top = wrap.getBoundingClientRect().top + scrollY; travel = wrap.offsetHeight - innerHeight; onScroll(); }
const filled = [];
function onScroll() {
  const p = Math.min(.9999, Math.max(0, (scrollY - top) / travel)) * N;
  dashes.forEach((d, k) => { const v = Math.min(1, Math.max(0, p - k)).toFixed(3); if (v !== filled[k]) d.style.setProperty('--p', filled[k] = v); });
  if (hovered < 0) select(Math.floor(p));
}
addEventListener('scroll', onScroll, { passive: true });
addEventListener('resize', measure);
rows.forEach((r, i) => {
  if (matchMedia('(hover: hover)').matches) {
    r.addEventListener('pointerenter', () => { hovered = i; select(i); });
    r.addEventListener('pointerleave', () => { hovered = -1; onScroll(); });
  }
  r.addEventListener('click', () => {
    const y = top + (i + .4) / N * travel;
    window.__lenis ? window.__lenis.scrollTo(y, { duration: .7 }) : scrollTo({ top: y, behavior: reduced ? 'auto' : 'smooth' });
  });
});
measure(); new ResizeObserver(measure).observe(document.body);

showObjects({
  canvas, holder: show, near: wrap, current: () => current,
  // phone: a wide card, object to the right of the number
  frame: ar => (ar > 1 ? { size: .5, at: [ar * .42, .3] } : { size: Math.min(.56, ar * .68), at: [0, .2] }),
});
