/* =========================================================
   PHASE 3 — Work, Services, Cases, Voices, FAQ, Contact, Footer
   ========================================================= */
(function () {
  const D = window.NYSKAP;
  const $ = (s, el = document) => el.querySelector(s);
  const pad2 = n => String(n).padStart(2, '0');

  /* ---------------- WORK: logo marquee + grid ---------------- */
  const logoRun = named => D.logos.map(l => {
    const img = (suffix, cls, alt) => `<img class="${cls}" src="assets/img/clients/${l.file}${suffix}.webp" width="${l.w}" height="${l.hpx}" alt="${alt}" draggable="false">`;
    return `<div class="logo-cell" style="--h:${l.h}%"${named ? '' : ' aria-hidden="true"'}>${l.dark ? img('-dark', 'logo-rest', named ? l.name : '') + img('', 'logo-hover', '') : img('', '', named ? l.name : '')}</div>`;
  }).join('');
  // two runs per group, so the strip stays full on very wide screens
  $('#logoGroup').innerHTML = logoRun(true) + logoRun(false);
  $('#logoGroupClone').innerHTML = logoRun(false) + logoRun(false);

  $('#workGrid').innerHTML = D.work.map(w => `
    <a class="work-card reveal" href="#cases" data-cursor="View">
      <div class="work-card__media">
        <span class="work-card__tag">${w.tag}</span>
        <img src="${w.img}" alt="${w.title}" loading="lazy">
      </div>
      <div class="work-card__info"><h3 class="work-card__title">${w.title}</h3><span class="work-card__meta">${w.meta}</span></div>
    </a>`).join('');

  /* ---------------- SERVICES: horizontal flow with comet ---------------- */
  const track = $('#servicesTrack');
  track.insertAdjacentHTML('beforeend', D.services.map((s, i) => `
    <article class="svc" data-i="${i}">
      <div class="svc__top"><span class="svc__num">${pad2(i + 1)} / ${pad2(D.services.length)}</span><span class="svc__icon">${s.icon}</span></div>
      <h3 class="svc__name">${s.name}</h3>
      <p class="svc__desc">${s.desc}</p>
      <div class="svc__tags">${s.tags.map(t => `<span>${t}</span>`).join('')}</div>
    </article>`).join(''));

  const cards = [...track.querySelectorAll('.svc')];
  const orbit = $('#svcOrbit'), path = $('#svcPath'), lit = $('#svcPathLit'), comet = $('#svcComet');
  let pathLen = 0, trackX = 0;

  function buildPath() {
    const tr = track.getBoundingClientRect();
    orbit.setAttribute('width', tr.width); orbit.setAttribute('height', tr.height);
    orbit.setAttribute('viewBox', `0 0 ${tr.width} ${tr.height}`);
    const pts = cards.map(c => { const r = c.getBoundingClientRect(); return [r.left - tr.left + r.width / 2, r.top - tr.top + r.height / 2]; });
    // lead-in from the left edge and lead-out after the last card
    pts.unshift([0, tr.height / 2]);
    pts.push([tr.width, tr.height / 2]);
    // Catmull-Rom → cubic bezier
    let d = `M ${pts[0][0]} ${pts[0][1]}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
      const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
      d += ` C ${c1[0]} ${c1[1]}, ${c2[0]} ${c2[1]}, ${p2[0]} ${p2[1]}`;
    }
    path.setAttribute('d', d); lit.setAttribute('d', d);
    pathLen = path.getTotalLength();
    lit.style.strokeDasharray = `${pathLen} ${pathLen}`;
  }

  // find length on path whose x matches target (path is monotonic in x)
  function lengthAtX(x) {
    let lo = 0, hi = pathLen;
    for (let i = 0; i < 22; i++) { const mid = (lo + hi) / 2; if (path.getPointAtLength(mid).x < x) lo = mid; else hi = mid; }
    return lo;
  }

  let activeIdx = -1;
  function updateComet() {
    if (!pathLen) return;
    const centerX = -trackX + innerWidth * .5;
    const L = lengthAtX(centerX);
    const p = path.getPointAtLength(L), p2 = path.getPointAtLength(Math.max(0, L - 6));
    comet.style.transform = `translate(${p.x}px, ${p.y}px)`;
    comet.style.setProperty('--tail', Math.atan2(p.y - p2.y, p.x - p2.x) * 180 / Math.PI + 'deg');
    lit.style.strokeDashoffset = pathLen - L;
    // nearest card to the comet becomes active
    let best = 0, bd = 1e9;
    cards.forEach((c, i) => { const cx = c.offsetLeft + c.offsetWidth / 2; const dd = Math.abs(cx - centerX); if (dd < bd) { bd = dd; best = i; } });
    if (best !== activeIdx) {
      activeIdx = best;
      cards.forEach((c, i) => c.classList.toggle('is-active', i === best));
      $('#svcIdx').textContent = pad2(best + 1);
    }
  }

  window.NyskapSections = {
    initServicesScroll() {
      buildPath();
      if (!window.gsap || !window.ScrollTrigger) return;
      const dist = () => track.scrollWidth - innerWidth;
      gsap.to(track, {
        x: () => -dist(), ease: 'none',
        scrollTrigger: {
          trigger: '#servicesPin', start: 'top top', end: () => '+=' + dist() * 1.1,
          pin: true, scrub: 1, invalidateOnRefresh: true, anticipatePin: 1,
          onRefresh: () => { gsap.set(track, { x: 0 }); buildPath(); },
          onUpdate: self => { $('#svcProgress').style.width = (self.progress * 100) + '%'; },
        },
        onUpdate() { trackX = gsap.getProperty(track, 'x'); updateComet(); },
      });
      updateComet();
    },
  };

  /* ---------------- CASES: list + cursor-follow preview ---------------- */
  const list = $('#casesList');
  list.innerHTML = D.cases.map((c, i) => `
    <li class="case" data-i="${i}">
      <a href="#contact">
        <span class="case__idx">${pad2(i + 1)}</span>
        <span class="case__client">${c.client}</span>
        <span class="case__title">${c.title}<span class="case__result">${c.result}</span></span>
        <span class="case__cat">${c.cat}</span>
        <span class="case__arrow">→</span>
        <img class="case__thumb" src="${c.img}" alt="" loading="lazy">
      </a>
    </li>`).join('');
  const preview = $('#casesPreview'), pInner = $('#casesPreviewInner');
  pInner.innerHTML = D.cases.map((c, i) => `<img src="${c.img}" alt="" data-i="${i}" loading="lazy" style="clip-path:inset(100% 0 0 0)">`).join('');
  const imgs = [...pInner.querySelectorAll('img')];
  let pv = { x: innerWidth / 2, y: innerHeight / 2, tx: 0, ty: 0, s: 0, ts: 0, rot: 0 }, curCase = -1, z = 1;
  list.addEventListener('pointermove', e => { pv.tx = e.clientX; pv.ty = e.clientY; });
  list.querySelectorAll('.case').forEach(li => {
    li.addEventListener('pointerenter', e => {
      const i = +li.dataset.i; pv.ts = 1;
      if (pv.s < .05) { pv.x = e.clientX; pv.y = e.clientY; }
      if (i === curCase) return;
      curCase = i;
      const img = imgs[i]; img.style.zIndex = ++z;
      img.animate([{ clipPath: 'inset(100% 0 0 0)', transform: 'scale(1.3)' }, { clipPath: 'inset(0% 0 0 0)', transform: 'scale(1)' }],
        { duration: 700, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'forwards' });
    });
  });
  list.addEventListener('pointerleave', () => { pv.ts = 0; curCase = -1; });
  (function pvLoop() {
    requestAnimationFrame(pvLoop);
    const dx = pv.tx - pv.x;
    pv.x += dx * .12; pv.y += (pv.ty - pv.y) * .12; pv.s += (pv.ts - pv.s) * .14;
    pv.rot += ((dx * .04) - pv.rot) * .1;
    preview.style.opacity = pv.s > .01 ? 1 : 0;
    preview.style.transform = `translate(${pv.x}px, ${pv.y}px) translate(-50%, -50%) scale(${pv.s}) rotate(${Math.max(-12, Math.min(12, pv.rot))}deg)`;
  })();

  /* ---------------- VOICES: swipeable card deck ---------------- */
  const deck = $('#deck');
  const V = D.voices, total = V.length;
  $('#vTotal').textContent = pad2(total);
  deck.innerHTML = V.map((v, i) => `
    <article class="vcard" data-i="${i}" data-skin="${[0, 1, 2, 3][i % 4]}">
      <div class="vcard__top"><span class="vcard__quote-mark">“</span><span class="vcard__count">${pad2(i + 1)} / ${pad2(total)}</span></div>
      <p class="vcard__text">${v.text}</p>
      <div class="vcard__foot"><div><div class="vcard__name">${v.name}</div><div class="vcard__role">${v.role}</div></div><div class="vcard__brand">${v.brand}</div></div>
    </article>`).join('');
  const vcards = [...deck.querySelectorAll('.vcard')];
  $('#vClients').innerHTML = V.map((v, i) => `<button class="vclient" data-i="${i}">${v.brand}</button>`).join('');
  const vclients = [...document.querySelectorAll('.vclient')];
  let order = V.map((_, i) => i); // order[0] is on top
  const STACK = [
    { x: 0, y: 0, r: 0, s: 1 },
    { x: 26, y: -22, r: 3.5, s: .985 },
    { x: 46, y: -40, r: 6.5, s: .97 },
    { x: 60, y: -54, r: 9, s: .955 },
  ];
  function layout(animate = true) {
    order.forEach((ci, pos) => {
      const c = vcards[ci], st = STACK[Math.min(pos, STACK.length - 1)];
      c.style.zIndex = total - pos;
      c.style.transition = animate ? 'transform .8s cubic-bezier(.16,1,.3,1), opacity .5s' : 'none';
      c.style.transform = `translate(${st.x}px, ${st.y}px) rotate(${st.r}deg) scale(${st.s})`;
      c.style.opacity = pos < STACK.length ? 1 : 0;
      c.classList.toggle('is-top', pos === 0);
    });
    const top = order[0];
    $('#vNum').textContent = pad2(top + 1);
    $('#vBar').style.width = ((top + 1) / total * 100) + '%';
    vclients.forEach((b, i) => b.classList.toggle('is-active', i === top));
  }
  layout(false);

  let busy = false;
  function flyOut(dir = 1) {
    if (busy) return; busy = true;
    const c = vcards[order[0]];
    c.style.transition = 'transform .55s cubic-bezier(.55,0,.8,.3)';
    c.style.transform = `translate(${dir * 120}%, ${-60}px) rotate(${dir * 24}deg)`;
    setTimeout(() => { order.push(order.shift()); layout(); setTimeout(() => (busy = false), 250); }, 380);
  }
  function flyIn() {
    if (busy) return; busy = true;
    order.unshift(order.pop());
    const c = vcards[order[0]];
    c.style.transition = 'none'; c.style.zIndex = total + 1;
    c.style.transform = `translate(-120%, -60px) rotate(-24deg)`;
    c.getBoundingClientRect();
    layout();
    setTimeout(() => (busy = false), 500);
  }
  function goTo(i) {
    const steps = order.indexOf(i);
    if (steps <= 0) return;
    let k = 0; const step = () => { if (k++ < steps) { flyOut(1); setTimeout(step, 420); } };
    step();
  }
  $('#vNext').addEventListener('click', () => flyOut(1));
  $('#vPrev').addEventListener('click', flyIn);
  vclients.forEach(b => b.addEventListener('click', () => goTo(+b.dataset.i)));
  addEventListener('keydown', e => {
    const r = deck.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) return;
    if (e.key === 'ArrowRight') flyOut(1);
    if (e.key === 'ArrowLeft') flyIn();
  });
  // drag
  let drag = null;
  deck.addEventListener('pointerdown', e => {
    const c = e.target.closest('.vcard.is-top'); if (!c || busy) return;
    drag = { c, x0: e.clientX, y0: e.clientY, dx: 0, dy: 0 };
    c.setPointerCapture(e.pointerId); c.style.transition = 'none';
  });
  deck.addEventListener('pointermove', e => {
    if (!drag) return;
    drag.dx = e.clientX - drag.x0; drag.dy = e.clientY - drag.y0;
    drag.c.style.transform = `translate(${drag.dx}px, ${drag.dy * .4}px) rotate(${drag.dx * .05}deg)`;
  });
  const end = () => {
    if (!drag) return;
    const { dx } = drag; drag = null;
    if (Math.abs(dx) > 110) flyOut(Math.sign(dx)); else layout();
  };
  deck.addEventListener('pointerup', end); deck.addEventListener('pointercancel', end);

  /* ---------------- FAQ accordion ---------------- */
  const faq = $('#faqList');
  faq.innerHTML = D.faqs.map((f, i) => `
    <div class="qa">
      <button class="qa__q" aria-expanded="false" aria-controls="qa${i}"><span>${f.q}</span><span class="qa__plus" aria-hidden="true">+</span></button>
      <div class="qa__a" id="qa${i}" role="region"><p>${f.a}</p></div>
    </div>`).join('');
  faq.querySelectorAll('.qa').forEach(qa => {
    const btn = $('.qa__q', qa), ans = $('.qa__a', qa);
    btn.addEventListener('click', () => {
      const open = !qa.classList.contains('is-open');
      faq.querySelectorAll('.qa.is-open').forEach(o => { if (o !== qa) { o.classList.remove('is-open'); $('.qa__a', o).style.height = 0; $('.qa__q', o).setAttribute('aria-expanded', 'false'); } });
      qa.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', open);
      ans.style.height = open ? ans.scrollHeight + 'px' : 0;
      setTimeout(() => window.ScrollTrigger && ScrollTrigger.refresh(), 650);
    });
  });

  /* ---------------- CONTACT form (front-end only for now) ---------------- */
  const form = $('#contactForm'), status = $('#formStatus');
  form.addEventListener('submit', e => {
    e.preventDefault();
    let ok = true;
    form.querySelectorAll('[required]').forEach(inp => {
      const valid = inp.value.trim() && (inp.type !== 'email' || /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(inp.value));
      inp.closest('.field').classList.toggle('is-invalid', !valid);
      if (!valid) ok = false;
    });
    if (!ok) { status.textContent = 'Please fill in your name, a valid email and a short message.'; return; }
    const btn = $('.btn-launch', form);
    btn.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-8px)' }, { transform: 'translateY(0)' }], { duration: 500, easing: 'ease-out' });
    status.textContent = 'Message launched ✦ We will reply within one business day.';
    form.reset();
  });

  /* ---------------- FOOTER: NYSKAP hover ---------------- */
  const word = $('#footerWord');
  word.innerHTML = 'NYSKAP'.split('').map(ch => `<span class="fl"><span class="fl__a">${ch}</span><span class="fl__b" aria-hidden="true">${ch}</span></span>`).join('');
  const fls = [...word.querySelectorAll('.fl')];
  const fname = $('#footerName');
  fls.forEach(fl => {
    let tm;
    fl.addEventListener('pointerenter', () => { clearTimeout(tm); fl.classList.add('is-hot'); });
    fl.addEventListener('pointerleave', () => { tm = setTimeout(() => fl.classList.remove('is-hot'), 650); });
  });
  if (matchMedia('(hover: none)').matches) {
    new IntersectionObserver(([en]) => {
      fls.forEach((fl, i) => setTimeout(() => fl.classList.toggle('is-hot', en.isIntersecting), i * 90));
    }, { threshold: .6 }).observe(word);
    fls.forEach(fl => fl.addEventListener('click', () => fl.classList.toggle('is-hot')));
  }
  // spotlight follows cursor inside outlined letters + star sparks
  const sc = $('#footerStars'), sctx = sc.getContext('2d');
  let sparks = [];
  function sizeSC() { sc.width = fname.clientWidth * devicePixelRatio; sc.height = fname.clientHeight * devicePixelRatio; }
  sizeSC(); addEventListener('resize', sizeSC);
  fname.addEventListener('pointermove', e => {
    fls.forEach(fl => {
      const r = fl.getBoundingClientRect();
      fl.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      fl.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
    const r = fname.getBoundingClientRect();
    for (let k = 0; k < 2; k++) sparks.push({ x: (e.clientX - r.left) * devicePixelRatio, y: (e.clientY - r.top) * devicePixelRatio, vx: (Math.random() - .5) * 2.4, vy: (Math.random() - .5) * 2.4 - .6, life: 1, s: Math.random() * 2.2 + .6 });
  });
  fname.addEventListener('pointerleave', () => fls.forEach(fl => { fl.style.setProperty('--mx', '-999px'); }));
  fls.forEach(fl => fl.style.setProperty('--mx', '-999px'));
  (function sparkLoop() {
    requestAnimationFrame(sparkLoop);
    if (!sparks.length) return;
    sctx.clearRect(0, 0, sc.width, sc.height);
    sparks = sparks.filter(p => (p.life -= .018) > 0);
    sparks.forEach(p => {
      p.x += p.vx * devicePixelRatio; p.y += p.vy * devicePixelRatio; p.vx *= .98; p.vy *= .98;
      sctx.fillStyle = `rgba(${p.life > .6 ? '255,255,255' : '199,207,202'},${p.life})`;
      const s = p.s * devicePixelRatio * p.life;
      sctx.beginPath(); sctx.arc(p.x, p.y, s, 0, Math.PI * 2); sctx.fill();
    });
  })();
})();
