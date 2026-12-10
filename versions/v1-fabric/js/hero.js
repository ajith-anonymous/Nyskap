/* =========================================================
   PHASE 2 — Hero (Propagande-style)
   One WebGL pass renders everything so it shares one look:
   - a lit, draped "fabric" surface with a woven texture
   - the cursor presses into the fabric (dent + ripple trail)
   - dither grain made of light particles
   - NYSKAP wordmark refracted by the fabric, grainy edges,
     revealed through the grain
   - asteroids lit and dithered like the fabric
   ========================================================= */
(function () {
  const canvas = document.getElementById('heroGL');
  const hero = document.getElementById('hero');
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false });
  if (!gl) { hero.classList.add('no-gl'); return; }

  const TRAIL = 28;
  const ROCKS = 3;

  const vert = `attribute vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }`;
  const frag = `
precision highp float;
uniform vec2  uRes;
uniform float uTime, uReveal, uIntro, uScroll;
uniform vec3  uTrail[${TRAIL}];   // x, y (aspect space), age 0..1
uniform vec4  uRocks[${ROCKS}];   // x, y, radius, spin
uniform sampler2D uText;          // r = sharp glyphs, g = blurred glyphs

float hash(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f*f*(3.-2.*f);
  return mix(mix(hash(i), hash(i+vec2(1,0)), u.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), u.x), u.y); }
float fbm(vec2 p){ float v = 0., a = .5; for (int i = 0; i < 3; i++){ v += a*noise(p); p *= 2.03; a *= .5; } return v; }

// height of the fabric at p
float height(vec2 p){
  float t = uTime;
  vec2 q = p + .22*vec2(sin(p.y*1.4 + t*.21), cos(p.x*1.1 - t*.17));
  // one big S-shaped ridge running across the screen, plus a softer secondary fold
  float curve = .32*sin(q.x*1.9 + t*.16 + .4) - .22*q.x + .05*sin(q.x*4.1 - t*.3);
  float h = 1.25*exp(-pow((q.y - curve)*2.3, 2.)) - .45;
  float curve2 = -.48 + .18*sin(q.x*1.3 - t*.12) + .25*q.x;
  h += .55*exp(-pow((q.y - curve2)*3.4, 2.));
  h += .12*sin(q.x*3.3 + q.y*2.1 + t*.25);
  h += (fbm(q*1.6 + t*.03) - .5) * .25;
  for (int i = 0; i < ${TRAIL}; i++){
    vec3 tr = uTrail[i];
    if (tr.z >= 1.) continue;
    vec2 d = p - tr.xy; float r2 = dot(d, d);
    float life = 1. - tr.z;
    h -= .34 * life * life * exp(-r2 * 26.);                              // pressed dent
    h += .05 * life * sin(sqrt(r2) * 34. - tr.z * 16.) * exp(-r2 * 9.);  // ripple ring
  }
  return h;
}

vec3 palette(float l){
  vec3 c = mix(vec3(.022,.062,.070), vec3(.105,.205,.215), smoothstep(.0, .42, l));
  c = mix(c, vec3(.78,.82,.80), smoothstep(.32, .88, l));
  return mix(c, vec3(.88,.91,.89), smoothstep(.92, 1.1, l));
}

void main(){
  vec2 uv = gl_FragCoord.xy / uRes;
  float asp = uRes.x / uRes.y;
  vec2 p = (uv - .5) * vec2(asp, 1.);
  float px = 1. / uRes.y;

  // ---- fabric surface ----
  float e = 2.5 * px;
  float h  = height(p);
  float hx = height(p + vec2(e, 0.));
  float hy = height(p + vec2(0., e));
  vec3 n = normalize(vec3(-(hx - h) / e * 1.1, -(hy - h) / e * 1.1, 1.));
  vec3 L = normalize(vec3(-.62, .66, .42));
  float diff = clamp(dot(n, L), 0., 1.);
  // broad light catching the raised fold + sharper highlight on slopes facing the light
  float crest = smoothstep(-.1, .75, h);
  float lum = crest * .64 + pow(smoothstep(.25, 1., diff), 2.) * .45;
  lum *= .35 + .65 * smoothstep(-1.2, .4, h);                 // deep shade in the folds
  lum = clamp(lum, 0., 1.);

  // woven texture, bent by the surface
  vec2 wp = gl_FragCoord.xy + n.xy * 9.;
  float weave = sin((wp.x + wp.y) * .95) * sin((wp.x - wp.y) * .95);
  lum *= 1. + .22 * weave * smoothstep(.15, .7, lum);

  // ---- asteroids: shadows on the fabric, then the rocks ----
  float rockA = 0.; float rockL = 0.;
  for (int i = 0; i < ${ROCKS}; i++){
    vec4 r = uRocks[i];
    if (r.z <= 0.) continue;
    vec2 d = p - r.xy;
    float ang = atan(d.y, d.x);
    float seed = float(i) * 3.7;
    float rr = r.z * (1. + .13*sin(ang*3. + seed + r.w) + .07*sin(ang*7. - seed) + .04*sin(ang*13. + r.w*2.));
    // soft cast shadow (light comes from top-left)
    float sh = smoothstep(rr * 1.25, rr * .5, length(d - vec2(.05, -.07) * (r.z * 6.)));
    lum *= 1. - .45 * sh * (1. - rockA);
    float dl = length(d);
    if (dl < rr){
      vec2 q = d / rr;
      float z = sqrt(max(0., 1. - dot(q, q)));
      vec3 rn = normalize(vec3(q, z));
      vec2 nq = q * 3.2 + vec2(r.w, seed);
      rn.xy += (vec2(fbm(nq), fbm(nq + 5.2)) - .5) * .5;           // bumpy rock
      float crater = smoothstep(.62, .5, length(q - vec2(.25, .2))) * .25 + smoothstep(.3, .22, length(q + vec2(.3, .1))) * .2;
      rn = normalize(rn);
      float rd = clamp(dot(rn, L), 0., 1.);
      float l = .12 + pow(rd, 1.2) * .95 - crater * .3;
      l += pow(1. - z, 3.) * .25;                                    // rim
      float edge = smoothstep(rr, rr - 3. * px, dl);
      rockL = mix(rockL, l, edge);
      rockA = max(rockA, edge);
    }
  }
  lum = mix(lum, rockL, rockA);

  // ---- dither grain: light made of particles ----
  float g = hash(gl_FragCoord.xy + fract(uTime * 13.) * 517.);
  float lumD = mix(lum, step(g, lum), .38);
  vec3 col = palette(lumD);

  // ---- wordmark ----
  vec2 tuv = uv + n.xy * .0055 + vec2(0., uScroll * .22);
  vec4 tx = texture2D(uText, tuv);
  float g2 = hash(gl_FragCoord.xy * 1.37 + fract(uTime * 7.) * 91.);
  float halo = step(g2, smoothstep(.25, .95, tx.g)) * .9;           // speckled edges
  float a = max(tx.r, halo * step(.03, tx.g));
  // reveal through the grain
  float th = noise(gl_FragCoord.xy * .045) * .55 + hash(gl_FragCoord.xy) * .45;
  a *= step(th, uReveal * 1.02) * clamp(1. - uScroll * 1.4, 0., 1.);
  col = mix(col, vec3(1.), a);

  // ---- intro: fabric dissolves in from black ----
  col = mix(vec3(.012, .03, .035), col, step(g * .98, uIntro));
  gl_FragColor = vec4(col, 1.);
}`;

  function sh(type, src) {
    const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s));
    return s;
  }
  const prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, vert));
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, frag));
  gl.linkProgram(prog); gl.useProgram(prog);
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = n => gl.getUniformLocation(prog, n);
  const u = {
    res: U('uRes'), time: U('uTime'), reveal: U('uReveal'), intro: U('uIntro'), scroll: U('uScroll'),
    trail: U('uTrail'), rocks: U('uRocks'), text: U('uText'),
  };

  /* ---------- wordmark texture (drawn with the page font) ---------- */
  const tcv = document.createElement('canvas');
  const tctx = tcv.getContext('2d', { willReadFrequently: false });
  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.uniform1i(u.text, 0);

  const WORD = 'NYSKAP';
  function drawWord() {
    const W = canvas.width, H = canvas.height;
    tcv.width = W; tcv.height = H;
    const c = tctx;
    c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
    const fam = getComputedStyle(document.body).getPropertyValue('--display') || 'sans-serif';
    let fs = 100;
    c.font = `700 ${fs}px ${fam}`;
    if ('letterSpacing' in c) c.letterSpacing = `${-0.035 * fs}px`;
    const w100 = c.measureText(WORD).width;
    const pad = Math.max(16, W * 0.02);
    fs = 100 * (W - pad * 2) / w100;
    c.font = `700 ${fs}px ${fam}`;
    if ('letterSpacing' in c) c.letterSpacing = `${-0.035 * fs}px`;
    const m = c.measureText(WORD);
    const capH = m.actualBoundingBoxAscent;
    const x = (W - m.width) / 2, y = H / 2 + capH / 2;
    c.textBaseline = 'alphabetic';
    // blurred copy in green (for grainy edges)
    c.save();
    c.filter = `blur(${Math.max(2, fs * .018)}px)`;
    c.fillStyle = 'rgb(0,255,0)'; c.fillText(WORD, x, y);
    c.restore();
    // sharp copy in red, added on top
    c.globalCompositeOperation = 'lighter';
    c.fillStyle = 'rgb(255,0,0)'; c.fillText(WORD, x, y);
    c.globalCompositeOperation = 'source-over';
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, tcv);
  }

  /* ---------- sizing ---------- */
  function resize() {
    const dpr = Math.min(devicePixelRatio || 1, 1.25);
    canvas.width = Math.round(hero.clientWidth * dpr);
    canvas.height = Math.round(hero.clientHeight * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
    drawWord();
  }
  resize();
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(resize, 120); });
  if (document.fonts) document.fonts.load('700 100px "Inter Tight"').then(resize);

  /* ---------- cursor trail (pressing into the fabric) ---------- */
  const trail = [];
  const LIFE = 1800; // ms
  let last = null;
  function toAspect(e) {
    const r = hero.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width, y = 1 - (e.clientY - r.top) / r.height;
    return [(x - .5) * (r.width / r.height), y - .5];
  }
  hero.addEventListener('pointermove', e => {
    const p = toAspect(e), now = performance.now();
    if (!last || Math.hypot(p[0] - last[0], p[1] - last[1]) > .018) {
      trail.unshift({ x: p[0], y: p[1], t: now });
      if (trail.length > TRAIL) trail.pop();
      last = p;
    }
    window.__heroMouse = { x: (e.clientX) / innerWidth, y: e.clientY / innerHeight };
  });
  const trailArr = new Float32Array(TRAIL * 3);

  /* ---------- asteroids ---------- */
  const rocks = [
    { x: -.62, y: .30, r: .085, sp: .05, ph: 0 },
    { x: .66, y: -.27, r: .12, sp: -.035, ph: 2 },
    { x: .30, y: .36, r: .035, sp: .08, ph: 4 },
  ];
  const rockArr = new Float32Array(ROCKS * 4);
  let mx = .5, my = .5;

  /* ---------- timeline ---------- */
  const state = { intro: 0, reveal: 0, scroll: 0 };
  const tweenTo = (key, to, ms, ease = t => 1 - Math.pow(1 - t, 3)) => {
    const from = state[key], t0 = performance.now();
    (function f(now) { const t = Math.min(1, (now - t0) / ms); state[key] = from + (to - from) * ease(t); if (t < 1) requestAnimationFrame(f); })(t0);
  };
  let introDone = false;
  const startIntro = () => { if (introDone) return; introDone = true; tweenTo('intro', 1, 900); };
  addEventListener('nyskap:reveal', startIntro);
  addEventListener('nyskap:loaded', () => { startIntro(); setTimeout(() => tweenTo('reveal', 1, 1500, t => t), 250); });
  if (!document.getElementById('loader')) { state.intro = 1; state.reveal = 1; }

  addEventListener('scroll', () => { state.scroll = Math.min(1, scrollY / hero.offsetHeight); }, { passive: true });

  let inView = true;
  new IntersectionObserver(([en]) => (inView = en.isIntersecting)).observe(hero);

  const t0 = performance.now();
  (function frame(now) {
    requestAnimationFrame(frame);
    if (!inView) return;
    const time = (now - t0) / 1000;
    // trail ages
    for (let i = 0; i < TRAIL; i++) {
      const tr = trail[i];
      trailArr[i * 3] = tr ? tr.x : 0; trailArr[i * 3 + 1] = tr ? tr.y : 0;
      trailArr[i * 3 + 2] = tr ? Math.min(1, (now - tr.t) / LIFE) : 1;
    }
    // rocks drift, spin and parallax with the cursor
    const hm = window.__heroMouse || { x: .5, y: .5 };
    mx += (hm.x - mx) * .04; my += (hm.y - my) * .04;
    rocks.forEach((r, i) => {
      const depth = r.r * 6;
      rockArr[i * 4] = r.x + Math.sin(time * .12 + r.ph) * .03 - (mx - .5) * .06 * depth;
      rockArr[i * 4 + 1] = r.y + Math.cos(time * .15 + r.ph) * .025 + (my - .5) * .05 * depth + state.scroll * (.25 + depth * .2);
      rockArr[i * 4 + 2] = r.r * state.intro;
      rockArr[i * 4 + 3] = time * r.sp + r.ph;
    });
    gl.uniform2f(u.res, canvas.width, canvas.height);
    gl.uniform1f(u.time, time);
    gl.uniform1f(u.reveal, state.reveal);
    gl.uniform1f(u.intro, state.intro);
    gl.uniform1f(u.scroll, state.scroll);
    gl.uniform3fv(u.trail, trailArr);
    gl.uniform4fv(u.rocks, rockArr);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  })(t0);
})();
