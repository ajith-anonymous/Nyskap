/* =========================================================
   SERVICES PAGE — every service explained in plain words
   Text lives in js/data.js. One object is on show: beside the text on wide
   screens, inside the service being read on phones.
   ========================================================= */
import { showObjects } from './objects.js';

const $ = id => document.getElementById(id);
const S = window.NYSKAP.services, stage = $('sxStage'), nav = $('sxNav'), list = $('sxList');

nav.innerHTML = S.map(s => `<a href="#${s.id}">${s.name}</a>`).join('');
list.innerHTML = S.map(s => `
  <article class="sx__item" id="${s.id}">
    <div class="sx__slot"><span class="sx__icon" aria-hidden="true">${s.icon}</span></div>
    <h2 class="sx__name">${s.name}</h2>
    <p class="sx__lead">${s.lead}</p>
    <div class="sx__cols">
      <div><h3>What you get</h3><ul class="sx__get">${s.get.map(g => `<li>${g}</li>`).join('')}</ul></div>
      <div><h3>How it goes</h3><ol class="sx__steps">${s.steps.map(([a, b]) => `<li><b>${a}</b>${b}</li>`).join('')}</ol></div>
    </div>
    <dl class="sx__facts">
      <div><dt>Best for</dt><dd>${s.fit}</dd></div>
      <div><dt>Timing</dt><dd>${s.time}</dd></div>
      <div><dt>Works with</dt><dd>${s.tools}</dd></div>
    </dl>
    <a class="sx__go" href="index.html#contact">Ask about ${s.name} <span aria-hidden="true">→</span></a>
  </article>`).join('');

const items = [...list.children], links = [...nav.children];
const phone = matchMedia('(max-width: 900px)');
let current = 0;
const scene = showObjects({
  canvas: $('sxGl'), holder: stage, near: list, current: () => current,
  frame: ar => ({ size: Math.min(.62, ar * .74), at: [0, 0] }),
});
function sync() {
  const line = innerHeight * (phone.matches ? .8 : .5);
  current = 0;
  items.forEach((el, i) => { if (el.getBoundingClientRect().top < line) current = i; });
  links.forEach((a, i) => (i === current ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
  scene.moveTo(phone.matches ? items[current].querySelector('.sx__slot') : stage);
}
addEventListener('scroll', sync, { passive: true });
addEventListener('resize', sync);
sync();

const go = (id, now) => {
  const el = $(id); if (!el) return;
  const y = el.querySelector('.sx__name').getBoundingClientRect().top + scrollY - (phone.matches ? el.querySelector('.sx__slot').offsetHeight + 110 : 110);
  const smooth = !now && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (window.__lenis) window.__lenis.resize();       // the list was just added, so measure the page again
  window.__lenis ? window.__lenis.scrollTo(y, { immediate: !smooth, force: true, duration: 1.2 }) : scrollTo({ top: y, behavior: smooth ? 'smooth' : 'auto' });
};
links.forEach((a, i) => a.addEventListener('click', e => { e.preventDefault(); history.replaceState(null, '', a.hash); go(S[i].id); }));
if (location.hash) requestAnimationFrame(() => go(location.hash.slice(1), true));
