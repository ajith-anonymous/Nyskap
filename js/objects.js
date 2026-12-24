/* =========================================================
   SERVICE OBJECTS — one chrome-and-green object per service
   (megaphone, bot, browser window, customers, cloud), drawn one at a time
   in a single canvas. Used by the home section and by services.html.
   ========================================================= */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { studioLight } from './studio.js';

const N = window.NYSKAP.services.length;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- objects ---------- */
function build(canvas) {
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true }); } catch { return null; }
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(28, 1, .1, 60);

  studioLight(renderer, scene);

  const add = (g, geo, mat, fn) => { const m = new THREE.Mesh(geo, mat); fn && fn(m); g.add(m); return m; };
  const box = (w, h, d, r) => new RoundedBoxGeometry(w, h, d, 6, r);
  const flat = (pts, depth) => {                            // a flat outline with soft edges, centred on its own depth
    const s = new THREE.Shape(); pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath();
    return new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: .025, bevelThickness: .025, bevelSegments: 4 }).translate(0, 0, -depth / 2);
  };
  const MAKERS = [
    (g, m) => {                                             // Ads: a megaphone
      const horn = new THREE.Group(); g.add(horn); horn.rotation.z = -Math.PI / 2; horn.position.x = -.22;
      const outer = [], inner = [];
      for (let i = 0; i <= 28; i++) { const t = i / 28, r = .2 + .5 * Math.pow(t, 1.7), y = -.2 + .95 * t; outer.push(new THREE.Vector2(r, y)); inner.push(new THREE.Vector2(r - .03, y + .01)); }
      m.chrome.side = m.green.side = THREE.DoubleSide;
      add(horn, new THREE.LatheGeometry(outer, 96), m.chrome);
      add(horn, new THREE.LatheGeometry(inner, 96), m.green);
      add(horn, new THREE.TorusGeometry(.69, .045, 20, 110), m.chrome, o => { o.rotation.x = Math.PI / 2; o.position.y = .76; });
      add(horn, new THREE.CylinderGeometry(.235, .235, .42, 56), m.green, o => { o.position.y = -.36; });
      add(horn, new THREE.TorusGeometry(.225, .035, 16, 64), m.chrome, o => { o.rotation.x = Math.PI / 2; o.position.y = -.16; });
      add(horn, new THREE.SphereGeometry(.225, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2), m.chrome, o => { o.rotation.x = Math.PI; o.position.y = -.56; o.scale.y = .5; });
      add(g, new THREE.CapsuleGeometry(.09, .42, 12, 28), m.chrome, o => { o.position.set(-.5, -.42, 0); o.rotation.z = -.2; });
      [.3, .52].forEach(r => add(g, new THREE.TorusGeometry(r, .036, 14, 48, 1.25), m.glow, o => { o.position.set(.6, 0, 0); o.rotation.z = -.625; }));
      return [.1, -.5, .16];
    },
    (g, m) => {                                             // AI automations: a friendly bot
      add(g, box(1.36, 1, .92, .26), m.chrome, o => { o.position.y = .16; });
      add(g, box(1.1, .66, .12, .058), m.dark, o => { o.position.set(0, .16, .44); });
      const eyes = new THREE.Group(); eyes.position.set(0, .23, .52); g.add(eyes); g.userData.eyes = eyes;
      [-.25, .25].forEach(x => add(eyes, new THREE.CapsuleGeometry(.075, .09, 10, 24), m.glow, o => { o.position.x = x; o.scale.z = .45; }));
      add(g, new THREE.TorusGeometry(.13, .024, 12, 36, Math.PI * .8), m.glow, o => { o.position.set(0, .06, .51); o.rotation.z = Math.PI * 1.1; });
      [-1, 1].forEach(s => {
        add(g, new THREE.CylinderGeometry(.21, .21, .14, 48), m.green, o => { o.rotation.z = Math.PI / 2; o.position.set(s * .74, .16, 0); });
        add(g, new THREE.CapsuleGeometry(.085, .22, 10, 24), m.chrome, o => { o.position.set(s * .56, -.62, .02); o.rotation.z = s * .35; });
      });
      add(g, new THREE.CylinderGeometry(.03, .03, .26, 16), m.chrome, o => { o.position.y = .77; });
      add(g, new THREE.SphereGeometry(.105, 36, 24), m.glow, o => { o.position.y = .95; });
      add(g, new THREE.CylinderGeometry(.17, .17, .16, 40), m.dark, o => { o.position.y = -.38; });
      add(g, box(.86, .5, .6, .2), m.green, o => { o.position.y = -.66; });
      add(g, new THREE.CylinderGeometry(.09, .09, .04, 32), m.glow, o => { o.rotation.x = Math.PI / 2; o.position.set(0, -.62, .3); });
      return [.08, -.25, 0];
    },
    (g, m) => {                                             // Websites: a browser window and a cursor
      add(g, box(1.96, 1.42, .14, .068), m.chrome);
      add(g, box(1.8, 1.02, .06, .028), m.dark, o => { o.position.set(0, -.12, .06); });
      [0, 1, 2].forEach(i => add(g, new THREE.SphereGeometry(.05, 24, 18), i ? m.dark : m.glow, o => { o.position.set(-.82 + i * .16, .55, .07); }));
      add(g, box(1.16, .09, .04, .018), m.dark, o => { o.position.set(.26, .55, .06); });
      add(g, box(.78, .56, .07, .03), m.green, o => { o.position.set(-.41, .05, .1); });
      [[.42, .24, .62], [.36, .08, .5], [.28, -.08, .34]].forEach(([x, y, w]) => add(g, box(w, .075, .05, .022), m.chrome, o => { o.position.set(x, y, .1); }));
      [-.56, 0, .56].forEach(x => add(g, box(.48, .2, .06, .028), m.green, o => { o.position.set(x, -.42, .1); }));
      add(g, flat([[0, 0], [0, -.62], [.15, -.49], [.26, -.72], [.37, -.67], [.265, -.45], [.45, -.43]], .08), m.lite, o => { o.position.set(.42, -.18, .36); });
      return [.05, -.38, .04];
    },
    (g, m) => {                                             // CRMs: customers, and the conversation with them
      const person = (x, y, z, s, mat) => {
        const p = new THREE.Group(); p.position.set(x, y, z); p.scale.setScalar(s); g.add(p);
        add(p, new THREE.SphereGeometry(.3, 56, 36), mat, o => { o.position.y = .42; });
        const body = [[0, .02], [.16, .01], [.3, -.05], [.42, -.17], [.48, -.34], [.49, -.52], [.44, -.57], [0, -.57]].map(q => new THREE.Vector2(...q));
        add(p, new THREE.LatheGeometry(new THREE.SplineCurve(body.slice(0, 6)).getPoints(30).concat(body.slice(6)).reverse(), 72), mat, o => { o.scale.z = .72; });
      };
      person(-.62, -.24, -.28, .82, m.chrome); person(.62, -.24, -.28, .82, m.chrome); person(0, -.32, .16, 1.06, m.green);
      const b = new THREE.Group(); b.position.set(.56, .68, .12); g.add(b);
      add(b, box(.72, .42, .16, .078), m.chrome);
      add(b, flat([[-.2, -.14], [.02, -.14], [-.24, -.36]], .06), m.chrome);
      [-.19, 0, .19].forEach(x => add(b, new THREE.SphereGeometry(.05, 24, 18), m.glow, o => { o.position.set(x, 0, .09); }));
      return [.1, -.3, 0];
    },
    (g, m) => {                                             // SaaS: software in the cloud
      const c = new THREE.Group(); c.position.set(0, .02, -.1); c.scale.z = .74; g.add(c);
      [[-.58, -.16, .38], [-.16, .2, .54], [.36, .08, .44], [.7, -.2, .34]].forEach(([x, y, r]) => add(c, new THREE.SphereGeometry(r, 72, 48), m.chrome, o => o.position.set(x, y, 0)));
      add(c, new THREE.CapsuleGeometry(.33, 1.2, 20, 56), m.chrome, o => { o.rotation.z = Math.PI / 2; o.position.set(.06, -.22, 0); });
      add(g, flat([[-.11, -.42], [.11, -.42], [.11, -.02], [.3, -.02], [0, .34], [-.3, -.02], [-.11, -.02]], .14), m.green, o => { o.position.set(.02, -.12, .5); g.userData.lift = o; });
      return [.06, -.35, 0];
    },
  ];
  const objs = MAKERS.slice(0, N).map(make => {
    const g = new THREE.Group();
    const m = {                                             // own materials, so each object fades alone
      chrome: new THREE.MeshStandardMaterial({ color: 0xe6ecea, metalness: 1, roughness: .13, transparent: true }),
      green: new THREE.MeshPhysicalMaterial({ color: 0x0a9c78, metalness: .6, roughness: .28, clearcoat: 1, clearcoatRoughness: .12, emissive: 0x03543f, emissiveIntensity: .45, transparent: true }),
      dark: new THREE.MeshPhysicalMaterial({ color: 0x07110f, metalness: .3, roughness: .22, clearcoat: 1, clearcoatRoughness: .08, transparent: true }),
      lite: new THREE.MeshPhysicalMaterial({ color: 0xf1f7f4, metalness: .1, roughness: .25, clearcoat: 1, clearcoatRoughness: .1, transparent: true }),
      glow: new THREE.MeshStandardMaterial({ color: 0x0c3b2a, roughness: .4, emissive: 0x5cf0b4, emissiveIntensity: 1.25, transparent: true }),
    };
    const rest = make(g, m); scene.add(g);
    return { g, mats: Object.values(m), rest, k: 0 };
  });
  return { renderer, scene, camera, objs };
}

/* holder: the box the canvas fills. current(): index of the object to show.
   frame(w / h) -> { size, at: [x, y] } in a view 2 units tall. */
export function showObjects({ canvas, holder, current, frame, near = holder }) {
  let gl = null, size = 1, box = holder;
  function resize() {
    if (!gl) return;
    const w = box.clientWidth, h = box.clientHeight;
    gl.renderer.setPixelRatio(Math.min(devicePixelRatio || 1, innerWidth < 701 ? 1.5 : 2));
    gl.renderer.setSize(w, h, false);
    // world units: the card is 2 tall; the object sits a little above the middle
    gl.camera.aspect = w / h; gl.camera.position.z = 1 / Math.tan(gl.camera.fov * Math.PI / 360); gl.camera.updateProjectionMatrix();
    const f = frame(w / h); size = f.size; gl.at = f.at;
  }
  const mouse = { x: 0, y: 0, sx: 0, sy: 0 };
  holder.addEventListener('pointermove', e => { const r = holder.getBoundingClientRect(); mouse.x = (e.clientX - r.left) / r.width - .5; mouse.y = (e.clientY - r.top) / r.height - .5; });
  holder.addEventListener('pointerleave', () => { mouse.x = mouse.y = 0; });

  let time = 0;
  function render(dt, snap) {
    if (!gl) return;
    const on = current();
    time += reduced ? 0 : dt;
    const e = snap ? 1 : 1 - Math.exp(-dt * 4);
    mouse.sx += (mouse.x - mouse.sx) * e; mouse.sy += (mouse.y - mouse.sy) * e;
    const busy = gl.objs.some((o, i) => i !== on && o.k > .35);
    gl.objs.forEach((o, i) => {
      const to = i === on ? (busy && !snap ? o.k : 1) : 0;   // the old one leaves before the new one arrives
      o.k += (to - o.k) * (snap ? 1 : 1 - Math.exp(-dt * (to ? 3.6 : 9)));
      o.g.visible = o.k > .01;
      if (!o.g.visible) return;
      const away = reduced ? 0 : 1 - o.k;
      o.g.position.set(gl.at[0], gl.at[1] + (reduced ? 0 : Math.sin(time * .7) * .018), 0);
      o.g.scale.setScalar(size * (.84 + .16 * o.k));
      o.g.rotation.set(o.rest[0] + Math.sin(time * .45) * .12 + mouse.sy * .7, o.rest[1] + Math.sin(time * .35) * .45 + mouse.sx * 1.1 + away * 1.3, o.rest[2]);
      const { eyes, lift } = o.g.userData;                    // tiny signs of life: the bot blinks, the arrow rises
      if (eyes) eyes.scale.y = time % 4.2 > 4.05 ? .12 : 1;
      if (lift) lift.position.y = -.12 + Math.sin(time * 1.3) * .035;
      o.mats.forEach(m => { m.opacity = Math.min(1, o.k * 1.15); });
    });
    gl.renderer.render(gl.scene, gl.camera);
  }

  /* ---------- build just before it is needed, draw only while on screen ---------- */
  new IntersectionObserver(async ([e], io) => {
    if (!e.isIntersecting) return;
    io.disconnect(); const made = build(canvas);
    if (!made) { document.documentElement.classList.add('no-gl'); return; }
    try { await made.renderer.compileAsync(made.scene, made.camera); } catch { /* it compiles on first draw instead */ }
    gl = made; resize(); render(0, true);
  }, { rootMargin: '100% 0px' }).observe(near);

  let inView = false, last = 0, raf = 0;
  function tick(now) {
    raf = 0; if (!inView) return;
    render(Math.min(.05, (now - last) / 1000), false); last = now;
    raf = requestAnimationFrame(tick);
  }
  new IntersectionObserver(([e]) => {
    inView = e.isIntersecting;
    if (inView && !raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
  }).observe(canvas);
  addEventListener('resize', () => { resize(); render(0, true); });
  return { moveTo(el) { if (el !== box) { box = el; el.append(canvas); resize(); render(0, true); } } };
}
