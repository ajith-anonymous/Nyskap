/* =========================================================
   Global: smooth scroll, cursor, text scramble, reveals
   ========================================================= */
(function () {
  const hasGSAP = !!(window.gsap && window.ScrollTrigger);
  if (hasGSAP) gsap.registerPlugin(ScrollTrigger);

  /* ---------- smooth scroll ---------- */
  let lenis = null;
  if (window.Lenis && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    lenis = new Lenis({ lerp: .09, wheelMultiplier: 1 });
    lenis.stop();
    window.__lenis = lenis;
    if (hasGSAP) {
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(t => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
    } else {
      (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })();
    }
    document.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
      if (a.closest('.menu')) return;
      const id = a.getAttribute('href'); if (id.length < 2) return;
      const el = document.querySelector(id); if (!el) return;
      e.preventDefault(); lenis.scrollTo(el, { duration: 1.6 });
    }));
  }

  /* ---------- on loader finished ---------- */
  function start() {
    window.NyskapSections && NyskapSections.initServicesScroll();
    hasGSAP && ScrollTrigger.refresh();
    heroIntro();
  }
  let started = false;
  const go = () => { if (!started) { started = true; start(); } };
  addEventListener('nyskap:loaded', go);

  /* ---------- cursor ---------- */
  const cur = document.getElementById('cursor'), label = document.getElementById('cursorLabel');
  let cx = innerWidth / 2, cy = innerHeight / 2, tx = cx, ty = cy;
  addEventListener('pointermove', e => { tx = e.clientX; ty = e.clientY; });
  (function loop() { cx += (tx - cx) * .2; cy += (ty - cy) * .2; cur.style.transform = `translate(${cx}px, ${cy}px)`; requestAnimationFrame(loop); })();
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
     4. faded service words drift in at random spots around it   */
  const hero = document.getElementById('hero');
  const navEl = document.getElementById('nav');
  const word = document.getElementById('heroWord');
  const brandName = document.querySelector('.nav__brand-name');
  const line = document.getElementById('heroLine');
  const sub = document.querySelector('.hero__sub');
  const ghost = document.getElementById('heroGhost');
  const esc = c => (c === '&' ? '&amp;' : c === '<' ? '&lt;' : c);
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  word.innerHTML = [...word.textContent].map(c => `<span class="ch is-pre">${esc(c)}</span>`).join('');
  // letters grouped by word so a line never breaks in the middle of one;
  // words inside <em> get the highlight
  const splitWords = (text, hl) => text.split(' ').filter(Boolean)
    .map(w => `<span class="lw${hl ? ' is-hl' : ''}">${[...w].map(c => `<span class="lc is-pre">${esc(c)}</span>`).join('')}</span>`);
  line.querySelectorAll('.hl').forEach(hl => {
    const parts = [];
    hl.childNodes.forEach(n => parts.push(...splitWords(n.textContent, n.nodeType === 1)));
    hl.innerHTML = parts.join(' ');
  });

  const revealChrome = () => document.querySelectorAll('[data-split]:not([data-split="late"])')
    .forEach((el, i) => setTimeout(() => el.classList.add('is-in'), i * 120));

  async function heroIntro() {
    const chs = [...word.querySelectorAll('.ch')];
    const lcs = [...line.querySelectorAll('.lc')];
    if (reduced) {
      navEl.classList.add('is-branded'); word.parentElement.classList.add('is-gone');
      lcs.forEach(c => c.classList.remove('is-pre')); sub.classList.add('is-in'); revealChrome();
      lenis && lenis.start(); startGhosts(); return;
    }
    // 1 — focus in
    chs.forEach((c, i) => setTimeout(() => c.classList.remove('is-pre'), 150 + i * 90));
    await wait(150 + chs.length * 90 + 1300);
    // 2 — fly to the brand slot (FLIP)
    const a = word.getBoundingClientRect(), b = brandName.getBoundingClientRect();
    const k = b.width / a.width;
    const dx = b.left - a.left, dy = (b.top + b.height / 2) - (a.top + a.height * k / 2);
    const fly = word.animate([{ transform: 'none' }, { transform: `translate(${dx}px, ${dy}px) scale(${k})` }],
      { duration: 1150, easing: 'cubic-bezier(.76,0,.24,1)', fill: 'forwards' });
    await fly.finished;
    // 3 — hand over to the real nav brand, pop the logo
    navEl.classList.add('is-branded');
    word.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: 'forwards' })
      .finished.then(() => word.parentElement.classList.add('is-gone'));
    revealChrome();
    lenis && lenis.start();
    await wait(350);
    // tagline writes left to right
    lcs.forEach((c, i) => setTimeout(() => c.classList.remove('is-pre'), i * 34));
    await wait(lcs.length * 34 + 250);
    sub.classList.add('is-in');
    await wait(500);
    startGhosts();
  }

  /* ---------- faded words in three fixed spots around the headline ----------
     top-left: Websites · bottom-middle: AI Automations · top-right: SaaS
     each fades up out of a blur, lingers, drifts away, then returns          */
  function startGhosts() {
    const slots = [
      { word: 'Websites', at: 'tl', size: [.042, .13] },
      { word: 'AI Automations', at: 'bm', size: [.034, .1] },
      { word: 'SaaS', at: 'tr', size: [.048, .14] },
    ];
    let si = 0;
    function place(w, slot) {
      const W = hero.clientWidth, H = hero.clientHeight, hr = hero.getBoundingClientRect();
      const tr = document.querySelector('.hero__tag').getBoundingClientRect();
      const tagTop = tr.top - hr.top, tagBot = tr.bottom - hr.top;
      const narrow = W < 700, padX = narrow ? Math.max(18, W * .04) : W * .07;
      w.style.fontSize = Math.round(W * slot.size[narrow ? 1 : 0]) + 'px';
      const ww = w.offsetWidth, wh = w.offsetHeight;
      const topY = narrow
        ? Math.max(H * .14, Math.min(H * .2, tagTop - wh - H * .05))
        : Math.max(H * .14, Math.min(H * .17, tagTop - wh - H * .12));   // desktop: well clear of the headline
      if (slot.at === 'tl') { w.style.left = padX + 'px'; w.style.top = topY + 'px'; }
      if (slot.at === 'tr') { w.style.left = (W - padX - ww) + 'px'; w.style.top = (topY + (narrow ? wh * 1.1 : H * .035)) + 'px'; }
      if (slot.at === 'bm') { w.style.left = (W - ww) / 2 + 'px'; w.style.top = (tagBot + H * (narrow ? .025 : .085)) + 'px'; }
    }
    // one word on screen at a time: fade in, hold, fade out, then the next one starts
    const HOLD = 2600, GAP = 700;
    function show(slot, done) {
      if (scrollY > hero.offsetHeight * .8 || document.hidden) { setTimeout(done, 800); return; }
      const w = document.createElement('span'); w.className = 'gw';
      w.innerHTML = [...slot.word].map(c => `<span class="gc is-pre">${c}</span>`).join('');
      w.style.visibility = 'hidden';
      ghost.appendChild(w);
      place(w, slot);
      w.style.visibility = '';
      w.getBoundingClientRect();
      const gcs = [...w.children];
      gcs.forEach((c, i) => setTimeout(() => c.classList.remove('is-pre'), i * 55));
      const inMs = gcs.length * 55 + 1400;                 // last letter fully in
      setTimeout(() => {
        w.classList.add('is-leaving');                     // whole word fades out together
        gcs.forEach(c => c.classList.add('is-out'));
        const outMs = 1200;                                // fully gone before the next word starts
        setTimeout(() => { w.remove(); setTimeout(done, GAP); }, outMs);
      }, inMs + HOLD);
    }
    const next = () => { const slot = slots[si]; si = (si + 1) % slots.length; show(slot, next); };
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
    setTimeout(() => (lenis ? lenis.scrollTo(el, { duration: 1.6 }) : el.scrollIntoView({ behavior: 'smooth' })), 450);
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

  /* ---------- text scramble on hover ---------- */
  const GLYPHS = '!<>-_\\/[]{}—=+*^?#✦·01';
  document.querySelectorAll('[data-scramble]').forEach(el => {
    const original = el.textContent; let raf, running = false;
    el.addEventListener('pointerenter', () => {
      if (running) return; running = true;
      let frame = 0; const len = original.length;
      cancelAnimationFrame(raf);
      (function tick() {
        let out = '';
        for (let i = 0; i < len; i++) {
          const reveal = frame / 1.6 - i * .9;
          out += original[i] === ' ' ? ' ' : reveal > 2 ? original[i] : GLYPHS[(Math.random() * GLYPHS.length) | 0];
        }
        el.textContent = out; frame++;
        if (frame / 1.6 - len * .9 <= 2) raf = requestAnimationFrame(tick); else { el.textContent = original; running = false; }
      })();
    });
  });

  /* ---------- reveal on scroll ---------- */
  const io = new IntersectionObserver(entries => entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } }), { threshold: .15 });
  document.querySelectorAll('.reveal').forEach(el => io.observe(el));

  /* ---------- nav condenses after the hero ---------- */
  const nav = document.getElementById('nav');
  const onScroll = () => nav.classList.toggle('is-condensed', scrollY > innerHeight * .5);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* ---------- local time in footer ---------- */
  const lt = document.getElementById('localTime');
  const tick = () => { lt.textContent = 'Local time ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); };
  tick(); setInterval(tick, 30000);

  // if the loader was skipped synchronously before we registered
  if (!document.getElementById('loader')) go();
})();
