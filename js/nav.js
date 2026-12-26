/* =========================================================
   HEADER
   At the top: logo left, links right. Once the page scrolls, both sides
   glide together into one floating pill. Services and Work open a panel.
   Only transforms move, so it stays smooth while scrolling.
   Phones keep the logo and the full-screen menu, in the same pill.
   ========================================================= */
(function () {
  const D = window.NYSKAP, nav = document.getElementById('nav'), home = nav.querySelector('.nav__home'), right = nav.querySelector('.nav__right');
  const page = (location.pathname.split('/').pop() || 'index.html').replace(/\.html$/, '') || 'index';
  const to = (p, id) => (p === page ? '#' + (id || 'top') : p + '.html' + (id ? '#' + id : ''));     // same page: smooth scroll (main.js)
  const arrow = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 8h11M8.5 3.5 13 8l-4.5 4.5" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>';
  const row = (href, title, text) => `<li><a href="${href}"><span><b>${title}</b><small>${text}</small></span>${arrow}</a></li>`;
  const drop = (id, p, name, lead, all, rows) => `
    <div class="nav__item" data-drop>
      <a class="nav__a" href="${to(p)}"${p === page ? ' aria-current="page"' : ''}>${name}</a>
      <button class="nav__more" type="button" aria-expanded="false" aria-controls="${id}" aria-label="Show ${name.toLowerCase()}"><svg viewBox="0 0 10 6" aria-hidden="true"><path d="m1 1 4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.6"/></svg></button>
      <div class="nav__panel" id="${id}">
        <div class="nav__aside"><p>${lead}</p><a class="nav__all" href="${to(p)}">${all} ${arrow}</a></div>
        <ul>${rows}</ul>
      </div>
    </div>`;
  const short = { ads: 'Campaigns that track every sale', 'ai-automations': 'Repeat work, handed to software', websites: 'Fast sites with one clear action', crms: 'Every lead, chat and deal in one place', saas: 'Your product idea, built and live' };
  right.querySelector('.nav__links').innerHTML =
    drop('navServices', 'services', 'Services', 'Five services,<br><em>one system.</em>', 'All services', D.services.map(s => row(to('services', s.id), s.name, short[s.id] || '')).join('')) +
    drop('navWork', 'cases', 'Work', 'Real projects,<br><em>live today.</em>', 'All case studies', D.cases.map(c => row(to('cases', c.id), c.client, c.cat)).join('')) +
    `<div class="nav__item"><a class="nav__a" href="${to('index', 'approach')}">Approach</a></div><div class="nav__item"><a class="nav__a" href="${to('index', 'faq')}">FAQ</a></div>`;

  /* ---------- the pill ---------- */
  const glass = nav.querySelector('.nav__glass'), S = .82;                       // the logo is a little smaller inside the pill
  function measure() {
    const w = nav.clientWidth, h = home.offsetWidth * S, r = right.offsetWidth, wide = innerWidth >= 1000;
    const gap = wide ? 44 : 30, padL = wide ? 24 : 18, padR = wide ? 9 : 18, total = Math.min(w - 16, padL + h + gap + r + padR), x = (w - total) / 2;
    glass.style.width = total + 'px';
    nav.style.setProperty('--home-x', x + padL - home.offsetLeft + 'px');
    nav.style.setProperty('--right-x', x + total - padR - r - right.offsetLeft + 'px');
  }
  measure();
  new ResizeObserver(measure).observe(nav); new ResizeObserver(measure).observe(right); new ResizeObserver(measure).observe(home);
  let pill = null;
  const onScroll = () => { const v = scrollY > 60; if (v !== pill) { pill = v; nav.classList.toggle('is-pill', v); } };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* ---------- the panels ---------- */
  const items = [...nav.querySelectorAll('[data-drop]')];
  let timer = 0;
  const open = it => { clearTimeout(timer); items.forEach(x => { x.classList.toggle('is-open', x === it); x.querySelector('.nav__more').setAttribute('aria-expanded', String(x === it)); }); };
  items.forEach(it => {
    it.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { clearTimeout(timer); timer = setTimeout(open, nav.querySelector('.is-open') ? 60 : 90, it); } });
    it.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') { clearTimeout(timer); timer = setTimeout(open, 220, null); } });
    it.querySelector('.nav__more').addEventListener('click', e => open(it.classList.contains('is-open') && e.detail === 0 || it.classList.contains('is-open') && !matchMedia('(hover: hover)').matches ? null : it));
    it.addEventListener('focusout', e => { if (!it.contains(e.relatedTarget) && !it.matches(':hover')) open(null); });
    it.querySelectorAll('a').forEach(a => a.addEventListener('click', () => open(null)));
  });
  addEventListener('keydown', e => { const it = e.key === 'Escape' && nav.querySelector('.is-open'); if (it) { open(null); if (it.contains(document.activeElement)) it.querySelector('.nav__more').focus(); } });
  document.addEventListener('pointerdown', e => { if (!e.target.closest('[data-drop]')) open(null); });
})();
