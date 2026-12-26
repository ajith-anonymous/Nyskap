/* =========================================================
   Contact: both forms on the site post here, and this sends the message on by email.
   Runs on Vercel. Settings live in Vercel > Settings > Environment Variables:
     RESEND_API_KEY   needed. From resend.com, signed up with the address that receives the mail
     CONTACT_TO       optional. Who receives the messages
     CONTACT_FROM     optional. A sender on your own domain, once it is verified at Resend
   Any answer other than 200 makes the site offer Gmail, the email app or a copy instead, so no message is lost.
   ========================================================= */
const say = (status, message) => Response.json({ message }, { status });
const line = (v, max) => String(v ?? '').replace(/[\r\n]+/g, ' ').trim().slice(0, max);

export async function POST(request) {
  const key = process.env.RESEND_API_KEY;
  if (!key) { console.error('RESEND_API_KEY is not set'); return say(503, 'Email is not set up yet'); }

  // only the site's own pages may use this
  let from = '';
  try { from = new URL(request.headers.get('origin')).host; } catch { /* no origin: refused below */ }
  if (!from || from !== request.headers.get('host')) return say(403, 'Not allowed');

  let d;
  try { const raw = await request.text(); if (raw.length > 20000) return say(413, 'Too long'); d = JSON.parse(raw); } catch { return say(400, 'Not readable'); }
  const email = line(d?.email, 200), subject = line(d?.subject, 200), text = String(d?.message ?? '').trim().slice(0, 10000);
  if (!/^[^@\s<>,;]+@[^@\s<>,;]+\.[^@\s<>,;]+$/.test(email) || !subject || !text) return say(400, 'Please add an email and a message');

  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json', 'User-Agent': 'website-contact-form' },
      body: JSON.stringify({
        from: process.env.CONTACT_FROM || 'Nyskap website <onboarding@resend.dev>',
        to: [process.env.CONTACT_TO || 'nyskap2026@gmail.com'],
        reply_to: email, subject, text,
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (r.ok) return say(200, 'Sent');
    console.error('Resend refused the message:', r.status, (await r.text()).slice(0, 300));
  } catch (e) { console.error('Resend could not be reached:', e.message); }
  return say(502, 'Could not be sent');
}
