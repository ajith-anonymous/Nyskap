/* =========================================================
   BOOKING — pick a day, pick a time, send the request
   Hours and time zone: js/data.js (booking). Times are shown in the visitor's
   own time zone. Sending is shared with the message form (NYSKAP.send):
   it posts to forms.endpoint (js/data.js). If that does not go through, the visitor
   gets the message ready to send from Gmail, their email app, or as a copy. Nothing ever
   claims to be sent or booked when it is not.
   ========================================================= */
(function () {
  const $ = id => document.getElementById(id);
  const box = $('booking'), B = window.NYSKAP.booking;
  if (!box) return;

  window.NYSKAP.send = async ({ kind, subject, text, email }) => {
    const link = `mailto:${B.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;
    const to = window.NYSKAP.forms.endpoint;
    if (to) {
      try {
        const r = await fetch(to, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ kind, subject, message: text, email }), signal: AbortSignal.timeout ? AbortSignal.timeout(12000) : undefined });
        if (r.ok) return { sent: true, link };
      } catch { /* offline or refused: see below */ }
    }
    const gmail = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(B.email)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;
    return { sent: false, link, gmail };
  };
  // "Copy" buttons of both forms
  const copy = async (b, text, el) => {
    const label = b.textContent;
    try { await navigator.clipboard.writeText(`To: ${B.email}\n\n${text}`); b.textContent = 'Copied'; }
    catch { if (el) getSelection().selectAllChildren(el); b.textContent = el ? 'Selected, now copy' : `Write to ${B.email}`; }
    setTimeout(() => { b.textContent = label; }, 2500);
  };
  $('msgCopy').addEventListener('click', e => copy(e.currentTarget, e.currentTarget.dataset.copy));
  const fmt = (d, o) => new Intl.DateTimeFormat('en-GB', o).format(d);
  const key = d => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
  const time = d => fmt(d, { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
  const longDay = d => fmt(d, { weekday: 'long', day: 'numeric', month: 'long' });

  /* ---------- free times, grouped by the visitor's own calendar day ---------- */
  const days = new Map(), DAY = 864e5, shift = B.utcOffset * 6e4;
  const today = Math.floor((Date.now() + shift) / DAY) * DAY;                      // midnight at the studio, as UTC numbers
  for (let i = 1; i <= B.daysAhead; i++) {                                         // from tomorrow on
    const d = new Date(today + i * DAY);
    if (!B.weekdays.includes(d.getUTCDay())) continue;
    B.times.forEach(t => {
      const [h, m] = t.split(':').map(Number), at = new Date(d.getTime() + (h * 60 + m) * 6e4 - shift), k = key(at);
      if (!days.has(k)) days.set(k, []);
      days.get(k).push(at);
    });
  }
  const list = [...days.values()].map(v => v[0]), first = list[0], last = list[list.length - 1];
  let month = new Date(first.getFullYear(), first.getMonth(), 1), day = key(first), slot = null;

  /* ---------- calendar ---------- */
  const next = $('bkNext'), nextText = next.querySelector('.btn-launch__text');
  function drawMonth() {
    const y = month.getFullYear(), m = month.getMonth(), lead = (month.getDay() + 6) % 7, n = new Date(y, m + 1, 0).getDate();
    $('bkMonth').textContent = fmt(month, { month: 'long', year: 'numeric' });
    $('bkPrevM').disabled = new Date(y, m, 1) <= first; $('bkNextM').disabled = new Date(y, m + 1, 1) > last;
    $('bkGrid').innerHTML = '<span></span>'.repeat(lead) + Array.from({ length: n }, (_, i) => {
      const d = new Date(y, m, i + 1), k = key(d);
      return days.has(k)
        ? `<button type="button" class="bk__day" data-k="${k}" aria-pressed="${k === day}" aria-label="${longDay(d)}">${i + 1}</button>`
        : `<span class="bk__day is-off">${i + 1}</span>`;
    }).join('');
  }
  function drawTimes() {
    const t = days.get(day);
    $('bkDate').textContent = longDay(t[0]);
    $('bkTimes').innerHTML = t.map(d => `<button type="button" class="bk__time" data-t="${+d}" aria-pressed="${!!slot && +d === +slot}">${time(d)}</button>`).join('');
    next.disabled = !slot; nextText.textContent = slot ? `Continue with ${time(slot)}` : 'Pick a time';
  }
  const refocus = sel => { const e = box.querySelector(sel); if (e) e.focus({ preventScroll: true }); };
  $('bkGrid').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    day = b.dataset.k; slot = null; drawMonth(); drawTimes(); refocus(`[data-k="${day}"]`);
  });
  $('bkGrid').addEventListener('keydown', e => {                                   // arrows jump between free days
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -1, ArrowDown: 1 }[e.key]; if (!step) return;
    const all = [...$('bkGrid').querySelectorAll('button')], to = all[all.indexOf(document.activeElement) + step];
    e.preventDefault(); e.stopPropagation(); if (to) to.focus({ preventScroll: true });
  });
  $('bkTimes').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    slot = new Date(+b.dataset.t); drawTimes(); refocus(`[data-t="${+slot}"]`);
  });
  const turn = by => { month = new Date(month.getFullYear(), month.getMonth() + by, 1); drawMonth(); };
  $('bkPrevM').addEventListener('click', () => turn(-1));
  $('bkNextM').addEventListener('click', () => turn(1));
  let zone = '';
  try {
    zone = new Intl.DateTimeFormat('en-GB', { timeZoneName: 'long' }).formatToParts(first).find(p => p.type === 'timeZoneName').value;
    if (/^(GMT|UTC)/.test(zone)) zone = Intl.DateTimeFormat().resolvedOptions().timeZone.replace(/_/g, ' ');   // no name for it: show the city
  } catch { /* shown without a name */ }
  $('bkZone').textContent = zone ? `Times in ${zone}` : 'Shown in your time zone';

  /* ---------- steps: when -> who -> sent ---------- */
  const steps = [...box.querySelectorAll('.bk__step')];
  function go(name) {
    steps.forEach(s => { s.hidden = s.dataset.step !== name; });
    const h = steps.find(s => !s.hidden).querySelector('[tabindex="-1"]'); if (h) h.focus({ preventScroll: true });
    // on a phone the new step can be shorter than the last one: keep its top in view
    const top = box.getBoundingClientRect().top; if (top < 70) { const y = scrollY + top - 100; window.__lenis ? window.__lenis.scrollTo(y, { duration: .6 }) : scrollTo(0, y); }
  }
  next.addEventListener('click', () => {
    if (!slot) return;
    $('bkSum').textContent = `${longDay(slot)}, ${time(slot)}`; go('who');
  });
  box.querySelectorAll('[data-back]').forEach(b => b.addEventListener('click', () => go('when')));

  let text = '';
  async function send(f) {
    const need = f.getAll('svc').join(', '), note = f.get('note').trim();
    const there = new Date(+slot + shift), hh = v => String(v).padStart(2, '0');    // the same moment on the studio's clock
    text = [`Hi Nyskap, I would like to book a ${B.minutes}-minute discovery call.`, '',
      `When: ${longDay(slot)} ${slot.getFullYear()}, ${time(slot)}${zone ? ` (${zone})` : ''}`,
      `Studio time: ${fmt(there, { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' })}, ${hh(there.getUTCHours())}:${hh(there.getUTCMinutes())}`,
      `Name: ${f.get('name').trim()}`, `Email: ${f.get('email').trim()}`, need && `Interested in: ${need}`, note && `About: ${note}`].filter((l, i) => l || i === 1).join('\n');
    const r = await window.NYSKAP.send({ kind: 'call', subject: `Discovery call: ${longDay(slot)}, ${time(slot)}`, text, email: f.get('email').trim() });
    $('bkMail').href = r.link; if (r.gmail) $('bkGmail').href = r.gmail; $('bkText').textContent = text;
    $('bkDone').textContent = r.sent ? 'Request received' : 'One last step: send it to us';
    $('bkLead').textContent = r.sent ? 'We reply within one business day to confirm the time.' : 'Your request is written out and ready. Send it from Gmail or your email app, and we reply to confirm the time.';
    $('bkGmail').hidden = $('bkMail').hidden = $('bkCopy').hidden = r.sent;
  }
  $('bkForm').addEventListener('submit', async e => {
    e.preventDefault();
    const form = e.currentTarget; let bad = null;
    form.querySelectorAll('[required]').forEach(i => {
      const ok = i.value.trim() && (i.type !== 'email' || /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(i.value.trim()));
      i.closest('.field').classList.toggle('is-invalid', !ok); i.setAttribute('aria-invalid', String(!ok)); if (!ok && !bad) bad = i;
    });
    $('bkStatus').textContent = bad ? 'Please add your name and a valid email.' : '';
    if (bad) { bad.focus(); return; }
    const b = form.querySelector('.btn-launch'); b.disabled = true;
    await send(new FormData(form)); b.disabled = false; go('sent');
  });
  $('bkForm').addEventListener('input', e => {                                     // clear the red line as soon as it is being fixed
    const f = e.target.closest('.is-invalid'); if (f) { f.classList.remove('is-invalid'); e.target.removeAttribute('aria-invalid'); $('bkStatus').textContent = ''; }
  });
  $('bkCopy').addEventListener('click', e => copy(e.currentTarget, text, $('bkText')));

  /* ---------- switch: book a call | send a message ---------- */
  const tabs = [...document.querySelectorAll('.switch [role="tab"]')];
  const pick = (t, focus) => {
    tabs.forEach(x => { const on = x === t; x.setAttribute('aria-selected', String(on)); x.tabIndex = on ? 0 : -1; $(x.getAttribute('aria-controls')).hidden = !on; });
    if (focus) t.focus({ preventScroll: true });
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => pick(t));
    t.addEventListener('keydown', e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); e.stopPropagation(); pick(tabs[1 - i], true); } });
  });

  drawMonth(); drawTimes();
})();
