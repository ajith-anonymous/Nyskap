/* =========================================================
   PORTAL — the way into "Let's connect"
   1. Outlined letters drift in and form the thought.
   2. The same letters rearrange and turn solid: the thought gets built.
      Letters the second line does not need float off; missing ones arrive.
   3. The camera flies through the O of "world". The contact section waits
      behind it, pinned, and is only visible inside the O until we are through.
   Layout (css .portal): stage and contact are both sticky, so nothing here moves
   the page; this file only draws letters and sets the size of the opening.
   ========================================================= */
(function () {
  const root = document.getElementById('portal');
  if (!root) return;
  const canvas = document.getElementById('portalCv'), ctx = canvas.getContext('2d');
  const contact = root.querySelector('.contact'), run = root.querySelector('.portal__run'), hold = root.querySelector('.portal__hold');
  const anchor = document.getElementById('contact');
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !ctx) return;      // css shows the statement as plain text
  root.classList.add('is-live');

  const LINES = {
    wide: [['IT ALREADY WORKS', 'IN YOUR HEAD.'], ["LET'S PUT IT", 'IN THE WORLD.']],
    tall: [['IT ALREADY', 'WORKS IN', 'YOUR HEAD.'], ["LET'S", 'PUT IT', 'IN THE', 'WORLD.']],
  };
  const TRACK = -.03, GAP = .07, LEAD = .92, GREEN = [79, 227, 166];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const smooth = t => t * t * t * (t * (6 * t - 15) + 10);
  const ramp = (a, b, v) => smooth(clamp((v - a) / (b - a)));
  const mix = (a, b, k) => a + (b - a) * k;
  const font = px => `700 ${px}px "Inter Tight", "Helvetica Neue", Arial, sans-serif`;
  let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  /* ---------- where every letter sits in each of the two sentences ---------- */
  let W = 0, H = 0, A = 1, K = 1, letters = [], O = null, base0 = 100;
  function place(lines) {
    ctx.font = font(100);
    const gaps = l => l.split(' ').length - 1;
    const width = l => ctx.measureText(l).width + ((l.length - 1) * TRACK + gaps(l) * GAP) * 100;
    const fs = Math.min(100 * W * (W < 701 ? .88 : .86) / Math.max(...lines.map(width)), H * .64 / (lines.length * LEAD));
    const cap = .727 * fs, step = LEAD * fs, top = (H - (step * (lines.length - 1) + cap)) / 2 + cap, out = [];
    ctx.font = font(fs);
    lines.forEach((l, r) => {
      const w = ctx.measureText(l).width + ((l.length - 1) * TRACK + gaps(l) * GAP) * fs;
      [...l].forEach((c, i) => {
        if (c === ' ') return;
        // measured up to and including this letter, so the font's own kerning is kept
        const cw = ctx.measureText(c).width;
        const x = ctx.measureText(l.slice(0, i + 1)).width - cw + (i * TRACK + gaps(l.slice(0, i)) * GAP) * fs;
        out.push({ c, x: (W - w) / 2 + x + cw / 2, y: top + r * step - cap / 2, fs });
      });
    });
    return out;
  }

  // the hole of the O, measured from the drawn letter so any fallback font works too
  function hole() {
    const s = 200, c = document.createElement('canvas'); c.width = c.height = s * 1.4;
    const x = c.getContext('2d', { willReadFrequently: true }); x.font = font(s); x.textAlign = 'center';
    const mid = c.width / 2; x.fillText('O', mid, mid + .727 * s / 2);
    const on = (px, py) => x.getImageData(px, py, 1, 1).data[3] > 120;
    const reach = (dx, dy) => { let i = 0; while (i < mid - 1 && !on(mid + dx * i, mid + dy * i)) i++; let j = i; while (j < mid - 1 && on(mid + dx * j, mid + dy * j)) j++; return [i / s, (j - i) / s]; };
    const [rx, tx] = reach(1, 0), [ry, ty] = reach(0, 1);
    return { rx: rx + tx * .4, ry: ry + ty * .4, inner: Math.min(rx, ry) };
  }

  function build() {
    const dpr = Math.min(devicePixelRatio || 1, innerWidth < 701 ? 1.5 : 2);
    W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    A = run.offsetHeight / H; K = hold.offsetHeight / H;
    anchor.style.top = run.offsetHeight + hold.offsetHeight + 'px';
    seed = 11; sprites = {};
    const set = LINES[W / H < .95 ? 'tall' : 'wide'], from = place(set[0]), to = place(set[1]);
    base0 = from[0].fs;
    // pair equal letters, nearest first, so paths stay short; the rest leave or arrive
    letters = to.map(b => {
      let best = -1, d = 1e9;
      from.forEach((a, i) => { if (!a.used && a.c === b.c) { const q = Math.hypot(a.x - b.x, a.y - b.y); if (q < d) { d = q; best = i; } } });
      if (best < 0) return { a: null, b };
      from[best].used = true; return { a: from[best], b };
    }).concat(from.filter(a => !a.used).map(a => ({ a, b: null })));
    letters.forEach(l => {
      const p = l.a || l.b;
      l.in = clamp(p.x / W) * .45 + rnd() * .25;                                   // reading order, with a little chance
      l.mv = clamp((l.b || l.a).x / W) * .3 + rnd() * .2;
      l.dx = (rnd() - .5) * W * .5; l.dy = (rnd() - .5) * H * .7; l.dr = (rnd() - .5) * 1.3; l.ds = .45 + rnd() * 1.1;
      l.ph = rnd() * 6.28; l.arc = (rnd() - .5) * H * .22;
      l.o = l.b && l.b.c === 'O';
    });
    O = { ...letters.find(l => l.o).b, ...hole() };
  }

  // outline of one letter, drawn once: stroke it, then cut the letter itself out, which
  // also removes the lines where the font's own shapes overlap inside A, D, R...
  let sprites = {};
  function outline(c, fs) {
    if (sprites[c]) return sprites[c];
    const d = canvas.width / W, s = Math.ceil(fs * 1.25 * d), cv = document.createElement('canvas'), x = cv.getContext('2d');
    cv.width = cv.height = s; x.font = font(fs * d); x.textAlign = 'center'; x.lineJoin = 'round';
    x.strokeStyle = '#fff'; x.lineWidth = 2 * clamp(fs * .009, 1.1, 2.2) * d;
    const y = s / 2 + .727 * fs * d / 2;
    x.strokeText(c, s / 2, y); x.globalCompositeOperation = 'destination-out'; x.fillText(c, s / 2, y);
    return (sprites[c] = { cv, k: 1.25 });
  }

  /* ---------- drawing ---------- */
  function glyph(c, x, y, fs, rot, alpha, solid, rgb) {
    if (alpha < .005) return;
    ctx.save(); ctx.translate(x, y); if (rot) ctx.rotate(rot);
    ctx.font = font(fs); const base = .727 * fs / 2;
    ctx.globalAlpha = alpha;
    if (solid < 1) { const s = outline(c, base0), w = fs * s.k; ctx.globalAlpha = alpha * .85 * (1 - solid); ctx.drawImage(s.cv, -w / 2, -w / 2, w, w); }
    if (solid > 0) { ctx.globalAlpha = alpha * solid; ctx.fillStyle = `rgb(${rgb})`; ctx.fillText(c, 0, base); }
    ctx.restore();
  }

  // while someone uses the form, the browser may scroll it into view (Tab, a phone keyboard): that must
  // not close the door on them. Scrolling back by hand still plays the way out
  let busy = false;
  ['focusin', 'click'].forEach(e => contact.addEventListener(e, () => { busy = true; }));
  ['wheel', 'touchmove'].forEach(e => addEventListener(e, () => { busy = false; }, { passive: true }));

  let state = '';
  function open(q, cx, cy, rx, ry) {
    const s = q <= 0 ? 'shut' : q >= 1 ? 'open' : 'moving';
    if (s !== state) { state = s; contact.dataset.door = s; if (s === 'open') contact.style.clipPath = ''; }
    if (s === 'moving') { contact.style.clipPath = `ellipse(${rx.toFixed(1)}px ${ry.toFixed(1)}px at ${cx.toFixed(1)}px ${cy.toFixed(1)}px)`; contact.style.setProperty('--q', Math.min(1, q / .92).toFixed(4)); }
  }

  function draw(now) {
    const box = root.getBoundingClientRect(); if (box.top > H * 1.3) { open(0); return; }
    const f = (H - box.top) / H;                          // 1 = stage pinned, 1 + A = contact pinned
    const q = clamp((f - 1 - A) / K), t = now / 1000;
    ctx.clearRect(0, 0, W, H);
    if (busy && q > 0) { open(1); return; }

    // camera: bring the O to the centre, then through it
    const need = 1.12 * Math.hypot(W, H) / 2 / (O.inner * O.fs);                   // zoom at which the hole is wider than the screen
    const k = ramp(0, .92, q), zoom = Math.exp(Math.log(need) * k), pan = ramp(0, .55, q);
    const cx = mix(O.x, W / 2, pan), cy = mix(O.y, H / 2, pan);
    open(q >= .92 ? 1 : q, cx, cy, O.rx * O.fs * zoom, O.ry * O.fs * zoom);
    if (q >= .92) return;

    ctx.textAlign = 'center'; ctx.lineJoin = 'round';
    for (const l of letters) {
      const inn = ramp(l.in * .7, l.in * .7 + .55, (f - .3) / .95);                // the thought gathers
      const mv = ramp(l.mv, l.mv + .5, (f - 1.5) / .85);                           // the thought is built
      const far = 1 - inn, bob = (1 - mv) * Math.sin(t * .8 + l.ph) * H * .005;
      let x, y, fs, rot, al, solid;
      if (l.a) {
        x = l.a.x + l.dx * far; y = l.a.y + l.dy * far + bob; fs = l.a.fs * mix(1, l.ds, far); rot = l.dr * far; al = inn; solid = 0;
        if (l.b) {
          x = mix(x, l.b.x, mv); y = mix(y, l.b.y, mv) + Math.sin(mv * Math.PI) * l.arc; fs = mix(fs, l.b.fs, mv);
          rot += Math.sin(mv * Math.PI) * l.dr * .25; solid = ramp(.45, 1, mv);
        } else {                                                                   // not needed: let it drift away
          x += l.dx * .7 * mv; y += l.dy * .7 * mv - H * .1 * mv; fs *= 1 - .6 * mv; rot += l.dr * mv; al *= 1 - ramp(0, .8, mv);
        }
      } else {                                                                     // new letter, comes from behind the viewer
        const o = 1 - mv;
        x = l.b.x + l.dx * .5 * o; y = l.b.y + l.dy * .5 * o; fs = l.b.fs * (1 + 1.6 * o); rot = l.dr * .4 * o; al = ramp(.25, 1, mv); solid = ramp(.45, 1, mv);
      }
      if (zoom > 1) { x = cx + (x - O.x) * zoom; y = cy + (y - O.y) * zoom; fs *= zoom; }
      const r = fs * .9; if (x < -r || x > W + r || y < -r || y > H + r) continue;
      const tint = l.o ? ramp(.5, 1, mv) : 0;
      glyph(l.c || (l.b || l.a).c, x, y, fs, rot, al * (l.o ? 1 : 1 - ramp(.35, .7, q)), solid, GREEN.map(g => Math.round(mix(255, g, tint))).join());
    }
  }

  /* ---------- run only while it is on screen ---------- */
  let seen = false, raf = 0;
  const tick = now => { raf = 0; draw(now); if (seen) raf = requestAnimationFrame(tick); };
  const start = () => { if (!raf) raf = requestAnimationFrame(tick); };
  const refit = () => { build(); start(); };
  build(); open(0);
  (document.fonts ? document.fonts.load(font(100), 'WORLD') : Promise.resolve()).catch(() => {}).then(refit);
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; start(); }, { rootMargin: '20% 0px' }).observe(root);
  addEventListener('scroll', start, { passive: true });                             // a fast jump (menu, link) must never land on a shut door
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { if (canvas.clientWidth !== W || canvas.clientHeight !== H) refit(); }, 120); });

  // keyboard users who tab into the form before the door is open are taken straight through
  contact.addEventListener('focusin', () => {
    if (contact.dataset.door === 'open') return;
    window.__lenis ? window.__lenis.scrollTo(anchor, { immediate: true, force: true }) : anchor.scrollIntoView();
  });
})();
