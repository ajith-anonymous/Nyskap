/* =========================================================
   Content — placeholder data. Swap names, images, quotes
   and logos for real ones before launch.
   ========================================================= */
window.NYSKAP = {
  // Client logos: assets/img/clients/<file>.webp in brand colours. dark: true = has a
  // <file>-dark.webp, used at rest because the original is too dark to read on the night background.
  // h = height as a share of the cell, tuned by eye so all logos look equally heavy.
  logos: [
    { name: 'Tattva Realty & Infra', file: 'tattva', w: 494, hpx: 612, h: 56 },
    { name: 'Sundae Social', file: 'sundae-social', w: 935, hpx: 532, h: 36 },
    { name: 'Surya Gold and Diamonds', file: 'surya', w: 789, hpx: 618, h: 53 },
    { name: 'Client signature logo', file: 'signature', w: 799, hpx: 280, h: 27, dark: true },
    { name: 'Ma Chilli Patnam', file: 'ma-chilli-patnam', w: 679, hpx: 628, h: 52, dark: true },
    { name: 'Twinklestar Gold & Diamonds', file: 'twinklestar', w: 642, hpx: 617, h: 58 },
    { name: 'Reinc Capital', file: 'reinc-capital', w: 1430, hpx: 400, h: 33, dark: true },
  ],

  work: [
    { title: 'Orbitly — D2C storefront', tag: 'Website', meta: 'Shopify · 2026', img: 'assets/img/work-orbitly.svg' },
    { title: 'Kosmo — Booking SaaS', tag: 'SaaS', meta: 'Product · 2026', img: 'assets/img/work-kosmo.svg' },
    { title: 'Halcyon — Sales CRM', tag: 'CRM', meta: 'Platform · 2025', img: 'assets/img/work-halcyon.svg' },
    { title: 'Meteora — Paid growth', tag: 'Ads', meta: 'Meta · Google · 2025', img: 'assets/img/work-meteora.svg' },
  ],

  services: [
    {
      name: 'Ads', desc: 'Performance campaigns across Meta, Google and YouTube — creative, targeting and tracking tuned to profitable growth.',
      tags: ['Meta', 'Google', 'Creatives', 'Analytics'],
      icon: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2"><circle cx="32" cy="32" r="26"/><circle cx="32" cy="32" r="16"/><circle cx="32" cy="32" r="5" fill="currentColor"/></svg>'
    },
    {
      name: 'AI Automations', desc: 'Agents and workflows that take the busywork — lead routing, support, reporting and ops on autopilot.',
      tags: ['Agents', 'Workflows', 'LLMs', 'Integrations'],
      icon: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2"><circle cx="32" cy="32" r="6" fill="currentColor"/><ellipse cx="32" cy="32" rx="28" ry="10"/><ellipse cx="32" cy="32" rx="28" ry="10" transform="rotate(60 32 32)"/><ellipse cx="32" cy="32" rx="28" ry="10" transform="rotate(120 32 32)"/></svg>'
    },
    {
      name: 'Websites', desc: 'Fast, cinematic marketing sites and stores that turn visits into revenue — designed, built and shipped.',
      tags: ['Design', 'Webflow', 'Next.js', 'Shopify'],
      icon: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2"><rect x="6" y="12" width="52" height="40" rx="4"/><path d="M6 22h52"/><circle cx="12" cy="17" r="1.6" fill="currentColor"/><circle cx="18" cy="17" r="1.6" fill="currentColor"/></svg>'
    },
    {
      name: 'CRMs', desc: 'Pipelines your team actually uses — custom CRM setups and integrations that keep every lead in orbit.',
      tags: ['HubSpot', 'Custom', 'Pipelines', 'Data'],
      icon: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2"><circle cx="32" cy="14" r="7"/><circle cx="14" cy="48" r="7"/><circle cx="50" cy="48" r="7"/><path d="M28 20 17 42M36 20l11 22M21 48h22"/></svg>'
    },
    {
      name: 'SaaS', desc: 'From zero to launch — product design, architecture and engineering for subscription products that scale.',
      tags: ['Product', 'MVP', 'Dashboards', 'Billing'],
      icon: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2"><path d="M32 6 54 18v28L32 58 10 46V18z"/><path d="M10 18l22 12 22-12M32 30v28"/></svg>'
    },
  ],

  cases: [
    { client: 'Orbitly', title: 'A storefront rebuilt for speed and story', cat: 'Website · Shopify', result: '+142% conversion', img: 'assets/img/case-orbitly.svg' },
    { client: 'Kosmo', title: 'Booking SaaS from napkin to 4k users', cat: 'SaaS · Product', result: '0 → 4,000 users', img: 'assets/img/case-kosmo.svg' },
    { client: 'Halcyon', title: 'One CRM to replace eleven spreadsheets', cat: 'CRM · Automation', result: '−18 hrs / week', img: 'assets/img/case-halcyon.svg' },
    { client: 'Meteora', title: 'Paid social that pays for itself', cat: 'Ads · Creative', result: '4.6× ROAS', img: 'assets/img/case-meteora.svg' },
    { client: 'Veda', title: 'AI support agent answering 70% of tickets', cat: 'AI Automation', result: '70% auto-resolved', img: 'assets/img/case-veda.svg' },
  ],

  // Placeholder testimonials — replace with real, approved client quotes.
  voices: [
    { brand: 'Orbitly', name: 'Client name', role: 'Founder, Orbitly', text: 'Nyskap rebuilt our store in six weeks and the numbers moved the week it launched. Calm process, sharp craft.' },
    { brand: 'kosmo', name: 'Client name', role: 'CEO, Kosmo', text: 'They thought like a product team, not an agency. Our SaaS went from a deck to paying customers.' },
    { brand: 'HALCYON', name: 'Client name', role: 'Head of Sales, Halcyon', text: 'The CRM finally fits how we sell. Every lead has a home and nothing slips through the cracks anymore.' },
    { brand: 'Meteora', name: 'Client name', role: 'Marketing Lead, Meteora', text: 'Clear reporting, bold creative and ads that scale profitably. It feels like having a growth team in-house.' },
    { brand: 'veda.', name: 'Client name', role: 'Operations, Veda', text: 'The automations they built save us hours every single day. Our support queue is the quietest it has ever been.' },
    { brand: 'NORTHSTAR', name: 'Client name', role: 'Co-founder, Northstar', text: 'From the first call it was obvious they care about outcomes. Thoughtful, fast and genuinely great to work with.' },
  ],

  faqs: [
    { q: 'What does Nyskap do?', a: 'We design and build websites, SaaS products and CRMs, set up AI automations, and run performance ads — so the whole growth system works together instead of in pieces.' },
    { q: 'How long does a typical project take?', a: 'Marketing websites usually take 4–8 weeks. SaaS MVPs and custom CRMs run 8–16 weeks. Ads and automations can start within a week of kickoff.' },
    { q: 'How do you price projects?', a: 'Fixed-scope projects are quoted up front after a short discovery call. Ongoing work like ads or automation retainers is billed monthly.' },
    { q: 'Do you work with early-stage startups?', a: 'Yes. We often help founders go from idea to a launched MVP, then stay on to grow it with ads, automation and iteration.' },
    { q: 'Can you work with our existing team and tools?', a: 'Absolutely. We plug into your stack — Shopify, Webflow, HubSpot, Notion, Slack and more — and hand over clean documentation.' },
    { q: 'What happens after launch?', a: 'We offer support and growth retainers: performance monitoring, new features, A/B tests and monthly reporting.' },
  ],
};
