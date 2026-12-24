/* =========================================================
   FOOTER — the name as a planet, lit by its own satellite
   The Nyskap mark, brought to life: the word rests in the dark, a ring runs
   around it, and the small satellite on that ring is the only light. It
   passes behind the letters, then in front, and they light up like a sunrise.
   - mouse: the cursor becomes the satellite
   - touch: drag along the name, or tap
   - click, tap, Enter: the satellite flies one full lap and lights every letter
   - less motion asked for: a still, fully lit name
   Everything is drawn in one canvas, so nothing on the page can shift. It
   runs only while the footer is on screen.
   ========================================================= */
(function () {
  const D = window.NYSKAP;

  /* ---------- social profiles, once there are some (js/data.js) ---------- */
  if (D.social.length) {
    const col = document.createElement('div');
    col.innerHTML = '<p>Social</p>';
    D.social.forEach(s => { const a = document.createElement('a'); a.href = s.url; a.target = '_blank'; a.rel = 'noopener'; a.textContent = s.name; col.append(a); });
    document.getElementById('footerCols').append(col);
  }

  const box = document.getElementById('footerName'), cv = document.getElementById('footerCv'), ctx = cv.getContext('2d');
  if (!ctx) return;                                                       // the plain word in the page stays
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const smooth = t => t * t * (3 - 2 * t);
  const WORD = 'NYSKAP', TRACK = -.03, CAP = .727, TAU = Math.PI * 2;
  const font = px => `700 ${px}px "Inter Tight", "Helvetica Neue", Arial, sans-serif`;

  /* ---------- measure and prepare the letters ---------- */
  let W = 0, H = 0, dpr = 1, fs = 100, cap = 70, letters = [], ring = {}, soft = document.createElement('canvas'), sx = soft.getContext('2d');
  function sprite(c, w, pad, stops) {
    const s = document.createElement('canvas'), x = s.getContext('2d');
    s.width = Math.ceil((w + pad * 2) * dpr); s.height = Math.ceil((cap + pad * 2) * dpr);
    x.scale(dpr, dpr); x.font = font(fs);
    const g = x.createLinearGradient(0, pad, 0, pad + cap); stops.forEach(([o, col]) => g.addColorStop(o, col));
    x.fillStyle = g; x.fillText(c, pad, pad + cap);
    return s;
  }
  function build() {
    W = box.clientWidth; H = box.clientHeight; dpr = Math.min(devicePixelRatio || 1, 2);
    [cv, soft].forEach(c => { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); });
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); sx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.font = font(100);
    const wide = ctx.measureText(WORD).width + (WORD.length - 1) * TRACK * 100;
    fs = Math.min(W * .86 / wide * 100, H * .62 / CAP); cap = CAP * fs;
    const total = wide * fs / 100, x0 = (W - total) / 2, y0 = (H - cap) / 2, pad = Math.ceil(fs * .05);
    ctx.font = font(fs);
    letters = [...WORD].map((c, i) => {
      const w = ctx.measureText(c).width, x = x0 + ctx.measureText(WORD.slice(0, i + 1)).width - w + i * TRACK * fs;   // keeps the font's own kerning
      return {
        x, y: y0, w, pad, cx: x + w / 2, cy: y0 + cap / 2, dx: 0, dy: 0, lit: 0,
        night: sprite(c, w, pad, [[0, '#27474a'], [.55, '#162d31'], [1, '#0b1b1e']]),
        day: sprite(c, w, pad, [[0, '#ffffff'], [.45, '#eef4f1'], [.82, '#a9c4ba'], [1, '#6f9288']]),
      };
    });
    ring = { cx: W / 2, cy: H / 2, rx: Math.min(W / 2 - 14, total / 2 + fs * .28), ry: cap * .43, tilt: -.055 };
  }

  /* ---------- the satellite ---------- */
  const sat = { a: 2.6, x: 0, y: 0, front: true, tail: [] };
  const hand = { x: 0, y: 0, on: false, k: 0 };                           // k: 0 = on the ring, 1 = in the visitor's hand
  let lap = 0, time = 0;                                                  // lap: what is left of a fast lap, 1 -> 0
  const onRing = a => {
    const ex = Math.cos(a) * ring.rx, ey = Math.sin(a) * ring.ry, c = Math.cos(ring.tilt), s = Math.sin(ring.tilt);
    return { x: ring.cx + ex * c - ey * s, y: ring.cy + ex * s + ey * c };
  };
  function move(dt) {
    time += dt;
    let speed = TAU / 17;
    if (lap > 0) { const p = lap; lap = Math.max(0, lap - dt / 2.1); sat.a += TAU * (smooth(p) - smooth(lap)); speed *= 1 - Math.sin(Math.PI * p); }
    sat.a = (sat.a + speed * dt * (1 - hand.k)) % TAU;
    const o = onRing(sat.a), ease = 1 - Math.exp(-dt * 11);
    hand.k += ((hand.on && lap <= 0 ? 1 : 0) - hand.k) * (1 - Math.exp(-dt * (hand.on ? 7 : 2.6)));
    if (hand.k < .001) hand.k = 0;
    const tx = o.x + (hand.x - o.x) * hand.k, ty = o.y + (hand.y - o.y) * hand.k;
    if (hand.k > 0) { sat.x += (tx - sat.x) * Math.max(ease, 1 - hand.k); sat.y += (ty - sat.y) * Math.max(ease, 1 - hand.k); } else { sat.x = tx; sat.y = ty; }
    sat.front = hand.k > .4 || Math.sin(sat.a) > 0;
    sat.tail.push({ x: sat.x, y: sat.y, front: sat.front, t: time });
    while (sat.tail.length && time - sat.tail[0].t > .42) sat.tail.shift();
    // letters: the one being passed keeps some light for a while, and leans a hair towards the satellite
    const hold = Math.max(hand.k, lap > 0 ? 1 : 0);
    letters.forEach(l => {
      const vx = sat.x - l.cx, vy = sat.y - l.cy, d = Math.hypot(vx, vy) || 1, near = Math.exp(-((vx / (l.w * .62)) ** 2)) * clamp(1.5 - Math.abs(vy) / cap);
      l.lit = Math.max(l.lit - dt * .42, near * hold);
      const pull = Math.exp(-((d / (fs * .55)) ** 2)) * fs * .022, e = 1 - Math.exp(-dt * 6);
      l.dx += (vx / d * pull - l.dx) * e; l.dy += (vy / d * pull - l.dy) * e;
    });
  }

  /* ---------- drawing, back to front ---------- */
  const place = (c, l, img) => c.drawImage(img, l.x - l.pad + l.dx, l.y - l.pad + l.dy, img.width / dpr, img.height / dpr);
  function arc(front) {
    const g = ctx.createLinearGradient(ring.cx - ring.rx, 0, ring.cx + ring.rx, 0), a = front ? .5 : .26;
    g.addColorStop(0, `rgba(127,240,191,${a})`); g.addColorStop(.5, `rgba(127,240,191,${a * .45})`); g.addColorStop(1, `rgba(127,240,191,${a})`);
    ctx.strokeStyle = g; ctx.lineWidth = 1; ctx.beginPath();
    ctx.ellipse(ring.cx, ring.cy, ring.rx, ring.ry, ring.tilt, front ? 0 : Math.PI, front ? Math.PI : TAU); ctx.stroke();
  }
  function satellite(front) {
    const T = sat.tail, r = clamp(fs * .021, 2.6, 6.5);
    ctx.lineCap = 'round';
    for (let i = 1; i < T.length; i++) {
      if (T[i].front !== front) continue;
      const k = 1 - (time - T[i].t) / .42; ctx.globalAlpha = k * k * .7; ctx.strokeStyle = '#4fe3a6'; ctx.lineWidth = r * 1.5 * k;
      ctx.beginPath(); ctx.moveTo(T[i - 1].x, T[i - 1].y); ctx.lineTo(T[i].x, T[i].y); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    if (sat.front !== front) return;
    const g = ctx.createRadialGradient(sat.x, sat.y, 0, sat.x, sat.y, r * 9);
    g.addColorStop(0, 'rgba(79,227,166,.55)'); g.addColorStop(.35, 'rgba(79,227,166,.16)'); g.addColorStop(1, 'rgba(79,227,166,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(sat.x, sat.y, r * 9, 0, TAU); ctx.fill();
    ctx.fillStyle = '#e9fff5'; ctx.beginPath(); ctx.arc(sat.x, sat.y, r, 0, TAU); ctx.fill();
  }
  function draw() {
    ctx.clearRect(0, 0, W, H);
    arc(false); satellite(false);
    letters.forEach(l => place(ctx, l, l.night));
    // daylight: the bright letters, kept only where the satellite's light reaches
    const depth = hand.k > .4 ? 1 : .5 + .5 * Math.sin(sat.a), R = Math.max(W * .3, fs * .95) * (.78 + .22 * depth);
    sx.globalCompositeOperation = 'source-over'; sx.clearRect(0, 0, W, H);
    letters.forEach(l => place(sx, l, l.day));
    let g = sx.createRadialGradient(sat.x, sat.y, 0, sat.x, sat.y, R * .5);
    g.addColorStop(0, 'rgba(79,227,166,.75)'); g.addColorStop(1, 'rgba(79,227,166,0)');
    sx.globalCompositeOperation = 'source-atop'; sx.fillStyle = g; sx.fillRect(0, 0, W, H);
    g = sx.createRadialGradient(sat.x, sat.y, 0, sat.x, sat.y, R);
    [[0, 1], [.25, .82], [.5, .42], [.75, .13], [1, 0]].forEach(([o, a]) => g.addColorStop(o, `rgba(0,0,0,${a * (.72 + .28 * depth)})`));
    sx.globalCompositeOperation = 'destination-in'; sx.fillStyle = g; sx.fillRect(0, 0, W, H);
    ctx.drawImage(soft, 0, 0, W, H);
    letters.forEach(l => { if (l.lit > .01) { ctx.globalAlpha = smooth(clamp(l.lit)); place(ctx, l, l.day); } });
    ctx.globalAlpha = 1;
    arc(true); satellite(true);
  }

  /* ---------- run only while on screen ---------- */
  let seen = false, raf = 0, last = 0, greeted = false;
  const tick = now => { raf = 0; move(Math.min(.05, (now - last) / 1000)); last = now; draw(); if (seen) raf = requestAnimationFrame(tick); };
  const start = () => { if (!raf && !still) { last = performance.now(); raf = requestAnimationFrame(tick); } };
  const fit = () => {
    build();
    if (still) { sat.a = 1.05; Object.assign(sat, onRing(sat.a), { front: true, tail: [] }); letters.forEach(l => { l.lit = 1; }); draw(); } else if (!seen) { move(0); draw(); }
    box.classList.add('is-live');
  };
  const orbit = () => { if (!still && lap <= 0) lap = 1; start(); };
  fit();
  (document.fonts ? document.fonts.load(font(100), WORD) : Promise.resolve()).catch(() => {}).then(fit);
  new IntersectionObserver(([e]) => {
    seen = e.isIntersecting; if (seen) start();
    if (e.intersectionRatio > .6 && !greeted) { greeted = true; orbit(); }  // the first time it comes up: one lap, so the whole name lights up
  }, { threshold: [0, .65] }).observe(box);
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { if (box.clientWidth !== W || box.clientHeight !== H) fit(); }, 120); });
  if (still) return;

  /* ---------- mouse, touch, keyboard ---------- */
  const cursor = document.getElementById('cursor');
  const at = e => { const r = box.getBoundingClientRect(); hand.x = clamp(e.clientX - r.left, 8, W - 8); hand.y = clamp(e.clientY - r.top, 8, H - 8); };
  const take = e => { at(e); hand.on = true; if (e.pointerType === 'mouse') cursor.classList.add('is-off'); };
  const release = () => {
    if (!hand.on) return; hand.on = false; cursor.classList.remove('is-off');
    const c = Math.cos(-ring.tilt), s = Math.sin(-ring.tilt), vx = sat.x - ring.cx, vy = sat.y - ring.cy;
    sat.a = (Math.atan2((vx * s + vy * c) / ring.ry, (vx * c - vy * s) / ring.rx) + TAU) % TAU;     // rejoin the ring at the nearest point
  };
  box.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') take(e); });
  box.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') take(e); });
  box.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && !hand.on) take(e); else if (hand.on) at(e); }, { passive: true });
  ['pointerleave', 'pointercancel'].forEach(n => box.addEventListener(n, release));
  box.addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') release(); });
  box.addEventListener('click', orbit);
})();
