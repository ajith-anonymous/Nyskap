/* =========================================================
   PHASE 1 — Loader
   000 → 100 counter while a cursive "Nyskap" signature is
   written stroke by stroke. Pen speed slows on tight curves
   and eases in/out of every stroke, like a real hand.
   Then a star "dot" pops, the starfield warps, and the
   star expands to reveal the site.
   ========================================================= */
(function () {
  const loader = document.getElementById('loader');
  const num = document.getElementById('loaderNum');
  const svg = document.getElementById('signature');
  const pens = [...svg.querySelectorAll('.sig-pen')];
  const tip = svg.querySelector('.sig-tip');
  const dot = document.getElementById('sigDot');
  const starsCanvas = document.getElementById('loaderStars');
  const params = new URLSearchParams(location.search);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------- starfield ---------------- */
  const ctx = starsCanvas.getContext('2d');
  let W, H, DPR, stars = [], warp = 0, starRAF, starAlpha = 1;
  function resize() {
    DPR = Math.min(devicePixelRatio || 1, 2);
    W = starsCanvas.width = innerWidth * DPR;
    H = starsCanvas.height = innerHeight * DPR;
  }
  resize();
  addEventListener('resize', resize);
  for (let i = 0; i < 520; i++) stars.push(newStar(true));
  function newStar(rand) {
    return { x: (Math.random() - .5) * 2, y: (Math.random() - .5) * 2, z: rand ? Math.random() : 1, pz: 0, s: Math.random() * .9 + .3 };
  }
  function drawStars() {
    ctx.clearRect(0, 0, W, H);
    const cx = W / 2, cy = H / 2, f = Math.max(W, H) * .5;
    const speed = .0006 + warp * .035;
    ctx.globalAlpha = starAlpha;
    for (const s of stars) {
      s.pz = s.z;
      s.z -= speed;
      if (s.z <= .02) { Object.assign(s, newStar(false)); s.pz = s.z; continue; }
      const sx = cx + (s.x / s.z) * f, sy = cy + (s.y / s.z) * f;
      const px = cx + (s.x / s.pz) * f, py = cy + (s.y / s.pz) * f;
      const b = Math.min(1, (1 - s.z) * 1.4) * s.s;
      if (warp > .05) {
        ctx.strokeStyle = `rgba(214,224,220,${b})`;
        ctx.lineWidth = (1 - s.z) * 2.4 * DPR;
        ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(sx, sy); ctx.stroke();
      } else {
        ctx.fillStyle = `rgba(255,255,255,${b * .8})`;
        const r = (1 - s.z) * 1.4 * DPR + .3;
        ctx.fillRect(sx, sy, r, r);
      }
    }
    starRAF = requestAnimationFrame(drawStars);
  }
  drawStars();

  /* ---------------- pen timing model ---------------- */
  const VB_W = 900, VB_H = 380;
  const STEP = 2.5;              // sampling resolution (svg units)
  const LIFT = 34;               // "cost" of lifting the pen between strokes
  const strokes = pens.map(p => {
    const L = p.getTotalLength();
    p.style.strokeDasharray = `${L} ${L}`;
    p.style.strokeDashoffset = L;
    // sample points & build cost (time) per sample from curvature
    const n = Math.max(2, Math.ceil(L / STEP));
    const pts = [];
    for (let i = 0; i <= n; i++) pts.push(p.getPointAtLength((i / n) * L));
    const cost = [0];
    let prevAng = null;
    for (let i = 1; i <= n; i++) {
      const a = Math.atan2(pts[i].y - pts[i - 1].y, pts[i].x - pts[i - 1].x);
      let turn = 0;
      if (prevAng !== null) { turn = Math.abs(a - prevAng); if (turn > Math.PI) turn = 2 * Math.PI - turn; }
      prevAng = a;
      const t = i / n;
      // slower at the very start (pen lands) and end (pen lifts)
      const edge = 1 + 1.6 * Math.exp(-t * 14) + 1.2 * Math.exp(-(1 - t) * 14);
      cost.push(cost[i - 1] + (1 + turn * 9) * edge);
    }
    return { p, L, pts, cost, total: cost[n] };
  });
  const totalCost = strokes.reduce((a, s) => a + s.total, 0) + LIFT * (strokes.length - 1);

  // draws signature to a 0..1 progress
  function drawTo(prog) {
    let c = prog * totalCost;
    let tipPt = null;
    for (const s of strokes) {
      if (c <= 0) { s.p.style.strokeDashoffset = s.L; s.p.style.opacity = 0; continue; }
      const local = Math.min(c, s.total);
      // binary search sample index for cost
      let lo = 0, hi = s.cost.length - 1;
      while (lo < hi) { const mid = (lo + hi) >> 1; if (s.cost[mid] < local) lo = mid + 1; else hi = mid; }
      const frac = lo / (s.cost.length - 1);
      s.p.style.opacity = 1;
      s.p.style.strokeDashoffset = s.L * (1 - frac);
      if (local < s.total) tipPt = s.pts[lo];
      c -= s.total + LIFT;
    }
    if (tipPt) { tip.setAttribute('cx', tipPt.x); tip.setAttribute('cy', tipPt.y); tip.style.opacity = 1; }
    else tip.style.opacity = 0;
  }
  drawTo(0);

  // star dot sits just after the swoosh, like a full stop
  const last = strokes[strokes.length - 1].pts.at(-1);
  const SK = Math.tan(11 * Math.PI / 180);
  dot.style.left = ((64 + last.x + 26 - SK * (last.y - 10)) / VB_W * 100) + '%';
  dot.style.top = ((last.y - 10) / VB_H * 100) + '%';

  /* ---------------- sequence ---------------- */
  const easeInOutSine = t => -(Math.cos(Math.PI * t) - 1) / 2;
  const DRAW_MS = reduce ? 600 : 3600;
  function runDraw() {
    return new Promise(res => {
      const t0 = performance.now();
      (function frame(now) {
        const t = Math.min(1, (now - t0) / DRAW_MS);
        const e = easeInOutSine(t);
        drawTo(e);
        num.textContent = String(Math.round(e * 100)).padStart(3, '0');
        if (t < 1) requestAnimationFrame(frame); else res();
      })(t0);
    });
  }
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const tween = (ms, fn, ease = t => t) => new Promise(res => {
    const t0 = performance.now();
    (function f(now) { const t = Math.min(1, (now - t0) / ms); fn(ease(t)); t < 1 ? requestAnimationFrame(f) : res(); })(t0);
  });
  const backOut = t => { const c1 = 2.6, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
  const expoIn = t => (t === 0 ? 0 : Math.pow(2, 10 * t - 10));
  const expoOut = t => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t));

  function finish() {
    loader.classList.add('is-done');
    loader.remove();
    cancelAnimationFrame(starRAF);
    document.body.classList.remove('is-loading');
    window.__nyskapLoaded = true;
    window.dispatchEvent(new CustomEvent('nyskap:loaded'));
  }

  // coming back from another page, or straight to a section: no loader, no intro
  const nav = performance.getEntriesByType('navigation')[0];
  window.__nyskapDirect = location.hash.length > 1 || !!(nav && nav.type === 'back_forward');

  async function play() {
    if (params.has('skip') || window.__nyskapDirect) { finish(); return; }
    await wait(350);
    await runDraw();
    // star pops in after the signature
    await tween(520, t => { dot.style.transform = `scale(${backOut(t)})`; });
    await wait(380);
    const sigG = svg.querySelector('.sig-pens');
    // fade counter + signature, warp stars
    await tween(650, t => {
      num.style.opacity = 1 - t;
      sigG.style.opacity = 1 - t;
      document.querySelector('.loader__meta').style.opacity = 1 - t;
      warp = expoIn(t);
      dot.style.transform = `scale(${1 + t * 1.8})`;
    });
    if (params.has('sig')) return; // debug: stop here
    // star expands to fill the screen
    const r = dot.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    const far = Math.hypot(Math.max(cx, innerWidth - cx), Math.max(cy, innerHeight - cy));
    const target = (far * 2.1) / 14;
    window.dispatchEvent(new CustomEvent('nyskap:reveal'));
    await tween(900, t => {
      dot.style.transform = `scale(${2.8 + (target - 2.8) * t})`;
      warp = 1 - t * .3;
    }, expoIn);
    // white flash → reveal the hero
    loader.style.background = 'transparent';
    starAlpha = 0;
    await tween(800, t => { dot.style.opacity = 1 - t; }, expoOut);
    finish();
  }

  // wait for fonts so the page behind is ready, but don't block forever
  Promise.race([document.fonts ? document.fonts.ready : Promise.resolve(), wait(1200)]).then(play);
})();
