/* =========================================================
   NYSKAP — deep space behind the whole page
   One fixed starfield + soft aurora glow that the content scrolls
   over, so every section after the hero sits in the same sky.
   - three star layers drift with scroll at different speeds (parallax)
   - stars twinkle; now and then a shooting star crosses
   - the aurora glow shifts tint section by section
   ========================================================= */
(() => {
  const cv = document.getElementById('space');
  const glow = document.getElementById('spaceGlow');
  if (!cv) return;
  const ctx = cv.getContext('2d');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hero = document.getElementById('hero');

  let W = 0, H = 0, dpr = 1, layers = [];
  const LAYERS = [
    { speed: 0.04, size: [0.4, 0.9], alpha: [0.25, 0.55], density: 1 / 2600 },   // far dust
    { speed: 0.10, size: [0.7, 1.3], alpha: [0.35, 0.8], density: 1 / 9000 },     // mid stars
    { speed: 0.22, size: [1.1, 1.9], alpha: [0.55, 1], density: 1 / 42000 },      // near, brightest
  ];
  const rnd = (a, b) => a + Math.random() * (b - a);
  // a few stars are tinted like the aurora / cold blue, the rest white
  const TINTS = ['255,255,255', '255,255,255', '255,255,255', '200,255,232', '190,215,255'];

  function build() {
    const phone = innerWidth < 701;
    dpr = Math.min(devicePixelRatio || 1, 1.5);
    W = innerWidth; H = innerHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    cv.style.width = W + 'px'; cv.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const area = W * H * (phone ? 0.75 : 1);
    layers = LAYERS.map(L => ({
      ...L,
      stars: Array.from({ length: Math.round(area * L.density) }, () => ({
        x: Math.random() * W, y: Math.random() * H,
        r: rnd(L.size[0], L.size[1]), a: rnd(L.alpha[0], L.alpha[1]),
        tw: rnd(0.6, 2.2), ph: Math.random() * 6.28,
        c: `rgb(${TINTS[(Math.random() * TINTS.length) | 0]})`,
      })).sort((a, b) => (a.c < b.c ? -1 : 1)),
    }));
  }

  // shooting stars
  let shots = [], nextShot = performance.now() + rnd(2500, 5000);
  function spawnShot(now) {
    const fromLeft = Math.random() < 0.5;
    const ang = (fromLeft ? 1 : -1) * rnd(0.18, 0.42);          // shallow diagonal
    const speed = rnd(0.9, 1.4) * Math.max(W, 700) / 1000;      // px per ms
    shots.push({
      x: fromLeft ? rnd(-0.05, 0.45) * W : rnd(0.55, 1.05) * W,
      y: rnd(0.04, 0.45) * H,
      vx: Math.cos(ang) * speed * (fromLeft ? 1 : -1),
      vy: Math.abs(Math.sin(ang)) * speed,
      len: rnd(120, 220), born: now, life: rnd(900, 1400),
    });
    nextShot = now + rnd(5000, 11000);
  }

  // section-by-section aurora tint (h,s,l of the two glow blobs)
  const TONES = {
    clients: ['152,68%,52%', '186,60%,45%'],
    why: ['160,72%,50%', '152,60%,46%'],
    services: ['170,70%,48%', '205,65%,52%'],
    cases: ['152,68%,52%', '262,45%,58%'],
    approach: ['190,65%,50%', '152,60%,50%'],
    faq: ['205,60%,55%', '170,65%,48%'],
    contact: ['152,72%,52%', '186,62%,48%'],
    footer: ['152,70%,50%', '205,55%,50%'],
  };
  const sections = Object.keys(TONES).map(id => document.getElementById(id)).filter(Boolean);
  let tone = '', skyIn = -1, tops = [], measured = -1e9, hh = 1, on = 0;
  if (glow) glow.innerHTML = '<i></i><i></i>';
  const measure = now => { measured = now; hh = hero ? hero.offsetHeight : innerHeight; tops = sections.map(s => s.getBoundingClientRect().top + scrollY); };   // a few times a second, not every frame
  function updateTone(now) {
    if (!glow) return;
    if (now - measured > 600) measure(now);
    const mid = scrollY + innerHeight * 0.5;
    let cur = 'clients';
    sections.forEach((s, i) => { if (tops[i] <= mid) cur = s.id; });
    if (cur !== tone) {
      tone = cur;
      const was = glow.children[on], now = glow.children[on = 1 - on];
      now.style.setProperty('--g1', `hsla(${TONES[cur][0]},.22)`);
      now.style.setProperty('--g2', `hsla(${TONES[cur][1]},.16)`);
      was.classList.remove('is-on'); now.classList.add('is-on');
    }
    // the hero dissolves at its bottom edge, so the shared sky must be there as soon as scrolling starts
    const k = hero ? Math.min(1, Math.max(0, scrollY / (hh * 0.22))) : 1;
    if (k !== skyIn) cv.style.opacity = glow.style.opacity = k.toFixed(3);
    skyIn = k;
  }

  let last = performance.now(), lastY = -1, running = true;
  const phone = innerWidth < 701;
  function frame(now) {
    if (running) requestAnimationFrame(frame);
    if (now - last < (phone && scrollY === lastY ? 30 : 24)) return;      // far stars move slowly: the content above gets the time
    const dt = Math.min(64, now - last); last = now; lastY = scrollY;
    updateTone(now);
    if (skyIn > 0.001) draw(now, dt);
  }

  function draw(now, dt) {
    ctx.clearRect(0, 0, W, H);
    const t = now / 1000;
    let tint = '';
    for (const L of layers) {
      const off = (scrollY * L.speed) % H;
      for (const s of L.stars) {
        let y = s.y - off; if (y < 0) y += H;
        const tw = reduced ? 1 : 0.65 + 0.35 * Math.sin(t * s.tw + s.ph);
        ctx.globalAlpha = s.a * tw;
        if (tint !== s.c) ctx.fillStyle = tint = s.c;
        if (s.r < 1) { ctx.fillRect(s.x - s.r * .9, y - s.r * .9, s.r * 1.8, s.r * 1.8); continue; }   // dust: too small to see a corner
        ctx.beginPath(); ctx.arc(s.x, y, s.r, 0, 6.283); ctx.fill();
        if (s.r > 1.5) {                                      // soft halo on the brightest
          ctx.globalAlpha = s.a * tw * 0.18;
          ctx.beginPath(); ctx.arc(s.x, y, s.r * 3.2, 0, 6.283); ctx.fill();
        }
      }
    }
    ctx.globalAlpha = 1;
    if (reduced) return;
    if (now > nextShot) spawnShot(now);
    shots = shots.filter(sh => {
      const age = now - sh.born; if (age > sh.life) return false;
      sh.x += sh.vx * dt; sh.y += sh.vy * dt;
      const p = age / sh.life, fade = p < 0.15 ? p / 0.15 : 1 - (p - 0.15) / 0.85;
      const n = Math.hypot(sh.vx, sh.vy), tx = sh.x - (sh.vx / n) * sh.len, ty = sh.y - (sh.vy / n) * sh.len;
      const g = ctx.createLinearGradient(sh.x, sh.y, tx, ty);
      g.addColorStop(0, `rgba(255,255,255,${0.9 * fade})`);
      g.addColorStop(0.3, `rgba(200,255,232,${0.35 * fade})`);
      g.addColorStop(1, 'rgba(200,255,232,0)');
      ctx.strokeStyle = g; ctx.lineWidth = 1.4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(sh.x, sh.y); ctx.lineTo(tx, ty); ctx.stroke();
      ctx.globalAlpha = fade; ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.arc(sh.x, sh.y, 1.6, 0, 6.283); ctx.fill(); ctx.globalAlpha = 1;
      return true;
    });
  }

  build();
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(build, 150); });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) running = false;
    else if (!running) { running = true; last = performance.now(); requestAnimationFrame(frame); }
  });
  requestAnimationFrame(frame);
})();
