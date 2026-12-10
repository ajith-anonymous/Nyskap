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
      const id = a.getAttribute('href'); if (id.length < 2) return;
      const el = document.querySelector(id); if (!el) return;
      e.preventDefault(); lenis.scrollTo(el, { duration: 1.6 });
    }));
  }

  /* ---------- on loader finished ---------- */
  function start() {
    lenis && lenis.start();
    // hero intro: text lines slide up out of their masks (the wordmark reveals in the shader)
    const splits = [...document.querySelectorAll('[data-split]')];
    splits.forEach((el, i) => setTimeout(() => el.classList.add('is-in'), 350 + i * 110));
    window.NyskapSections && NyskapSections.initServicesScroll();
    hasGSAP && ScrollTrigger.refresh();
  }
  let started = false;
  const go = () => { if (!started) { started = true; start(); } };
  addEventListener('nyskap:reveal', () => { lenis && lenis.start(); });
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

  /* ---------- hero wordmark + ghost type ---------- */
  const onLoaded = fn => ((window.__nyskapLoaded || !document.getElementById('loader')) ? fn() : addEventListener('nyskap:loaded', fn, { once: true }));
  const word = document.querySelector('.hero__word');
  if (word) {
    word.innerHTML = word.textContent.split('').map(c => `<span class="ch is-pre">${c}</span>`).join('');
    onLoaded(() => {
      word.querySelectorAll('.ch').forEach((c, i) => setTimeout(() => c.classList.remove('is-pre'), 200 + i * 90));
    });
  }
  const ghost = document.getElementById('heroGhost');
  if (ghost) {
    const words = ['Websites', 'AI Automations', 'SaaS', 'CRMs', 'Ads'];
    let gi = 0;
    const show = () => {
      const old = ghost.querySelector('.gw');
      if (old) {
        old.querySelectorAll('.gc').forEach((c, i) => setTimeout(() => c.classList.add('is-out'), i * 35));
        setTimeout(() => old.remove(), 1400);
      }
      const w = document.createElement('span'); w.className = 'gw';
      w.innerHTML = words[gi].split('').map(c => `<span class="gc is-pre">${c === ' ' ? '&nbsp;' : c}</span>`).join('');
      ghost.appendChild(w);
      w.getBoundingClientRect();
      w.querySelectorAll('.gc').forEach((c, i) => setTimeout(() => c.classList.remove('is-pre'), 500 + i * 55));
      gi = (gi + 1) % words.length;
    };
    onLoaded(() => { setTimeout(show, 900); setInterval(show, 4200); });
  }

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
