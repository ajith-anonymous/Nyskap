/* =========================================================
   Content — placeholder data. Swap names, images, quotes
   and logos for real ones before launch.
   ========================================================= */
window.NYSKAP = {
  // Where logos and videos load from. This is the assets/ folder on Firebase Hosting; after changing a file there run
  //   npx firebase-tools deploy --only hosting --project nyskap-a276a
  // Use 'assets/' to load them from this folder instead (the claude.ai v3 page needs that: it blocks other sites).
  media: 'https://nyskap-a276a.web.app/',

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
    { name: 'A Solutions — Automate the solutions', file: 'asolutions', w: 1024, hpx: 356, h: 34, dark: true },
    { name: 'Avira Stays', file: 'avira-stays', w: 987, hpx: 620, h: 62, dark: true },
  ],

  services: [
    {
      name: 'Ads', desc: 'Performance campaigns across Meta, Google and YouTube — creative, targeting and tracking tuned to profitable growth.',
      tags: ['Meta', 'Google', 'Creatives', 'Analytics'],
      icon: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 25v14h9l25 12V13L17 25z"/><path d="M18 39l4 14h7l-4-10.5"/><path d="M49 25a10 10 0 0 1 0 14M54 18a20 20 0 0 1 0 28"/></svg>',
      // services.html
      id: 'ads', lead: 'We put your offer in front of people who are ready to buy, then keep improving the ads until the numbers make sense.',
      get: ['Campaigns on Meta, Google and YouTube', 'Ad videos, images and copy made for you', 'Tracking that shows which ad brought which sale', 'A plain monthly report: spent, earned, next'],
      steps: [['Look', 'We study your offer, your audience and what you have already tried.'], ['Launch', 'Several creatives go live on small budgets, side by side.'], ['Scale', 'Budget moves to the winners. The rest are switched off.']],
      fit: 'Brands with a working offer that want more buyers, not just more clicks.', time: 'Live within a week of kickoff', tools: 'Meta Ads, Google Ads, YouTube, GA4',
    },
    {
      name: 'AI Automations', desc: 'Agents and workflows that take the busywork — lead routing, support, reporting and ops on autopilot.',
      tags: ['Agents', 'Workflows', 'LLMs', 'Integrations'],
      icon: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="12" y="20" width="40" height="30" rx="8"/><circle cx="24" cy="33" r="3" fill="currentColor"/><circle cx="40" cy="33" r="3" fill="currentColor"/><path d="M26 42h12M32 20v-7M6 31v9M58 31v9"/><circle cx="32" cy="10" r="3"/></svg>',
      // services.html
      id: 'ai-automations', lead: 'We hand the repeat work to software: replying to enquiries, sorting leads, chasing invoices, building reports. Your team keeps the work that needs a person.',
      get: ['An assistant that answers common questions day and night', 'Leads sorted and sent to the right person', 'Reports and reminders that arrive on their own', 'A clear handover to a human when one is needed'],
      steps: [['Map', 'We write down the tasks that eat your week and pick the best one to start with.'], ['Build', 'We connect your tools and test the automation on real examples.'], ['Watch', 'We check what it does, fix the odd cases, then add the next task.']],
      fit: 'Teams that answer the same messages and copy the same data every day.', time: 'First automation within a week of kickoff', tools: 'WhatsApp, email, Slack, Notion, your CRM',
    },
    {
      name: 'Websites', desc: 'Fast, cinematic marketing sites and stores that turn visits into revenue — designed, built and shipped.',
      tags: ['Design', 'Webflow', 'Next.js', 'Shopify'],
      icon: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M58 30V16a4 4 0 0 0-4-4H10a4 4 0 0 0-4 4v32a4 4 0 0 0 4 4h20M6 22h52"/><circle cx="12" cy="17" r="1.2" fill="currentColor"/><circle cx="18" cy="17" r="1.2" fill="currentColor"/><path d="M36 32l22 8-9 4-4 10z"/></svg>',
      // services.html
      id: 'websites', lead: 'We design and build sites that load fast, look like nobody else and lead people to one clear action: buy, book or get in touch.',
      get: ['Design made for your brand, not a template', 'Copy and page structure that lead to an action', 'A build that is quick on every phone', 'An editor your team can use without us'],
      steps: [['Plan', 'We agree on who the site is for and what it must make them do.'], ['Design', 'You see real pages early and shape them with us.'], ['Build', 'We develop, test, launch and hand over the keys.']],
      fit: 'Businesses whose site looks dated, loads slowly or brings no enquiries.', time: '4–8 weeks for most sites', tools: 'Shopify, Webflow, Next.js',
    },
    {
      name: 'CRMs', desc: 'Pipelines your team actually uses — custom CRM setups and integrations that keep every lead in orbit.',
      tags: ['HubSpot', 'Custom', 'Pipelines', 'Data'],
      icon: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="32" cy="22" r="8"/><path d="M17 52c0-9 6-15 15-15s15 6 15 15z"/><circle cx="12" cy="28" r="5"/><circle cx="52" cy="28" r="5"/><path d="M4 47c0-6 3-9 8-9M60 47c0-6-3-9-8-9"/></svg>',
      // services.html
      id: 'crms', lead: 'A CRM is the one place where every lead, chat and deal lives. We set it up around how you already sell, so nothing gets lost and people actually use it.',
      get: ['A sales pipeline that matches your real steps', 'Old spreadsheets cleaned up and moved in', 'Follow-ups that go out without anyone remembering', 'Training, so the whole team starts together'],
      steps: [['Listen', 'We sit with the people who sell and note how a deal really moves.'], ['Set up', 'We build the pipeline, bring in your data and connect your forms and inbox.'], ['Settle in', 'We train the team and adjust it over the first weeks.']],
      fit: 'Teams running sales from spreadsheets, chats and memory.', time: '8–16 weeks for a custom CRM', tools: 'HubSpot, custom builds, forms, WhatsApp',
    },
    {
      name: 'SaaS', desc: 'From zero to launch — product design, architecture and engineering for subscription products that scale.',
      tags: ['Product', 'MVP', 'Dashboards', 'Billing'],
      icon: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 50a12 12 0 0 1-1-24 16 16 0 0 1 31 2 11 11 0 0 1-1 22z"/><path d="M32 43V30M26 35l6-6 6 6"/></svg>',
      // services.html
      id: 'saas', lead: 'You have a product idea. We turn it into software people can sign up for, use and pay for, starting with the smallest version worth launching.',
      get: ['Product design and a clickable prototype', 'A working app with accounts and billing', 'A dashboard to see how people use it', 'A plan for what to build next'],
      steps: [['Shape', 'We cut the idea down to the one job it must do well.'], ['Prototype', 'You click through it and show it to users before we write code.'], ['Ship', 'We build, launch and keep improving with real feedback.']],
      fit: 'Founders going from idea to first paying users.', time: '8–16 weeks for a first version', tools: 'Next.js, Stripe, cloud hosting, analytics',
    },
  ],

  // Case films: assets/video/<id>.mp4 (4:3, muted loop) with <id>.jpg as the still. To use real footage,
  // replace the two files. `full: true` means there is also <id>-full.mp4, a 16:9 film with sound,
  // which plays when the card is opened. Clear casesNote once these are real projects; it is the small line on cases.html.
  casesNote: '',
  cases: [
    { id: 'autosolutions', client: 'Auto Solutions', title: 'A 3D story that moves as you scroll', cat: 'Website · 3D', result: 'Live website', img: 'video/autosolutions.jpg', full: true },
    { id: 'avirastays', client: 'Avira Stays', title: 'A farmhouse booking that starts on the first screen', cat: 'Website · Hospitality', result: 'Live website', img: 'video/avirastays.jpg', full: true },
    { id: 'surya', client: 'Surya Gold & Diamonds', title: 'A jewellery house with its own private gallery', cat: 'Website · Jewellery', result: 'Live website', img: 'video/surya.jpg', full: true },
    { id: 'smartindia', client: 'Smart India Realtors', title: 'Homes, prices and enquiries in one clear path', cat: 'Website · Real estate', result: 'Live website', img: 'video/smartindia.jpg', full: true },
    { id: 'twinklestar', client: 'Twinklestar', title: 'Gold, diamonds and silver, shown with care', cat: 'Website · Jewellery', result: 'Live website', img: 'video/twinklestar.jpg', full: true },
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
