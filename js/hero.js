/* =========================================================
   PHASE 2 — Hero sky
   A calm night sky: layered aurora curtains (brand teal/green
   with a hint of violet at the tips) and twinkling stars.
   Smooth, slow motion — no grain, no flicker.
   The cursor only adds a gentle parallax.
   ========================================================= */
(function () {
  const canvas = document.getElementById('heroGL');
  const hero = document.getElementById('hero');
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false, premultipliedAlpha: false });
  if (!gl) { hero.classList.add('no-gl'); return; }

  const vert = `attribute vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }`;
  const frag = `
precision highp float;
uniform vec2  uRes, uMouse;
uniform float uTime, uIntro, uScroll;

float hash(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f*f*(3.-2.*f);
  return mix(mix(hash(i), hash(i+vec2(1,0)), u.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), u.x), u.y); }
float fbm(vec2 p){ float v = 0., a = .5; for (int i = 0; i < 4; i++){ v += a*noise(p); p = p*2.02 + 3.1; a *= .5; } return v; }

// twinkling stars on a grid; one star per lucky cell
float stars(vec2 p, float scale, float density){
  vec2 g = p * scale, id = floor(g), f = fract(g) - .5;
  float h = hash(id);
  if (h < 1. - density) return 0.;
  vec2 o = vec2(hash(id + 3.1), hash(id + 7.7)) - .5;
  float d = length(f - o * .6);
  float size = .05 + .09 * fract(h * 91.7);
  float tw = .55 + .45 * sin(uTime * (.6 + fract(h * 13.) * 1.6) + h * 60.);
  return smoothstep(size, 0., d) * tw * (.5 + .5 * fract(h * 37.));
}

void main(){
  vec2 uv = gl_FragCoord.xy / uRes;
  float asp = uRes.x / uRes.y;
  vec2 p = (uv - .5) * vec2(asp, 1.);
  vec2 par = (uMouse - .5) * vec2(.05, .03);
  float t = uTime;

  // night sky: a touch lighter near the horizon
  vec3 col = mix(vec3(.030, .088, .094), vec3(.006, .018, .024), smoothstep(-.1, .95, uv.y));

  // stars (two depths, the near layer moves more with the cursor)
  float s = stars(p + par * .4 + vec2(t * .002, 0.), 110., .035) + stars(p + par + vec2(t * .004, 0.), 55., .02) * 1.3;

  // aurora curtains
  vec3 aur = vec3(0.);
  for (int k = 0; k < 4; k++){
    float fk = float(k);
    float x = p.x * (.75 + fk * .12) + par.x * (1.5 + fk);
    float w = fbm(vec2(x * .8 + fk * 1.7, t * .025 + fk * 2.3));
    float y0 = -.02 + fk * .075 + .15 * sin(x * 1.05 + t * .045 + fk * 1.3) + (w - .5) * .42 + par.y;
    float d = p.y - y0;
    float edge = smoothstep(-.03, .025, d);                            // bright lower hem
    float fall = exp(-max(d, 0.) * (2.6 - fk * .25));                    // rays fade upward
    float rays = .45 + .55 * fbm(vec2(x * 13. + w * 4. + fk * 7., d * .9 - t * .05));
    float pulse = .8 + .2 * sin(t * .3 + x * 2. + fk);
    float inten = edge * fall * rays * pulse * (.62 - fk * .1);
    vec3 c = mix(vec3(.30, .92, .66), vec3(.20, .62, .70), smoothstep(.0, .35, d));   // green hem → teal
    c = mix(c, vec3(.42, .38, .78), smoothstep(.3, .85, d) * .55);                    // violet tips
    aur += c * inten;
  }
  // broad glow under the curtains
  aur += vec3(.07, .26, .20) * exp(-pow((p.y + .02) * 2.4, 2.)) * .55;

  col += aur;
  col += vec3(.85, .95, 1.) * s * (1. - clamp(length(aur) * 1.2, 0., .75));

  // blend into the brand kit: pull saturation toward the teal-grey palette
  float lum = dot(col, vec3(.299, .587, .114));
  col = mix(col, lum * vec3(.86, 1.02, 1.), .22);

  // darkness at the ground (rocks sit in it), soft vignette
  col = mix(col, vec3(.006, .016, .02), smoothstep(.42, .0, uv.y) * .85);
  col *= 1. - .28 * pow(length(uv - .5) * 1.25, 2.);

  // reveal from black, dim slightly as you scroll away
  col *= uIntro * (1. - uScroll * .35);
  col += (hash(gl_FragCoord.xy) - .5) / 255.;   // tiny dither: removes banding, not visible as grain
  gl_FragColor = vec4(col, 1.);
}`;

  function sh(type, src) {
    const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    return s;
  }
  const prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, vert));
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, frag));
  gl.linkProgram(prog);
  // the graphics driver builds the sky in the background; asking for it early would freeze the page
  const par = gl.getExtension('KHR_parallel_shader_compile');
  const ready = () => !par || gl.getProgramParameter(prog, par.COMPLETION_STATUS_KHR);
  (function wait() { ready() ? run() : setTimeout(wait, 40); })();

  function run() {
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { hero.classList.add('no-gl'); return; }
  gl.useProgram(prog);
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = n => gl.getUniformLocation(prog, n);
  const u = { res: U('uRes'), mouse: U('uMouse'), time: U('uTime'), intro: U('uIntro'), scroll: U('uScroll') };

  function resize() {
    const dpr = Math.min(devicePixelRatio || 1, innerWidth < 700 ? 1 : 1.5);
    canvas.width = Math.round(hero.clientWidth * dpr);
    canvas.height = Math.round(hero.clientHeight * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
  }
  resize();
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(resize, 120); });

  // gentle cursor parallax (shared with the rocks)
  const m = { x: .5, y: .5, tx: .5, ty: .5 };
  hero.addEventListener('pointermove', e => {
    const r = hero.getBoundingClientRect();
    m.tx = (e.clientX - r.left) / r.width; m.ty = 1 - (e.clientY - r.top) / r.height;
  });
  hero.addEventListener('pointerleave', () => { m.tx = .5; m.ty = .5; });

  const state = { intro: 0, scroll: 0 };
  const tweenTo = (key, to, ms) => {
    const from = state[key], t0 = performance.now();
    (function f(now) { const k = Math.min(1, (now - t0) / ms); state[key] = from + (to - from) * (1 - Math.pow(1 - k, 3)); if (k < 1) requestAnimationFrame(f); })(t0);
  };
  let started = false;
  const start = () => { if (!started) { started = true; tweenTo('intro', 1, 1600); } };
  addEventListener('nyskap:reveal', start);
  addEventListener('nyskap:loaded', start);
  if (window.__nyskapLoaded || !document.getElementById('loader')) start();
  let tall = hero.offsetHeight; addEventListener('resize', () => { tall = hero.offsetHeight; });   // asking for it on every scroll step would stall the page
  addEventListener('scroll', () => { state.scroll = Math.min(1, scrollY / tall); }, { passive: true });

  let inView = true;
  new IntersectionObserver(([en]) => (inView = en.isIntersecting)).observe(hero);

  window.__heroParallax = m; // read by the rocks
  const t0 = performance.now(), slow = innerWidth < 701;
  let odd = false;
  (function frame(now) {
    requestAnimationFrame(frame);
    if (slow && (odd = !odd)) return;             // the sky drifts slowly: 30 frames a second is plenty on a phone
    m.x += (m.tx - m.x) * .03; m.y += (m.ty - m.y) * .03;
    if (!inView) return;
    gl.uniform2f(u.res, canvas.width, canvas.height);
    gl.uniform2f(u.mouse, m.x, m.y);
    gl.uniform1f(u.time, (now - t0) / 1000);
    gl.uniform1f(u.intro, state.intro);
    gl.uniform1f(u.scroll, state.scroll);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  })(t0);
  }
})();
