/* =========================================================
   PHASE 1 — Loader
   000 → 100 counter while a cursive "Nyskap" signature is
   written stroke by stroke. Pen speed slows on tight curves
   and eases in/out of every stroke, like a real hand.
   Then a star "dot" pops, the starfield warps, and the
   star expands to reveal the site.
   ========================================================= */
(function () {
  // coming back from another page, straight to a section, or less motion asked for: no loader, no intro.
  // Within one visit it plays once (a refresh plays it again).
  const params = new URLSearchParams(location.search);
  const nav = performance.getEntriesByType('navigation')[0], type = nav ? nav.type : '';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let seen = false; try { seen = !!sessionStorage.nyskapSeen; sessionStorage.nyskapSeen = '1'; } catch { /* private mode: just play it */ }
  window.__nyskapDirect = location.hash.length > 1 || type === 'back_forward' || reduce || (seen && type !== 'reload');
  const loader = document.getElementById('loader');
  let starRAF = 0, over = false;
  function finish() {
    if (over) return; over = true;
    loader.remove();
    cancelAnimationFrame(starRAF);
    document.body.classList.remove('is-loading');
    window.__nyskapLoaded = true;
    window.dispatchEvent(new CustomEvent('nyskap:loaded'));
  }
  const fonts = Promise.race([document.fonts ? document.fonts.ready : Promise.resolve(), new Promise(r => setTimeout(r, 1200))]);
  if (params.has('skip') || window.__nyskapDirect) { fonts.then(finish); loader.style.visibility = 'hidden'; return; }

  const num = document.getElementById('loaderNum');
  const svg = document.getElementById('signature');
  const pens = [...svg.querySelectorAll('.sig-pen')];
  const tip = svg.querySelector('.sig-tip');
  const dot = document.getElementById('sigDot');
  const starsCanvas = document.getElementById('loaderStars');

  /* ---------------- starfield ---------------- */
  const ctx = starsCanvas.getContext('2d');
  let W, H, DPR, stars = [], warp = 0, starAlpha = 1;
  function resize() {
    DPR = Math.min(devicePixelRatio || 1, 2);
    W = starsCanvas.width = innerWidth * DPR;
    H = starsCanvas.height = innerHeight * DPR;
  }
  resize();
  addEventListener('resize', resize);
  for (let i = 0; i < (innerWidth < 701 ? 260 : 520); i++) stars.push(newStar(true));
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
  const LIFT = 34;               // "cost" of lifting the pen between strokes
  const SAMPLES = 28;            // points per curve
  // the strokes are plain cubic curves, so they are measured here directly:
  // asking the browser for every point (getPointAtLength) froze phones for seconds
  function flatten(d) {
    const v = d.match(/-?[\d.]+/g).map(Number), pts = [{ x: v[0], y: v[1] }], len = [0];
    for (let i = 2; i + 5 < v.length; i += 6) {
      const a = pts[pts.length - 1], x0 = a.x, y0 = a.y;
      for (let k = 1; k <= SAMPLES; k++) {
        const t = k / SAMPLES, u = 1 - t, b0 = u * u * u, b1 = 3 * u * u * t, b2 = 3 * u * t * t, b3 = t * t * t, q = pts[pts.length - 1];
        const x = b0 * x0 + b1 * v[i] + b2 * v[i + 2] + b3 * v[i + 4], y = b0 * y0 + b1 * v[i + 1] + b2 * v[i + 3] + b3 * v[i + 5];
        pts.push({ x, y }); len.push(len[len.length - 1] + Math.hypot(x - q.x, y - q.y));
      }
    }
    return { pts, len };
  }
  const strokes = pens.map(p => {
    const { pts, len } = flatten(p.getAttribute('d')), n = pts.length - 1, L = len[n];
    p.style.strokeDasharray = `${L} ${L + 2}`;
    p.style.strokeDashoffset = L;
    const cost = [0];                                          // time per sample, from curvature
    let prevAng = null;
    for (let i = 1; i <= n; i++) {
      const a = Math.atan2(pts[i].y - pts[i - 1].y, pts[i].x - pts[i - 1].x), t = len[i] / L;
      let turn = 0;
      if (prevAng !== null) { turn = Math.abs(a - prevAng); if (turn > Math.PI) turn = 2 * Math.PI - turn; }
      prevAng = a;
      // slower at the very start (pen lands) and end (pen lifts)
      const edge = 1 + 1.6 * Math.exp(-t * 14) + 1.2 * Math.exp(-(1 - t) * 14);
      cost.push(cost[i - 1] + ((len[i] - len[i - 1]) / 2.5 + turn * 9) * edge);
    }
    return { p, L, pts, len, cost, total: cost[n] };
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
      const a = Math.max(0, lo - 1), k = lo ? (local - s.cost[a]) / (s.cost[lo] - s.cost[a] || 1) : 0, mix = (p, q) => p + (q - p) * k;
      s.p.style.opacity = 1;
      s.p.style.strokeDashoffset = s.L - mix(s.len[a], s.len[lo]);
      if (local < s.total) tipPt = { x: mix(s.pts[a].x, s.pts[lo].x), y: mix(s.pts[a].y, s.pts[lo].y) };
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
  const DRAW_MS = 1500;
  function runDraw() {
    return new Promise(res => {
      const t0 = performance.now();
      (function frame(now) {
        if (over) return;
        const t = Math.min(1, Math.max(0, now - t0) / DRAW_MS);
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
    (function f(now) { if (over) return; const t = Math.min(1, (now - t0) / ms); fn(ease(t)); t < 1 ? requestAnimationFrame(f) : res(); })(t0);
  });
  const backOut = t => { const c1 = 2.6, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
  const expoIn = t => (t === 0 ? 0 : Math.pow(2, 10 * t - 10));
  const expoOut = t => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t));

  // anyone can go straight in: the Skip button, Escape, Enter or a scroll
  const skip = () => { if (!over) { window.__nyskapDirect = true; finish(); } };
  document.getElementById('loaderSkip').addEventListener('click', skip);
  addEventListener('wheel', skip, { once: true, passive: true });
  addEventListener('keydown', e => { if (e.key === 'Escape') skip(); }, { once: true });

  async function play() {
    await wait(120);
    await runDraw();
    // star pops in after the signature
    await tween(340, t => { dot.style.transform = `scale(${backOut(t)})`; });
    await wait(100);
    const sigG = svg.querySelector('.sig-pens');
    // fade counter + signature, warp stars
    await tween(380, t => {
      num.style.opacity = document.getElementById('loaderSkip').style.opacity = 1 - t;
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
    await tween(620, t => {
      dot.style.transform = `scale(${2.8 + (target - 2.8) * t})`;
      warp = 1 - t * .3;
    }, expoIn);
    // white flash → reveal the hero
    loader.style.background = 'transparent';
    starAlpha = 0;
    await tween(420, t => { dot.style.opacity = 1 - t; }, expoOut);
    finish();
  }

  fonts.then(play);
})();
