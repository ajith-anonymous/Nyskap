/* =========================================================
   PHASE 3 — Work, Services, Cases, Voices, FAQ, Contact
   ========================================================= */
(function () {
  const D = window.NYSKAP;
  const $ = (s, el = document) => el.querySelector(s);
  const pad2 = n => String(n).padStart(2, '0');

  /* ---------------- CLIENTS: logo marquee ---------------- */
  const logoRun = named => D.logos.map(l => {
    const img = (suffix, cls, alt) => `<img class="${cls}" src="${D.media}img/clients/${l.file}${suffix}.webp" width="${l.w}" height="${l.hpx}" alt="${alt}" draggable="false">`;
    return `<div class="logo-cell" style="--h:${l.h}%"${named ? '' : ' aria-hidden="true"'}>${l.dark ? img('-dark', 'logo-rest', named ? l.name : '') + img('', 'logo-hover', '') : img('', '', named ? l.name : '')}</div>`;
  }).join('');
  // two runs per group, so the strip stays full on very wide screens
  $('#logoGroup').innerHTML = logoRun(true) + logoRun(false);
  $('#logoGroupClone').innerHTML = logoRun(false) + logoRun(false);

  /* ---------------- CASES: list + cursor-follow preview ---------------- */
  const list = $('#casesList');
  list.innerHTML = D.cases.map((c, i) => `
    <li class="case" data-i="${i}">
      <a href="cases.html#${c.id}">
        <span class="case__idx">${pad2(i + 1)}</span>
        <span class="case__client">${c.client}</span>
        <span class="case__title">${c.title}<span class="case__result">${c.result}</span></span>
        <span class="case__cat">${c.cat}</span>
        <span class="case__arrow">→</span>
        <img class="case__thumb" src="${D.media}${c.img}" alt="" loading="lazy">
      </a>
    </li>`).join('');
  const preview = $('#casesPreview'), pInner = $('#casesPreviewInner');
  pInner.innerHTML = D.cases.map((c, i) => `<img src="${D.media}${c.img}" alt="" data-i="${i}" loading="lazy" style="clip-path:inset(100% 0 0 0)">`).join('');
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
})();
