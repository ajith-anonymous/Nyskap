/* Footer shared by every page: the big NYSKAP word, its spotlight and star sparks */
(function () {
  const $ = s => document.querySelector(s);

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
