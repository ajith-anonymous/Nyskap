/* =========================================================
   CASE STUDIES PAGE — three films per row
   Films play silently while on screen and stop when they leave it.
   Clicking one opens it large. Projects: js/data.js.
   ========================================================= */
(function () {
  const $ = id => document.getElementById(id);
  const D = window.NYSKAP, C = D.cases, grid = $('cxGrid'), film = $('film'), big = $('filmVideo');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  $('cxNote').textContent = D.casesNote || '';

  grid.innerHTML = C.map((c, i) => `
    <li class="cx__card" id="${c.id}">
      <button type="button" data-i="${i}" data-cursor="Watch" aria-label="Watch ${c.client}: ${c.title}">
        <span class="cx__media"><video src="${D.media}video/${c.id}.mp4" poster="${D.media}video/${c.id}.jpg" width="1280" height="960" muted loop playsinline preload="none"></video></span>
        <span class="cx__top"><span class="cx__client">${c.client}</span></span>
        <span class="cx__title">${c.title}</span>
        <span class="cx__cat">${c.cat}</span>
      </button>
      ${c.url ? `<a class="cx__visit" href="${c.url}" target="_blank" rel="noopener" aria-label="Visit the ${c.client} website">Visit the site <span aria-hidden="true">↗</span></a>` : ''}
    </li>`).join('') + `
    <li class="cx__card cx__card--you"><a href="index.html#contact"><span class="cx__media"><span class="cx__you">Your film<br>goes here</span></span>
      <span class="cx__top"><span class="cx__client">You</span><span class="cx__result" aria-hidden="true">↗</span></span>
      <span class="cx__title">Start a project and be the next mission</span></a></li>`;

  const vids = [...grid.querySelectorAll('video')], seen = new Set();
  const play = v => { const p = v.play(); if (p) p.catch(() => {}); };   // the still stays if the browser refuses
  const run = () => vids.forEach(v => (seen.has(v) && !film.open && !still ? play(v) : v.pause()));
  const io = new IntersectionObserver(es => { es.forEach(e => (e.isIntersecting ? seen.add(e.target) : seen.delete(e.target))); run(); }, { threshold: .2 });
  vids.forEach(v => { v.muted = true; io.observe(v); });

  /* ---------- the large film ---------- */
  let at = 0;
  function show(i) {
    at = (i + C.length) % C.length;
    const c = C[at];
    const f = c.id + (c.full ? '-full' : '');                                         // real films: 16:9, with sound, played once
    film.classList.toggle('film--wide', !!c.full); big.loop = !c.full; big.muted = !c.full;
    big.poster = `${D.media}video/${f}.jpg`; big.src = `${D.media}video/${f}.mp4`;
    $('filmClient').textContent = c.client; $('filmTitle').textContent = c.title; $('filmMeta').textContent = c.cat;
    $('filmVisit').hidden = !c.url; $('filmVisit').href = c.url || '#';
    if (!film.open) { film.showModal(); if (window.__lenis) window.__lenis.stop(); }
    run(); if (!still) play(big);
  }
  grid.addEventListener('click', e => { const b = e.target.closest('button'); if (b) show(+b.dataset.i); });
  $('filmPrev').addEventListener('click', () => show(at - 1));
  $('filmNext').addEventListener('click', () => show(at + 1));
  $('filmClose').addEventListener('click', () => film.close());
  film.addEventListener('click', e => { if (e.target === film) film.close(); });     // the dark area around it
  film.addEventListener('keydown', e => {
    if (e.target === big) return;                                                     // arrows seek inside the player
    if (e.key === 'ArrowLeft') show(at - 1);
    if (e.key === 'ArrowRight') show(at + 1);
  });
  film.addEventListener('close', () => { big.pause(); if (window.__lenis) window.__lenis.start(); run(); });

  // cases.html#kosmo opens that film, once the page's smooth scroll exists
  const i = C.findIndex(c => '#' + c.id === location.hash);
  if (i >= 0) addEventListener('load', () => { $(C[i].id).scrollIntoView({ block: 'center' }); show(i); });
})();
