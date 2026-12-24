/* =========================================================
   WHY NYSKAP — a broken bridge joins up behind the quote
   Each deck piece is one service. At first they drift apart in space
   ("separate orbits"). As you scroll they settle into place one after
   another, the towers rise, the cables draw across, and lights start to
   run along one clear bridge ("one system").
   Bridge units: every deck piece is 1 long; the whole group is scaled.
   ========================================================= */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { studioLight } from './studio.js';

const section = document.getElementById('why');
const stage = section.querySelector('.why__stage');
const canvas = document.getElementById('whyGl');
const text = document.getElementById('whyText');
const names = window.NYSKAP.services.map(s => s.name), N = names.length;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ramp = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * t * (t * (6 * t - 15) + 10); };
const mix = (a, b, k) => a + (b - a) * k;

/* ---------- words ---------- */
const words = [];
[...text.childNodes].forEach(n => {
  const hl = n.nodeType === 1, frag = document.createDocumentFragment();
  n.textContent.split(/(\s+)/).forEach(w => {
    if (!w.trim()) { if (w) frag.append(' '); return; }
    const s = document.createElement('span');
    s.className = 'why__w' + (hl ? ' is-hl' : ''); s.textContent = w;
    words.push(s); frag.append(s);
  });
  n.replaceWith(frag);
});
const problem = words.findIndex(w => w.textContent.endsWith('.')) + 1;   // first sentence = the problem
let lit = -1;
function lightWords(a, b) {                       // a lights the problem, b lights the answer
  const n = Math.round(a * problem) + Math.round(b * (words.length - problem));
  if (n !== lit) { lit = n; words.forEach((w, i) => w.classList.toggle('is-lit', i < n)); }
}

/* ---------- the bridge ---------- */
const HALF = N / 2, TOWER = HALF - 1, RISE = .92, SIDE = .21;   // towers stand between the outer pieces and the rest
const cableY = x => {
  const a = Math.abs(x);
  if (a <= TOWER) return mix(.13, RISE, (a / TOWER) ** 2);
  const t = Math.min(1, (a - TOWER) / 1.7); return RISE * (1 - t) ** 1.35 + .02;
};
// where each piece floats before it is needed
const DRIFT = [
  { p: [.1, -.14, .1], r: [.25, .2, .3] },
  { p: [.05, .3, -.55], r: [-.3, -.25, -.24] },
  { p: [0, -.2, .15], r: [.35, .18, -.16] },
  { p: [-.04, .34, -.4], r: [-.22, .3, .28] },
  { p: [-.1, -.12, .1], r: [.3, -.24, -.3] },
];

function sign(label) {                            // the name on the side of the deck
  const c = document.createElement('canvas'); c.width = 1024; c.height = 150;
  const x = c.getContext('2d');
  x.font = '700 96px "Inter Tight", Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
  if ('letterSpacing' in x) x.letterSpacing = '1px';
  x.fillStyle = '#fff'; x.fillText(label.toUpperCase(), 512, 80);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}

function build() {
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true }); } catch { return null; }
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(26, 1, 1, 200);
  studioLight(renderer, scene);
  scene.environmentIntensity = .8;
  const world = new THREE.Group(); scene.add(world);

  const steel = new THREE.MeshStandardMaterial({ color: 0xc6d6d0, metalness: .95, roughness: .3 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x10201d, metalness: .7, roughness: .42 });
  const plate = new THREE.MeshPhysicalMaterial({ color: 0x0c3d30, metalness: .5, roughness: .35, clearcoat: .8, clearcoatRoughness: .2 });
  const glow = () => new THREE.MeshStandardMaterial({ color: 0x0c3b2a, roughness: .5, emissive: 0x5cf0b4, emissiveIntensity: .12 });
  const add = (g, geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); g.add(m); return m; };

  // shared geometry
  const G = {
    deck: new RoundedBoxGeometry(.985, .05, .44, 3, .012), side: new RoundedBoxGeometry(.985, .15, .03, 3, .01),
    line: new THREE.BoxGeometry(.985, .01, .01), sign: new THREE.PlaneGeometry(.94, .1377),
    rail: new THREE.CylinderGeometry(.006, .006, .985, 8).rotateZ(Math.PI / 2), post: new THREE.CylinderGeometry(.005, .005, .08, 6),
    chord: new THREE.BoxGeometry(.93, .016, .02), brace: new THREE.CylinderGeometry(.008, .008, .2, 6),
  };
  const deck = label => {
    const g = new THREE.Group(), edge = glow();
    add(g, G.deck, steel, 0, 0, 0);
    [SIDE, -SIDE].forEach(z => {
      add(g, G.side, plate, 0, -.045, z + Math.sign(z) * .012);
      add(g, G.line, edge, 0, .036, z + Math.sign(z) * .022);
      add(g, G.rail, steel, 0, .115, z);
      for (let i = 0; i < 9; i++) add(g, G.post, steel, -.44 + i * .11, .072, z);
      add(g, G.chord, dark, 0, -.245, z);
      for (let i = 0; i < 8; i++) add(g, G.brace, dark, -.406 + i * .116, -.18, z).rotation.z = (i % 2 ? 1 : -1) * .72;
    });
    if (label) add(g, G.sign, new THREE.MeshBasicMaterial({ map: sign(label), transparent: true, toneMapped: false }), 0, -.046, SIDE + .0285);
    world.add(g);
    return { g, edge };
  };
  const pieces = names.map(n => deck(n));
  [-1, 1].forEach(s => [0, 1, 2].forEach(k => deck().g.position.set(s * (HALF + .5 + k), 0, 0)));   // solid ground on both shores

  const lampMat = glow();
  const towers = [-TOWER, TOWER].map(x => {
    const g = new THREE.Group(); world.add(g); g.position.x = x;
    [SIDE + .035, -SIDE - .035].forEach(z => {
      add(g, new RoundedBoxGeometry(.07, RISE + .62, .06, 3, .012), steel, 0, (RISE - .62) / 2 + .03, z);
      add(g, new THREE.SphereGeometry(.026, 24, 16), lampMat, 0, RISE + .075, z);
    });
    [RISE - .04, RISE * .56, -.36].forEach(y => add(g, new RoundedBoxGeometry(.05, .05, .5, 3, .01), dark, 0, y, 0));
    return g;
  });

  // main cables draw left to right; every hanger drops as the cable passes it
  const LONG = TOWER + 1.7, pts = Array.from({ length: 141 }, (_, i) => { const x = mix(-LONG, LONG, i / 140); return new THREE.Vector3(x, cableY(x), 0); });
  const tube = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 280, .0095, 8), cableMat = new THREE.MeshStandardMaterial({ color: 0xd6e6e0, metalness: .9, roughness: .25, emissive: 0x2a7d5e, emissiveIntensity: .25 });
  [SIDE, -SIDE].forEach(z => add(world, tube, cableMat, 0, 0, z));
  const hangX = []; for (let x = -HALF - .9; x < HALF + .95; x += .125) if (Math.abs(Math.abs(x) - TOWER) > .05 && cableY(x) > .06) hangX.push(x);
  const hangers = new THREE.InstancedMesh(new THREE.CylinderGeometry(.0035, .0035, 1, 5).translate(0, -.5, 0), cableMat, hangX.length * 2);
  hangers.frustumCulled = false; world.add(hangers);

  // rubble between the pieces, drawn back into the joints
  const chips = new THREE.InstancedMesh(new THREE.TetrahedronGeometry(.03, 0), steel, 54);
  chips.frustumCulled = false; world.add(chips);
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const rubble = Array.from({ length: 54 }, (_, i) => ({ j: i % (N + 1), x: (rnd() - .5) * .8, y: (rnd() - .5) * 1.1, z: (rnd() - .5) * .9, s: .3 + rnd() * .9, r: rnd() * 6 }));

  // growth travelling over the finished bridge
  const lightMat = new THREE.MeshBasicMaterial({ color: 0xbffbe2, transparent: true, opacity: 0, toneMapped: false });
  const lights = Array.from({ length: 6 }, (_, i) => add(world, new THREE.CapsuleGeometry(.011, .1, 6, 12).rotateZ(Math.PI / 2), lightMat, 0, .045, i % 2 ? .09 : -.09));

  return { renderer, scene, camera, world, pieces, towers, tube, hangers, hangX, chips, rubble, lights, lightMat, lampMat };
}

let gl = null, view = { w: 1, h: 10, phone: false };
function resize() {
  if (!gl) return;
  const W = stage.clientWidth, H = stage.clientHeight;
  gl.renderer.setPixelRatio(Math.min(devicePixelRatio || 1, innerWidth < 701 ? 1.5 : 2));
  gl.renderer.setSize(W, H, false);
  gl.camera.aspect = W / H; gl.camera.position.z = 5 / Math.tan(gl.camera.fov * Math.PI / 360); gl.camera.updateProjectionMatrix();
  view = { w: 10 * W / H, h: 10, phone: W < 701 };         // the stage is 10 units tall
}

const mouse = { x: 0, y: 0, sx: 0, sy: 0 };
if (matchMedia('(hover: hover)').matches) addEventListener('pointermove', e => { mouse.x = e.clientX / innerWidth - .5; mouse.y = e.clientY / innerHeight - .5; }, { passive: true });

const M = new THREE.Matrix4(), P = new THREE.Vector3(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), E = new THREE.Euler();
let time = 0;
function render(f, dt) {
  if (!gl) return;
  time += dt;
  const e = 1 - Math.exp(-dt * 4);
  mouse.sx += (mouse.x - mouse.sx) * e; mouse.sy += (mouse.y - mouse.sy) * e;
  const a = clamp((f - 1.15) / 1);                         // assembly, 0..1
  const joined = i => ramp(i * .155, i * .155 + .38, a);
  const cable = ramp(2, 2.5, f), done = ramp(2.3, 2.7, f);

  // framing: wide screens see the whole bridge; phones follow each piece, then step back
  const { world } = gl;
  let scale = view.w * .965 / N, focus = 0;
  if (view.phone) {
    const back = ramp(2.05, 2.5, f);
    scale = mix(view.w * .66, view.w / 3.25, back);
    focus = mix(clamp((a - .17) / .66) * (N - 1) - (N - 1) / 2, 0, back);
  }
  world.scale.setScalar(scale);
  world.rotation.set(.13 + mouse.sy * .05, -.07 * (1 - done) + mouse.sx * .08, 0);
  world.position.set(-focus * scale, view.phone ? -2.6 : -2.75, 0);

  gl.pieces.forEach(({ g, edge }, i) => {
    const k = joined(i), o = 1 - k, d = DRIFT[i % DRIFT.length], low = view.phone ? .7 : 1;
    const bob = Math.sin(time * .6 + i * 1.9) * .035 * o;
    g.position.set(i - (N - 1) / 2 + d.p[0] * o, (d.p[1] * low + bob) * o, d.p[2] * o);
    g.rotation.set(d.r[0] * o + Math.sin(time * .4 + i) * .05 * o, d.r[1] * o, (d.r[2] + Math.sin(time * .5 + i * 2) * .04) * o);
    edge.emissiveIntensity = .1 + 1.15 * ramp(.75, 1, k);
  });
  gl.towers.forEach((t, i) => {
    const k = joined(i ? N - 2 : .6), o = 1 - k;
    t.position.y = -1.5 * o; t.rotation.z = (i ? -.34 : .34) * o;
  });
  gl.lampMat.emissiveIntensity = .15 + 1.4 * cable;

  gl.tube.setDrawRange(0, Math.floor(280 * cable) * 8 * 6);
  const half = TOWER + 1.7, tip = mix(-half, half, cable);
  gl.hangX.forEach((x, i) => {
    const len = (cableY(x) - .02) * ramp(0, .35, tip - x);
    [SIDE, -SIDE].forEach((z, s) => gl.hangers.setMatrixAt(i * 2 + s, M.compose(P.set(x, cableY(x), z), Q.identity(), S.set(1, Math.max(len, .0001), 1))));
  });
  gl.hangers.instanceMatrix.needsUpdate = true;

  gl.rubble.forEach((r, i) => {
    const k = joined(Math.min(N - 1, r.j)), o = 1 - k;
    E.set(r.r + time * .2, r.r * 2 + time * .15, 0);
    gl.chips.setMatrixAt(i, M.compose(P.set(r.j - HALF + r.x * o, r.y * o + Math.sin(time * .5 + r.r) * .03 * o, r.z * o), Q.setFromEuler(E), S.setScalar(Math.max(.0001, r.s * Math.min(1, o * 1.6)))));
  });
  gl.chips.instanceMatrix.needsUpdate = true;

  gl.lightMat.opacity = done;
  gl.lights.forEach((l, i) => { const u = (time * .07 + i / gl.lights.length) % 1; l.position.x = (i % 2 ? 1 : -1) * mix(-HALF - 1, HALF + 1, u); });

  gl.renderer.render(gl.scene, gl.camera);
}

/* ---------- scroll: 0 = section enters, 1 = pinned, 3 = released ---------- */
let soft = null;
function update(dt, snap) {
  const f = reduced ? 3 : (innerHeight - section.getBoundingClientRect().top) / innerHeight;
  soft = snap || soft === null ? f : soft + (f - soft) * (1 - Math.exp(-dt * 6));
  lightWords(clamp((soft - .6) / .5), clamp((soft - 1.35) / .8));
  render(soft, dt);
}

/* ---------- build just before it is needed, draw only while on screen ---------- */
update(0, true);
new IntersectionObserver(async ([e], io) => {
  if (!e.isIntersecting) return;
  io.disconnect();
  try { await document.fonts.load('700 96px "Inter Tight"'); } catch { /* the fallback face is fine */ }
  const made = build(); if (!made) return;
  gl = made; resize(); gl = null;                    // size first, then let the driver prepare the materials in the background
  try { await made.renderer.compileAsync(made.scene, made.camera); } catch { /* it compiles on first draw instead */ }
  gl = made; update(0, true);
}, { rootMargin: '120% 0px' }).observe(section);

let inView = false, last = 0, raf = 0;
function tick(now) {
  raf = 0; if (!inView) return;
  update(Math.min(.05, (now - last) / 1000), false); last = now;
  raf = requestAnimationFrame(tick);
}
new IntersectionObserver(([e]) => {
  inView = e.isIntersecting;
  if (inView && !raf && !reduced) { last = performance.now(); raf = requestAnimationFrame(tick); }
}, { rootMargin: '10% 0px' }).observe(section);
addEventListener('resize', () => { resize(); update(0, true); });
