/* =========================================================
   Hero boulders — realistic, heavy, almost still.
   Procedural rock geometry (layered + ridged noise), rough
   stone material with per-pixel grit, lit by a cool key light
   and a soft aurora-green rim from behind.
   Motion is limited to a slow camera parallax.
   ========================================================= */
import * as THREE from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';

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

function rockGeometry(seed, detail, flatBottom) {
  const n = makeNoise(seed);
  const fbm = (x, y, z, oct, f = 1) => { let v = 0, a = .5; for (let i = 0; i < oct; i++) { v += a * n(x * f, y * f, z * f); f *= 2.05; a *= .5; } return v; };
  const ridged = (x, y, z, oct, f = 1) => { let v = 0, a = .5; for (let i = 0; i < oct; i++) { v += a * (1 - Math.abs(n(x * f + 11, y * f, z * f))); f *= 2.1; a *= .5; } return v; };

  let g = new THREE.IcosahedronGeometry(1, detail);
  g.deleteAttribute('normal'); g.deleteAttribute('uv');
  g = mergeVertices(g);
  const pos = g.attributes.position, v = new THREE.Vector3();
  const colors = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i).normalize();
    const big = fbm(v.x, v.y, v.z, 3, .8);                 // overall lumpy mass
    const facets = ridged(v.x, v.y, v.z, 4, 1.7);          // sharp breaks and ridges
    const grit = fbm(v.x, v.y, v.z, 3, 9);                 // surface roughness
    let d = 1 + big * .42 + (facets - .55) * .22 + grit * .035;
    v.multiplyScalar(d);
    if (flatBottom && v.y < -.35) v.y = -.35 + (v.y + .35) * .25;   // settled on the ground
    pos.setXYZ(i, v.x, v.y, v.z);
    // stone colour: dark grey-brown, darker in crevices, lighter on exposed ridges
    const tone = .15 + facets * .1 + big * .05 + grit * .04;
    colors[i * 3] = tone * 1.02; colors[i * 3 + 1] = tone; colors[i * 3 + 2] = tone * .97;
  }
  g.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  g.computeVertexNormals();
  return g;
}

/* ---------- renderer ---------- */
const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(30, 1, .1, 100);
camera.position.set(0, 0, 14);

scene.add(new THREE.HemisphereLight(0x1f3d39, 0x030405, .35));
const key = new THREE.DirectionalLight(0xe9eeec, 3.0); key.position.set(-5, 6, 6); scene.add(key);
const rim = new THREE.DirectionalLight(0x58e0a4, 2.2); rim.position.set(2, 3, -9); scene.add(rim);    // aurora glow from behind
const rim2 = new THREE.DirectionalLight(0x6f8fd8, 1.0); rim2.position.set(-6, 2, -5); scene.add(rim2);  // violet-blue edge

// stone material with per-pixel grit so surfaces never look like plastic
const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .96, metalness: 0 });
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
      vec3 q = vObjPos * 22.;
      float e = .02;
      float b0 = n3(q) * .6 + n3(q * 2.7) * .4;
      vec3 gradN = vec3(n3(q + vec3(e*22.,0,0)) - n3(q), n3(q + vec3(0,e*22.,0)) - n3(q), n3(q + vec3(0,0,e*22.)) - n3(q));
      normal = normalize(normal - gradN * .9);
    }`)
    .replace('#include <color_fragment>', `#include <color_fragment>
    {
      float speck = n3(vObjPos * 40.);
      float lichen = smoothstep(.55, .8, n3(vObjPos * 3.1 + 7.));
      diffuseColor.rgb *= .78 + speck * .38;
      diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.05, 1.0, .95), lichen * .4);
    }`);
};

const rocks = [
  // big boulder bottom-left, cropped by the frame
  { seed: 3, detail: 56, flat: true, pos: [-5.4, -3.55, 0], scale: [3.1, 1.85, 2.4], rot: [.15, .6, -.05] },
  // wide slab bottom-right
  { seed: 8, detail: 56, flat: true, pos: [5.7, -3.75, -.6], scale: [3.6, 1.9, 2.6], rot: [.05, -.9, .08] },
  // small stone in the distance
  { seed: 13, detail: 40, flat: true, pos: [1.6, -3.9, -6], scale: [1.5, .8, 1.1], rot: [0, .3, 0] },
  // a lone asteroid drifting high in the sky, far away
  { seed: 21, detail: 40, flat: false, pos: [-5.5, 4.6, -26], scale: [.75, .6, .7], rot: [.6, .2, .4], drift: true },
].map(o => {
  const mesh = new THREE.Mesh(rockGeometry(o.seed, o.detail, o.flat), mat);
  mesh.position.set(...o.pos); mesh.scale.set(...o.scale); mesh.rotation.set(...o.rot);
  mesh.userData = { base: mesh.position.clone(), drift: !!o.drift };
  scene.add(mesh);
  return mesh;
});

function resize() {
  const w = hero.clientWidth, h = hero.clientHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.fov = w / h < 1 ? 46 : 30;   // keep the rocks framed on narrow screens
  camera.updateProjectionMatrix();
}
resize(); addEventListener('resize', resize);

/* ---------- intro + loop ---------- */
let intro = 0, target = 0;
const begin = () => (target = 1);
addEventListener('nyskap:reveal', begin);
addEventListener('nyskap:loaded', begin);
if (window.__nyskapLoaded || !document.getElementById('loader')) target = 1;

let scrollP = 0;
addEventListener('scroll', () => { scrollP = Math.min(1, scrollY / hero.offsetHeight); }, { passive: true });
let inView = true;
new IntersectionObserver(([e]) => (inView = e.isIntersecting)).observe(hero);

const clock = new THREE.Clock();
(function tick() {
  requestAnimationFrame(tick);
  if (!inView) return;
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
  canvas.style.opacity = Math.min(1, intro * 1.3);
  renderer.render(scene, camera);
})();
