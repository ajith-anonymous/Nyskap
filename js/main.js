/* =========================================================
   Global: smooth scroll, cursor, hero intro, menu, reveals
   ========================================================= */
(function () {
  /* ---------- smooth scroll ---------- */
  let lenis = null;
  if (window.Lenis && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    lenis = new Lenis({ lerp: .135, wheelMultiplier: 1 });
    lenis.stop();
    window.__lenis = lenis;
    requestAnimationFrame(function raf(t) { lenis.raf(t); requestAnimationFrame(raf); });
    document.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
      if (a.closest('.menu')) return;
      const id = a.getAttribute('href'); if (id.length < 2) return;
      const el = document.querySelector(id); if (!el) return;
      e.preventDefault(); travelTo(el);
    }));
  }
  // near: a short glide. Far: a quick fade straight to it, so a button never makes anyone wait
  const veil = document.body.appendChild(Object.assign(document.createElement('div'), { className: 'veil' }));
  function travelTo(el) {
    const far = Math.abs(el.getBoundingClientRect().top);
    if (!lenis) { el.scrollIntoView(); return; }
    if (far < innerHeight * 1.6) { lenis.scrollTo(el, { duration: .8, force: true }); return; }
    veil.classList.add('is-on');
    setTimeout(() => {
      lenis.scrollTo(el, { immediate: true, force: true });
      requestAnimationFrame(() => requestAnimationFrame(() => veil.classList.remove('is-on')));
    }, 140);
  }
  // pages of this site are fetched as soon as someone reaches for their link
  const got = new Set([location.pathname]);
  const fetchAhead = e => {
    const a = e.target.closest && e.target.closest('a[href]'); if (!a || a.origin !== location.origin || got.has(a.pathname)) return;
    got.add(a.pathname); document.head.append(Object.assign(document.createElement('link'), { rel: 'prefetch', href: a.pathname + a.search }));
  };
  ['pointerover', 'touchstart', 'focusin'].forEach(t => document.addEventListener(t, fetchAhead, { passive: true }));

  /* ---------- on loader finished ---------- */
  function start() {
    heroIntro();
  }
  let started = false;
  const go = () => { if (!started) { started = true; start(); } };
  addEventListener('nyskap:loaded', go);

  /* ---------- cursor ---------- */
  const cur = document.getElementById('cursor'), label = document.getElementById('cursorLabel');
  if (matchMedia('(hover: hover)').matches) {
    let cx = innerWidth / 2, cy = innerHeight / 2, tx = cx, ty = cy, on = false;
    const loop = () => {
      cx += (tx - cx) * .2; cy += (ty - cy) * .2; cur.style.transform = `translate(${cx}px, ${cy}px)`;
      on = Math.abs(tx - cx) + Math.abs(ty - cy) > .1; if (on) requestAnimationFrame(loop);
    };
    addEventListener('pointermove', e => { tx = e.clientX; ty = e.clientY; cur.classList.add('is-live'); if (!on) { on = true; requestAnimationFrame(loop); } }, { passive: true });
  }
  document.addEventListener('pointerover', e => {
    const t = e.target.closest('[data-cursor]');
    if (t) { cur.classList.add('is-big'); label.textContent = t.dataset.cursor; }
  });
  document.addEventListener('pointerout', e => {
    const t = e.target.closest('[data-cursor]');
    if (t && !t.contains(e.relatedTarget)) cur.classList.remove('is-big');
  });

  /* ---------- hero intro ----------
     1. NYSKAP comes into focus, centre screen
     2. it shrinks and flies into the top-left brand slot
     3. the logo pops, the tagline writes itself left to right
     4. "SYSTEMS" in the headline starts flipping through what we build   */
  const hero = document.getElementById('hero');
  const navEl = document.getElementById('nav');
  const word = document.getElementById('heroWord');
  const brandName = document.querySelector('.nav__brand-name');
  const line = document.getElementById('heroLine');
  const sub = document.querySelector('.hero__sub');
  const esc = c => (c === '&' ? '&amp;' : c === '<' ? '&lt;' : c);
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (hero) word.innerHTML = [...word.textContent].map(c => `<span class="ch is-pre">${esc(c)}</span>`).join('');
  // letters grouped by word so a line never breaks in the middle of one;
  // words inside <em> get the highlight
  const splitWords = (text, hl) => text.split(' ').filter(Boolean)
    .map(w => `<span class="lw${hl ? ' is-hl' : ''}">${[...w].map(c => `<span class="lc is-pre">${esc(c)}</span>`).join('')}</span>`);
  if (hero) line.querySelectorAll('.hl').forEach(hl => {
    const parts = [];
    hl.childNodes.forEach(n => parts.push(...splitWords(n.textContent, n.nodeType === 1)));
    hl.innerHTML = parts.join(' ');
  });

  const revealChrome = () => document.querySelectorAll('[data-split]:not([data-split="late"])')
    .forEach((el, i) => setTimeout(() => el.classList.add('is-in'), i * 120));

  const HOLD = 1800;        // ms every headline word stays still and fully readable
  const LETTER_IN = 620;    // ms one letter takes to settle

  async function heroIntro() {
    if (!hero) {                                       // services.html, cases.html: no intro, just the header
      navEl.classList.add('is-branded'); revealChrome(); lenis && lenis.start();
      return;
    }
    const chs = [...word.querySelectorAll('.ch')];
    const lcs = [...line.querySelectorAll('.lc')];
    const target = window.__nyskapDirect && location.hash.length > 1 && document.getElementById(location.hash.slice(1));
    if (reduced || window.__nyskapDirect) {
      navEl.classList.add('is-branded'); word.parentElement.classList.add('is-gone');
      lcs.forEach(c => c.classList.remove('is-pre')); sub.classList.add('is-in'); revealChrome();
      lenis && lenis.start();
      if (target) lenis ? lenis.scrollTo(target, { immediate: true, force: true }) : target.scrollIntoView();
      if (!reduced) setTimeout(startFlip, HOLD);
      return;
    }
    // 1 — focus in
    chs.forEach((c, i) => setTimeout(() => c.classList.remove('is-pre'), 60 + i * 55));
    await wait(60 + chs.length * 55 + 620);
    // 2 — fly to the brand slot (FLIP)
    const a = word.getBoundingClientRect(), b = brandName.getBoundingClientRect();
    const k = b.width / a.width;
    const dx = b.left - a.left, dy = (b.top + b.height / 2) - (a.top + a.height * k / 2);
    const fly = word.animate([{ transform: 'none' }, { transform: `translate(${dx}px, ${dy}px) scale(${k})` }],
      { duration: 820, easing: 'cubic-bezier(.76,0,.24,1)', fill: 'forwards' });
    revealChrome();                                    // the buttons are there while the name is still moving
    await fly.finished;
    // 3 — hand over to the real nav brand, pop the logo
    navEl.classList.add('is-branded');
    word.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: 'forwards' })
      .finished.then(() => word.parentElement.classList.add('is-gone'));
    lenis && lenis.start();
    await wait(80);
    // tagline writes left to right
    lcs.forEach((c, i) => setTimeout(() => c.classList.remove('is-pre'), i * 20));
    // the first word gets the same time on screen as the rest: count from when
    // its own last letter has settled, not from the end of the whole intro
    const lastLetter = [...line.querySelectorAll('.hl')][1].querySelector('.lc:last-child');
    let flipping = false;
    const armFlip = () => { if (!flipping) { flipping = true; setTimeout(startFlip, HOLD); } };
    lastLetter.addEventListener('transitionend', e => { if (e.propertyName === 'opacity') armFlip(); });
    setTimeout(armFlip, 5000);   // safety net if the transition never reports back
    await wait(160);
    sub.classList.add('is-in');
  }

  /* ---------- "SYSTEMS" flips into what we build ----------
     Systems → Websites → Automations → SaaS → Systems …
     split-flap style: old letters tip away, new ones flip in; the slot's
     width eases to the new word so the line re-centres smoothly          */
  function startFlip() {
    const target = [...line.querySelectorAll('.lw')].find(w => w.textContent.toUpperCase() === 'SYSTEMS');
    if (!target) return;
    const words = ['Systems', 'Websites', 'Automations', 'SaaS'];
    let wi = 0;
    const slot = document.createElement('span');
    slot.className = 'flip';
    slot.setAttribute('aria-hidden', 'true');
    const make = txt => {
      const w = document.createElement('span');
      w.className = 'flip__word';
      w.innerHTML = [...txt].map(c => `<span class="fc">${esc(c)}</span>`).join('');
      return w;
    };
    let cur = make(words[0]);
    slot.appendChild(cur);
    target.replaceWith(slot);
    const hl = slot.closest('.hl');
    // fit: the slot has its own line; shrink a word only if it's wider than the screen allows
    // width of "WE BUILD " — everything on the line except the slot
    let others = 0;
    const measureOthers = () => {
      slot.style.width = cur.offsetWidth + 'px';
      const r = document.createRange(); r.setStartBefore(hl.firstChild); r.setEndBefore(slot);
      others = r.getBoundingClientRect().width;
    };
    const fit = w => {
      w.style.fontSize = '';
      const avail = document.querySelector('.hero__tag').clientWidth;
      const k = Math.min(1, (avail - others - 8) / w.offsetWidth);
      if (k < 1) w.style.fontSize = k + 'em';
    };
    slot.style.transition = 'none';
    measureOthers();
    slot.style.transition = '';
    fit(cur);
    slot.style.width = cur.offsetWidth + 'px';
    addEventListener('resize', () => { cur.style.fontSize = ''; slot.style.transition = 'none'; measureOthers(); fit(cur); slot.style.width = cur.offsetWidth + 'px'; slot.style.transition = ''; });

    const ease = 'cubic-bezier(.65,0,.35,1)';
    function flipTo(txt) {
      const old = cur, nu = make(txt);
      nu.classList.add('is-in');
      slot.appendChild(nu);
      fit(nu);
      slot.style.width = nu.offsetWidth + 'px';
      [...old.children].forEach((c, i) => c.animate(
        [{ transform: 'rotateX(0deg)', opacity: 1 }, { transform: 'rotateX(90deg) translateY(-.08em)', opacity: 0 }],
        { duration: 340, delay: i * 28, easing: 'cubic-bezier(.55,0,1,.45)', fill: 'forwards' }));
      const outEnd = 340 + old.children.length * 28;
      const inStart = Math.round(outEnd * .75);            // new letters start as the old ones finish
      const anims = [...nu.children].map((c, i) => c.animate(
        [{ transform: 'rotateX(-90deg) translateY(.08em)', opacity: 0 }, { transform: 'rotateX(0deg)', opacity: 1 }],
        { duration: LETTER_IN, delay: inStart + i * 40, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'both' }));
      cur = nu;
      // resolves when the last letter has really landed, even on a slow device
      return anims[anims.length - 1].finished.then(() => { old.remove(); nu.classList.remove('is-in'); });
    }
    // each word holds for HOLD after it has settled, however long it is
    const next = () => {
      if (document.hidden || scrollY > hero.offsetHeight) { setTimeout(next, 400); return; }
      wi = (wi + 1) % words.length;
      flipTo(words[wi]).then(() => setTimeout(next, HOLD));
    };
    next();
  }

  /* ---------- hamburger menu ---------- */
  const burger = document.getElementById('navBurger');
  const menu = document.getElementById('menu');
  let menuOpen = false;
  function setMenu(v) {
    menuOpen = v;
    burger.setAttribute('aria-expanded', String(v));
    menu.classList.toggle('is-open', v);
    menu.inert = !v;
    navEl.classList.toggle('is-menu', v);
    if (lenis) v ? lenis.stop() : lenis.start();
    if (v) setTimeout(() => menu.querySelector('.menu__link').focus({ preventScroll: true }), 450);
  }
  burger.addEventListener('click', () => setMenu(!menuOpen));
  addEventListener('keydown', e => { if (e.key === 'Escape' && menuOpen) { setMenu(false); burger.focus({ preventScroll: true }); } });
  menu.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    e.preventDefault();
    const el = document.querySelector(a.getAttribute('href'));
    setMenu(false);
    travelTo(el);
  }));

  /* ---------- line masks start hidden until the loader finishes ---------- */
  document.querySelectorAll('[data-split]').forEach(el => el.classList.add('is-pre'));

  /* ---------- paper-tape hover ---------- */
  (function tape() {
    // torn-edge mask, generated once
    const pts = n => Array.from({ length: n + 1 }, (_, i) => [i / n * 100, Math.random()]);
    const top = pts(48).map(([x, r]) => `${x.toFixed(2)},${(r * 9).toFixed(2)}`).join(' ');
    const bot = pts(48).reverse().map(([x, r]) => `${x.toFixed(2)},${(100 - r * 9).toFixed(2)}`).join(' ');
    const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' preserveAspectRatio='none'><polygon fill='black' points='${top} ${bot}'/></svg>`;
    const root = document.documentElement.style;
    root.setProperty('--tape-mask', `url("data:image/svg+xml,${encodeURIComponent(svg)}")`);
    const grain = `<svg xmlns='http://www.w3.org/2000/svg' width='180' height='180'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='3'/><feColorMatrix values='0 0 0 0 .55  0 0 0 0 .55  0 0 0 0 .55  0 0 0 .5 0'/></filter><rect width='100%' height='100%' filter='url(#n)'/></svg>`;
    root.setProperty('--paper-grain', `url("data:image/svg+xml,${encodeURIComponent(grain)}")`);
    document.querySelectorAll('.tape').forEach(el => {
      const txt = document.createElement('span'); txt.className = 'tape__txt';
      while (el.firstChild) txt.appendChild(el.firstChild);
      el.appendChild(txt);
      const layer = document.createElement('span'); layer.className = 'tape__layer'; layer.setAttribute('aria-hidden', 'true');
      const strip = document.createElement('span'); strip.className = 'tape__strip';
      layer.appendChild(strip); el.appendChild(layer);
      const ease = 'cubic-bezier(.165,.84,.44,1)';
      const set = (clip, ms) => {
        strip.style.transition = ms ? `clip-path ${ms}ms ${ease}` : 'none';
        strip.style.clipPath = clip;
      };
      el.addEventListener('pointerenter', () => {
        strip.style.setProperty('--tr', (Math.random() * 2.4 - 1.2).toFixed(2) + 'deg');
        set('inset(0 100% 0 0)', 0);
        strip.getBoundingClientRect();           // commit the start state
        set('inset(0 0% 0 0)', 420);
        el.classList.add('is-taped');
      });
      el.addEventListener('pointerleave', () => {
        set('inset(0 0 0 100%)', 380);
        el.classList.remove('is-taped');
      });
    });
  })();

  /* ---------- reveal on scroll ---------- */
  const io = new IntersectionObserver(entries => entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } }), { threshold: .15 });
  document.querySelectorAll('.reveal').forEach(el => io.observe(el));

  /* ---------- nav condenses after the hero ---------- */
  const nav = document.getElementById('nav');
  const onScroll = () => nav.classList.toggle('is-condensed', scrollY > (hero ? innerHeight * .5 : 24));
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* ---------- the studio's clock in the footer ---------- */
  const lt = document.getElementById('localTime'), B = window.NYSKAP.booking;
  const tick = () => { lt.textContent = 'Studio time ' + new Date(Date.now() + B.utcOffset * 6e4).toISOString().slice(11, 16); };
  tick(); setInterval(tick, 20000);

  // if the loader was skipped synchronously before we registered
  if (!document.getElementById('loader')) go();
})();
