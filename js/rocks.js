/* =========================================================
   Hero boulders — realistic, heavy, almost still.
   Procedural rock geometry (layered + ridged noise), rough
   stone material with per-pixel grit, lit by a cool key light
   and a soft aurora-green rim from behind.
   Motion is limited to a slow camera parallax.
   ========================================================= */
import * as THREE from 'three';

const canvas = document.getElementById('heroRocks');
const hero = document.getElementById('hero');

/* ---------- 3D simplex noise (Gustavson) ---------- */
const grad3 = [[1,1,0],[-1,1,0],[1,-1,0],[-1,-1,0],[1,0,1],[-1,0,1],[1,0,-1],[-1,0,-1],[0,1,1],[0,-1,1],[0,1,-1],[0,-1,-1]];
function makeNoise(seed) {
  const p = new Uint8Array(256); for (let i = 0; i < 256; i++) p[i] = i;
  let s = seed * 9301 + 49297;
  for (let i = 255; i > 0; i--) { s = (s * 9301 + 49297) % 233280; const j = Math.floor(s / 233280 * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; }
  const perm = new Uint8Array(512); for (let i = 0; i < 512; i++) perm[i] = p[i & 255];
  const F3 = 1 / 3, G3 = 1 / 6;
  return function (x, y, z) {
    const s = (x + y + z) * F3; const i = Math.floor(x + s), j = Math.floor(y + s), k = Math.floor(z + s);
    const t = (i + j + k) * G3; const x0 = x - (i - t), y0 = y - (j - t), z0 = z - (k - t);
    let i1, j1, k1, i2, j2, k2;
    if (x0 >= y0) { if (y0 >= z0) { i1=1;j1=0;k1=0;i2=1;j2=1;k2=0; } else if (x0 >= z0) { i1=1;j1=0;k1=0;i2=1;j2=0;k2=1; } else { i1=0;j1=0;k1=1;i2=1;j2=0;k2=1; } }
    else { if (y0 < z0) { i1=0;j1=0;k1=1;i2=0;j2=1;k2=1; } else if (x0 < z0) { i1=0;j1=1;k1=0;i2=0;j2=1;k2=1; } else { i1=0;j1=1;k1=0;i2=1;j2=1;k2=0; } }
    const x1 = x0 - i1 + G3, y1 = y0 - j1 + G3, z1 = z0 - k1 + G3;
    const x2 = x0 - i2 + 2 * G3, y2 = y0 - j2 + 2 * G3, z2 = z0 - k2 + 2 * G3;
    const x3 = x0 - 1 + 3 * G3, y3 = y0 - 1 + 3 * G3, z3 = z0 - 1 + 3 * G3;
    const ii = i & 255, jj = j & 255, kk = k & 255;
    const c = (tx, ty, tz, g) => { let tt = .6 - tx * tx - ty * ty - tz * tz; if (tt < 0) return 0; tt *= tt; const gr = grad3[g % 12]; return tt * tt * (gr[0] * tx + gr[1] * ty + gr[2] * tz); };
    return 32 * (c(x0, y0, z0, perm[ii + perm[jj + perm[kk]]]) + c(x1, y1, z1, perm[ii + i1 + perm[jj + j1 + perm[kk + k1]]]) +
      c(x2, y2, z2, perm[ii + i2 + perm[jj + j2 + perm[kk + k2]]]) + c(x3, y3, z3, perm[ii + 1 + perm[jj + 1 + perm[kk + 1]]]));
  };
}

/* a sphere of even triangles whose neighbours share their corners */
function sphere(n) {
  const ico = new THREE.IcosahedronGeometry(1, 0).attributes.position, pos = [], idx = [], known = new Map();
  const A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3(), v = new THREE.Vector3();
  const q = x => Math.round((x + 1.1) * 5e4);
  for (let f = 0; f < 60; f += 3) {
    A.fromBufferAttribute(ico, f); B.fromBufferAttribute(ico, f + 1); C.fromBufferAttribute(ico, f + 2);
    const id = [];
    for (let i = 0; i <= n; i++) { id[i] = []; for (let j = 0; j <= n - i; j++) {
      v.set(0, 0, 0).addScaledVector(A, (n - i - j) / n).addScaledVector(B, i / n).addScaledVector(C, j / n).normalize();
      const edge = !i || !j || i + j === n, k = edge ? (q(v.x) * 2e5 + q(v.y)) * 2e5 + q(v.z) : 0;
      let at = edge ? known.get(k) : undefined;
      if (at === undefined) { at = pos.length / 3; pos.push(v.x, v.y, v.z); if (edge) known.set(k, at); }
      id[i][j] = at;
    } }
    for (let i = 0; i < n; i++) for (let j = 0; j < n - i; j++) {
      idx.push(id[i][j], id[i + 1][j], id[i][j + 1]);
      if (i + j < n - 1) idx.push(id[i + 1][j], id[i + 1][j + 1], id[i][j + 1]);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
  return g;
}

function rockGeometry(seed, detail, flatBottom) {
  const n = makeNoise(seed);
  const fbm = (x, y, z, oct, f = 1) => { let v = 0, a = .5; for (let i = 0; i < oct; i++) { v += a * n(x * f, y * f, z * f); f *= 2.05; a *= .5; } return v; };
  const ridged = (x, y, z, oct, f = 1) => { let v = 0, a = .5; for (let i = 0; i < oct; i++) { v += a * (1 - Math.abs(n(x * f + 11, y * f, z * f))); f *= 2.1; a *= .5; } return v; };
  // a few impact craters scattered over the surface
  let rs = seed * 7919;
  const rnd = () => ((rs = (rs * 16807) % 2147483647) / 2147483647);
  const craters = Array.from({ length: 7 }, () => {
    const v = new THREE.Vector3(rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 2 - 1).normalize();
    return { c: v, r: .18 + rnd() * .28, d: .05 + rnd() * .07 };
  });

  const g = sphere(detail);
  const pos = g.attributes.position, v = new THREE.Vector3(), w = new THREE.Vector3();
  const disp = new Float32Array(pos.count);
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i).normalize();
    // domain warp so the forms look eroded, not blobby
    const wx = fbm(v.x + 4, v.y, v.z, 2, 1.2) * .35, wy = fbm(v.x, v.y + 9, v.z, 2, 1.2) * .35;
    const big = fbm(v.x + wx, v.y + wy, v.z, 3, .8);
    const facets = ridged(v.x + wx, v.y + wy, v.z, 5, 1.6);
    const grit = fbm(v.x, v.y, v.z, 3, 10);
    let d = 1 + big * .45 + (facets - .55) * .3 + grit * .03;
    // terraced breaks: quantise slightly to get flat chipped faces
    d = d * .7 + (Math.round(d * 9) / 9) * .3;
    for (const k of craters) {
      const t = v.distanceTo(k.c) / k.r;
      if (t < 1) d -= k.d * (1 - t * t);                         // bowl
      else if (t < 1.3) d += k.d * .45 * Math.sin((t - 1) / .3 * Math.PI);   // raised rim
    }
    disp[i] = d;
    v.multiplyScalar(d);
    if (flatBottom && v.y < -.35) v.y = -.35 + (v.y + .35) * .25;
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();

  // bake cavity occlusion into vertex colour: crevices darker, exposed edges lighter
  const idx = g.index.array, sum = new Float32Array(pos.count), cnt = new Uint16Array(pos.count);
  for (let i = 0; i < idx.length; i += 3) {
    const a = idx[i], b = idx[i + 1], c = idx[i + 2];
    sum[a] += disp[b] + disp[c]; sum[b] += disp[a] + disp[c]; sum[c] += disp[a] + disp[b];
    cnt[a] += 2; cnt[b] += 2; cnt[c] += 2;
  }
  const colors = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) {
    const cav = disp[i] - sum[i] / Math.max(1, cnt[i]);          // >0 ridge, <0 hollow
    w.fromBufferAttribute(pos, i).normalize();
    const strata = .5 + .5 * Math.sin(w.y * 26 + n(w.x * 3, w.y * 3, w.z * 3) * 4);   // faint mineral banding
    let tone = .2 + THREE.MathUtils.clamp(cav * 9, -.12, .1) + strata * .025 + fbm(w.x, w.y, w.z, 2, 6) * .05;
    tone = Math.max(.05, tone);
    colors[i * 3] = tone * 1.03; colors[i * 3 + 1] = tone * 1.0; colors[i * 3 + 2] = tone * .95;
  }
  g.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  return g;
}

/* ---------- renderer ---------- */
const phone = innerWidth < 701;
const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, innerWidth < 700 ? 1.25 : 1.75));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(30, 1, .1, 100);
camera.position.set(0, 0, 14);

scene.add(new THREE.HemisphereLight(0x22403c, 0x020303, .22));
const key = new THREE.DirectionalLight(0xeef2ef, 3.6); key.position.set(-6, 7, 5); scene.add(key);
key.castShadow = true;
key.shadow.mapSize.set(phone ? 1024 : 2048, phone ? 1024 : 2048);
key.shadow.camera.left = -12; key.shadow.camera.right = 12; key.shadow.camera.top = 9; key.shadow.camera.bottom = -9;
key.shadow.camera.near = 1; key.shadow.camera.far = 50;
key.shadow.bias = -.0006; key.shadow.normalBias = .03; key.shadow.radius = 4;
const rim = new THREE.DirectionalLight(0x8fe8c4, 1.3); rim.position.set(2, 4, -9); scene.add(rim);    // aurora glow from behind
const rim2 = new THREE.DirectionalLight(0x7f97d6, .6); rim2.position.set(-6, 2, -5); scene.add(rim2);
const fill = new THREE.DirectionalLight(0x9fb4b0, .35); fill.position.set(6, -1, 6); scene.add(fill);   // soft bounce so shadows aren't pure black  // violet-blue edge

// stone material with per-pixel grit so surfaces never look like plastic
const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .93, metalness: 0 });
mat.onBeforeCompile = shader => {
  shader.vertexShader = shader.vertexShader
    .replace('#include <common>', '#include <common>\nvarying vec3 vObjPos;')
    .replace('#include <begin_vertex>', '#include <begin_vertex>\nvObjPos = position;');
  shader.fragmentShader = shader.fragmentShader
    .replace('#include <common>', `#include <common>
varying vec3 vObjPos;
float h3(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float n3(vec3 x){ vec3 i = floor(x), f = fract(x); f = f*f*(3.-2.*f);
  return mix(mix(mix(h3(i), h3(i+vec3(1,0,0)), f.x), mix(h3(i+vec3(0,1,0)), h3(i+vec3(1,1,0)), f.x), f.y),
             mix(mix(h3(i+vec3(0,0,1)), h3(i+vec3(1,0,1)), f.x), mix(h3(i+vec3(0,1,1)), h3(i+vec3(1,1,1)), f.x), f.y), f.z); }`)
    .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
    {
      // bump the normal with fine 3D noise (grit and pits)
      vec3 q = vObjPos * 30.;
      float e = .02;
      float b0 = n3(q) * .6 + n3(q * 2.7) * .4;
      vec3 gradN = vec3(n3(q + vec3(e*22.,0,0)) - n3(q), n3(q + vec3(0,e*22.,0)) - n3(q), n3(q + vec3(0,0,e*22.)) - n3(q));
      normal = normalize(normal - gradN * .55);
    }`)
    .replace('#include <color_fragment>', `#include <color_fragment>
    {
      float speck = n3(vObjPos * 40.);
      float lichen = smoothstep(.55, .8, n3(vObjPos * 3.1 + 7.));
      diffuseColor.rgb *= .82 + speck * .3;
      diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.05, 1.0, .95), lichen * .4);
    }`);
};

// two framings: phone (unchanged) and desktop (smaller, tucked into the corners)
const LAYOUT = {
  phone: [
    { pos: [-5.4, -3.55, 0], scale: [3.1, 1.85, 2.4] },
    { pos: [5.7, -3.75, -.6], scale: [3.6, 1.9, 2.6] },
    { pos: [1.6, -3.9, -6], scale: [1.5, .8, 1.1] },
    { pos: [-5.5, 4.6, -26], scale: [.75, .6, .7] },
  ],
  desktop: [
    { pos: [-6.7, -3.95, -.5], scale: [2.5, 1.45, 1.9] },
    { pos: [6.9, -4.05, -1], scale: [2.8, 1.45, 2.0] },
    { pos: [3.4, -5.1, -8], scale: [1.2, .6, .85] },
    { pos: [4, 7.5, -30], scale: [.6, .5, .55] },          // far off, in the empty sky between the faded words
  ],
};
// sculpted one at a time, with a pause between, so the page stays responsive meanwhile
const rocks = [];
const breathe = () => new Promise(r => setTimeout(r, 0));
for (const o of [
  { seed: 3, detail: phone ? 30 : 52, flat: true, rot: [.15, .6, -.05] },
  { seed: 8, detail: phone ? 30 : 52, flat: true, rot: [.05, -.9, .08] },
  { seed: 13, detail: phone ? 20 : 34, flat: true, rot: [0, .3, 0] },
  { seed: 21, detail: phone ? 16 : 26, flat: false, rot: [.6, .2, .4], drift: true },
]) {
  await breathe();
  const mesh = new THREE.Mesh(rockGeometry(o.seed, o.detail, o.flat), mat);
  mesh.rotation.set(...o.rot);
  mesh.castShadow = true; mesh.receiveShadow = true;
  mesh.userData = { base: new THREE.Vector3(), drift: !!o.drift };
  scene.add(mesh);
  rocks.push(mesh);
}
function applyLayout(mode) {
  LAYOUT[mode].forEach((l, i) => {
    rocks[i].userData.base.set(...l.pos);
    rocks[i].position.set(...l.pos);
    rocks[i].scale.set(...l.scale);
  });
}

function resize() {
  const w = hero.clientWidth, h = hero.clientHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.fov = w / h < 1 ? 46 : 30;   // keep the rocks framed on narrow screens
  camera.updateProjectionMatrix();
  applyLayout(w < 701 ? 'phone' : 'desktop');
}
resize(); addEventListener('resize', resize);
try { await renderer.compileAsync(scene, camera); } catch { /* it compiles on first draw instead */ }

/* ---------- intro + loop ---------- */
let intro = 0, target = 0;
const begin = () => (target = 1);
addEventListener('nyskap:reveal', begin);
addEventListener('nyskap:loaded', begin);
if (window.__nyskapLoaded || !document.getElementById('loader')) target = 1;

let scrollP = 0;
let tall = hero.offsetHeight; addEventListener('resize', () => { tall = hero.offsetHeight; });
addEventListener('scroll', () => { scrollP = Math.min(1, scrollY / tall); }, { passive: true });
let inView = true;
new IntersectionObserver(([e]) => (inView = e.isIntersecting)).observe(hero);

const clock = new THREE.Clock();
let odd = false;
(function tick() {
  requestAnimationFrame(tick);
  if (!inView || (phone && (odd = !odd))) return;                // almost still: 30 frames a second is plenty on a phone
  const t = clock.elapsedTime;
  const dt = Math.min(clock.getDelta(), .05);
  intro += (target - intro) * Math.min(1, dt * 1.6);
  const m = window.__heroParallax || { x: .5, y: .5 };
  // slow camera parallax — the rocks stay put, the viewer moves
  camera.position.x = (m.x - .5) * .6;
  camera.position.y = (m.y - .5) * .35 - scrollP * 1.2;
  camera.lookAt(0, -scrollP * 1.2, 0);
  rocks.forEach(r => {
    const u = r.userData;
    r.position.y = u.base.y - (1 - intro) * 1.2;                 // rise into place on reveal
    if (u.drift) { r.rotation.y = t * .02; r.rotation.x = .6 + t * .012; r.position.x = u.base.x + Math.sin(t * .05) * .3; }
  });
  if (intro > .999 && target) renderer.shadowMap.autoUpdate = false;   // the rocks have landed, so their shadows no longer change
  canvas.style.opacity = Math.min(1, intro * 1.3);
  renderer.render(scene, camera);
})();
