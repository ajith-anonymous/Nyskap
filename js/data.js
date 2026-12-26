/* =========================================================
   Content — every word, project and setting that changes often
   ========================================================= */
window.NYSKAP = {
  // Where logos and videos load from. This is the assets/ folder on Firebase Hosting; after changing a file there run
  //   npx firebase-tools deploy --only hosting --project nyskap-a276a
  // Use 'assets/' to load them from this folder instead (the claude.ai pages need that: they block other sites).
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
      name: 'Ads', desc: 'Campaigns on Meta, Google and YouTube. We make the ads, track every sale and put the budget behind what works.',
      tags: ['Meta', 'Google', 'Creatives', 'Analytics'],
      icon: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 25v14h9l25 12V13L17 25z"/><path d="M18 39l4 14h7l-4-10.5"/><path d="M49 25a10 10 0 0 1 0 14M54 18a20 20 0 0 1 0 28"/></svg>',
      // services.html
      id: 'ads', lead: 'We put your offer in front of people who are ready to buy, then keep improving the ads until the numbers make sense.',
      get: ['Campaigns on Meta, Google and YouTube', 'Ad videos, images and copy made for you', 'Tracking that shows which ad brought which sale', 'A plain monthly report: spent, earned, next'],
      steps: [['Look', 'We study your offer, your audience and what you have already tried.'], ['Launch', 'Several creatives go live on small budgets, side by side.'], ['Scale', 'Budget moves to the winners. The rest are switched off.']],
      fit: 'Brands with a working offer that want more buyers, not just more clicks.', time: 'Live within a week of kickoff', tools: 'Meta Ads, Google Ads, YouTube, GA4',
    },
    {
      name: 'AI Automations', desc: 'Software that answers enquiries, sorts leads and builds reports, so your team keeps the work that needs a person.',
      tags: ['Agents', 'Workflows', 'LLMs', 'Integrations'],
      icon: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="12" y="20" width="40" height="30" rx="8"/><circle cx="24" cy="33" r="3" fill="currentColor"/><circle cx="40" cy="33" r="3" fill="currentColor"/><path d="M26 42h12M32 20v-7M6 31v9M58 31v9"/><circle cx="32" cy="10" r="3"/></svg>',
      // services.html
      id: 'ai-automations', lead: 'We hand the repeat work to software: replying to enquiries, sorting leads, chasing invoices, building reports. Your team keeps the work that needs a person.',
      get: ['An assistant that answers common questions day and night', 'Leads sorted and sent to the right person', 'Reports and reminders that arrive on their own', 'A clear handover to a human when one is needed'],
      steps: [['Map', 'We write down the tasks that eat your week and pick the best one to start with.'], ['Build', 'We connect your tools and test the automation on real examples.'], ['Watch', 'We check what it does, fix the odd cases, then add the next task.']],
      fit: 'Teams that answer the same messages and copy the same data every day.', time: 'First automation within a week of kickoff', tools: 'WhatsApp, email, Slack, Notion, your CRM',
    },
    {
      name: 'Websites', desc: 'Sites and stores that load fast, look like your brand and lead people to one clear action.',
      tags: ['Design', 'Webflow', 'Next.js', 'Shopify'],
      icon: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M58 30V16a4 4 0 0 0-4-4H10a4 4 0 0 0-4 4v32a4 4 0 0 0 4 4h20M6 22h52"/><circle cx="12" cy="17" r="1.2" fill="currentColor"/><circle cx="18" cy="17" r="1.2" fill="currentColor"/><path d="M36 32l22 8-9 4-4 10z"/></svg>',
      // services.html
      id: 'websites', lead: 'We design and build sites that load fast, look like nobody else and lead people to one clear action: buy, book or get in touch.',
      get: ['Design made for your brand, not a template', 'Copy and page structure that lead to an action', 'A build that is quick on every phone', 'An editor your team can use without us'],
      steps: [['Plan', 'We agree on who the site is for and what it must make them do.'], ['Design', 'You see real pages early and shape them with us.'], ['Build', 'We develop, test, launch and hand over the keys.']],
      fit: 'Businesses whose site looks dated, loads slowly or brings no enquiries.', time: '4–8 days for most sites', tools: 'Shopify, Webflow, Next.js',
    },
    {
      name: 'CRMs', desc: 'One place for every lead, chat and deal, set up around how your team already sells.',
      tags: ['HubSpot', 'Custom', 'Pipelines', 'Data'],
      icon: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="32" cy="22" r="8"/><path d="M17 52c0-9 6-15 15-15s15 6 15 15z"/><circle cx="12" cy="28" r="5"/><circle cx="52" cy="28" r="5"/><path d="M4 47c0-6 3-9 8-9M60 47c0-6-3-9-8-9"/></svg>',
      // services.html
      id: 'crms', lead: 'A CRM is the one place where every lead, chat and deal lives. We set it up around how you already sell, so nothing gets lost and people actually use it.',
      get: ['A sales pipeline that matches your real steps', 'Old spreadsheets cleaned up and moved in', 'Follow-ups that go out without anyone remembering', 'Training, so the whole team starts together'],
      steps: [['Listen', 'We sit with the people who sell and note how a deal really moves.'], ['Set up', 'We build the pipeline, bring in your data and connect your forms and inbox.'], ['Settle in', 'We train the team and adjust it over the first weeks.']],
      fit: 'Teams running sales from spreadsheets, chats and memory.', time: '1–2 weeks for a custom CRM', tools: 'HubSpot, custom builds, forms, WhatsApp',
    },
    {
      name: 'SaaS', desc: 'Your product idea turned into software people can sign up for, use and pay for.',
      tags: ['Product', 'MVP', 'Dashboards', 'Billing'],
      icon: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 50a12 12 0 0 1-1-24 16 16 0 0 1 31 2 11 11 0 0 1-1 22z"/><path d="M32 43V30M26 35l6-6 6 6"/></svg>',
      // services.html
      id: 'saas', lead: 'You have a product idea. We turn it into software people can sign up for, use and pay for, starting with the smallest version worth launching.',
      get: ['Product design and a clickable prototype', 'A working app with accounts and billing', 'A dashboard to see how people use it', 'A plan for what to build next'],
      steps: [['Shape', 'We cut the idea down to the one job it must do well.'], ['Prototype', 'You click through it and show it to users before we write code.'], ['Ship', 'We build, launch and keep improving with real feedback.']],
      fit: 'Founders going from idea to first paying users.', time: '1–2 weeks for a first version', tools: 'Next.js, Stripe, cloud hosting, analytics',
    },
  ],

  // Case films: assets/video/<id>.mp4 (4:3, muted loop) with <id>.jpg as the still. To use real footage,
  // replace the two files. `full: true` means there is also <id>-full.mp4, a 16:9 film with sound,
  // which plays when the card is opened. Clear casesNote once these are real projects; it is the small line on cases.html.
  casesNote: '',
  cases: [
    { id: 'autosolutions', client: 'Auto Solutions', title: 'A 3D story that moves as you scroll', cat: 'Website · 3D', result: 'Live website', img: 'video/autosolutions.jpg', url: 'https://autosolutionsindia.vercel.app/', full: true },
    { id: 'avirastays', client: 'Avira Stays', title: 'A farmhouse booking that starts on the first screen', cat: 'Website · Hospitality', result: 'Live website', img: 'video/avirastays.jpg', url: 'https://www.avirastays.com/', full: true },
    { id: 'surya', client: 'Surya Gold & Diamonds', title: 'A jewellery house with its own private gallery', cat: 'Website · Jewellery', result: 'Live website', img: 'video/surya.jpg', url: 'https://suryanrst.com/', full: true },
    { id: 'smartindia', client: 'Smart India Realtors', title: 'Homes, prices and enquiries in one clear path', cat: 'Website · Real estate', result: 'Live website', img: 'video/smartindia.jpg', url: 'https://www.smartindiarealtors.in/', full: true },
    { id: 'twinklestar', client: 'Twinklestar', title: 'Gold, diamonds and silver, shown with care', cat: 'Website · Jewellery', result: 'Live website', img: 'video/twinklestar.jpg', url: 'https://www.twinklestargd.com/', full: true },
  ],

  // The card deck on the home page: how we work, each point taken from what the site already promises.
  // Once clients have approved real quotes, they can go here in the same shape (tab, text, name, role).
  approach: [
    { tab: 'Price', text: 'Fixed-scope work is quoted up front, after one short call. You know the price before we start.', name: 'No surprises', role: 'Websites, SaaS, CRMs' },
    { tab: 'Replies', text: 'You hear back within one business day, with next steps and a rough plan.', name: 'No chasing', role: 'From the first message' },
    { tab: 'Previews', text: 'You see real pages and clickable prototypes early, and shape them with us before we build.', name: 'No big reveal', role: 'Websites, SaaS' },
    { tab: 'Budgets', text: 'Ads start small, side by side. Money moves to the winners and the rest are switched off.', name: 'No blind spending', role: 'Ads' },
    { tab: 'Reports', text: 'One plain monthly report: what was spent, what it earned and what comes next.', name: 'No vanity numbers', role: 'Ads, automations' },
    { tab: 'Handover', text: 'You get the keys: an editor your team can use without us, training and clean documentation.', name: 'No lock-in', role: 'Every project' },
  ],

  // Discovery calls (js/booking.js). Times are studio time; utcOffset is minutes ahead of UTC (330 = India).
  // weekdays: 1 = Monday ... 5 = Friday. Visitors see the times in their own time zone.
  booking: { email: 'nyskap2026@gmail.com', minutes: 15, utcOffset: 330, weekdays: [1, 2, 3, 4, 5], times: ['10:30', '12:00', '15:00', '17:30'], daysAhead: 60 },

  // Where the two contact forms send. Empty = the visitor sends it from their own Gmail or email app, with everything written out.
  // Put the address of a form service here (it receives a JSON POST) and they send by themselves.
  forms: { endpoint: '/api/contact' },

  // Footer: add profiles as { name: 'Instagram', url: 'https://…' }. The column appears once there is one.
  social: [],

  faqs: [
    { q: 'What does Nyskap do?', a: 'We design and build websites, SaaS products and CRMs, set up AI automations and run ads. You can take one of these on its own, or have us connect them into one system.' },
    { q: 'How long does a typical project take?', a: 'Websites usually take 4–8 days. SaaS MVPs and custom CRMs take 1–2 weeks. Ads and automations can start within a week of kickoff.' },
    { q: 'How do you price projects?', a: 'Fixed-scope projects are quoted up front after a short discovery call. Ongoing work like ads or automation retainers is billed monthly.' },
    { q: 'Do you work with early-stage startups?', a: 'Yes. We can take you from an idea to a first version people can use, then keep improving it with you.' },
    { q: 'Can you work with our existing team and tools?', a: 'Yes. We work with what you already use, such as Shopify, Webflow, HubSpot, Notion and Slack, and hand over clean documentation.' },
    { q: 'What happens after launch?', a: 'We can stay on by the month: watching performance, adding features, testing ideas and sending you a plain report. If you would rather run it yourself, we hand over everything.' },
  ],
};
