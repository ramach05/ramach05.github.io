import type { SiteContent } from './types';

export const en: SiteContent = {
  meta: {
    title: 'Roman Kovalenko — Senior Fullstack Engineer',
    description:
      'Senior fullstack engineer, 5+ years in product teams. Eight live demos of typed, tested web apps on React, Angular, Vue and Next.js, all running in the browser.',
    ogTitle: 'Roman Kovalenko — Senior Fullstack Engineer',
    ogDescription:
      'Eight live demos of typed, tested web apps: 3D racing, a finance dashboard, a service desk, a buyer portal, a todo app, a catalog, a withdrawal flow and a fitness landing page.',
    ogAlt: 'Roman Kovalenko, senior fullstack engineer',
    jobTitle: 'Senior Fullstack Engineer',
  },
  role: 'Senior fullstack engineer',
  skip: 'Skip to content',
  nav: { label: 'Sections', projects: 'Demos', stack: 'How I work', contact: 'Contact' },
  hero: {
    eyebrow: 'Open to senior roles',
    tagline: (
      <>
        I build <em>interfaces that survive production</em>: typed end to end, covered by tests,
        fast, semantic, accessible and SEO-ready.
      </>
    ),
    lead: (
      <>
        Eight working apps below: routing, validation, error states, live data. Every one runs in
        your browser, and the code is on{' '}
        <a href="https://github.com/ramach05" target="_blank" rel="noopener noreferrer">
          GitHub
        </a>
        .
      </>
    ),
  },
  cta: { projects: 'Explore the demos' },
  stats: {
    years: 'years in development',
    demos: 'live demos',
    stacks: 'frameworks',
    tests: 'unit and e2e tests',
    repos: ['public repository', 'public repositories', 'public repositories'],
    stars: ['star on GitHub', 'stars on GitHub', 'stars on GitHub'],
  },
  projectsSection: {
    title: 'Live demos',
    lead: 'Click a card to see how it is built. Test logins sit on the cards, and nothing you type leaves the browser.',
  },
  filters: { label: 'Filter demos by stack', all: 'All', count: '{shown} of {total} demos' },
  projects: {
    racing: {
      title: '3D Web Racing Platform',
      text: 'Time-trial racer in the browser: three tracks, a five-car garage, Rapier physics and a leaderboard per track. Sound is synthesised at runtime, so the build carries no audio files.',
      chip: 'login: demo / demo1234',
      shotAlt:
        'Night City track in the 3D racer: neon signs, the car on the start straight and the timing HUD',
      case: {
        kicker: 'Browser game · WebGL',
        lead: 'A time-trial racer that runs as a static build: physics in WASM, no server in the loop.',
        points: [
          'Rapier WASM for physics and React Three Fiber for the render loop: three tracks hold about 60 fps on a laptop GPU.',
          'Sound is synthesised at runtime with Web Audio, so the build ships no audio files at all.',
          'Auth uses rotating httpOnly refresh tokens with theft detection; the leaderboard survives a reload.',
        ],
        role: 'Game logic, 3D scene, API',
        tests: '572 unit + 5 e2e',
      },
      gallery: [
        'Night City track in the 3D racer: neon signs, the car on the start straight and the timing HUD',
        'Coastal Oval from the chase camera: the highway, cones and the lap HUD',
        'Storm Eight from the TV camera: rain over the bridge',
        'Garage with five cars and their stats',
        'Leaderboard with the fastest laps per track',
      ],
    },
    finance: {
      title: 'Finance Dashboard',
      text: 'Finance cabinet: an Angular shell with two micro-frontends, six hand-written charts, live CBR and CoinGecko rates with an offline snapshot, an operations table and savings goals. Signals without Zone.js and without NgRx.',
      chip: 'email + DemoPass123!',
      shotAlt:
        'Markets page with official currency rates, an indexed chart and a correlation matrix',
      case: {
        kicker: 'Enterprise · Angular',
        lead: 'A finance cabinet split into micro-frontends that ship independently, plus a markets page fed by public data with a committed fallback.',
        points: [
          'Native Federation on Nx: a shell, two remote apps and lint-enforced library boundaries. After login the shell prefetches both remotes, so the first click takes about 0.1 s.',
          'Zoneless Angular on signals only, no NgRx; six chart widgets are written on D3 instead of a chart library, from candles to a correlation heatmap.',
          'CBR rates, jsDelivr history and CoinGecko candles are cached and fall back to a snapshot; money stays in integer minor units and CI fails on OpenAPI drift.',
        ],
        role: 'Shell, both remotes, API',
        tests: '125 unit + 20 e2e',
      },
      gallery: [
        'Markets page with official currency rates, an indexed chart and a correlation matrix',
        'Cash flow analytics with a bar chart by month',
        'Operations table with filters and categories',
        'Transfer dialog with amount, accounts and confirmation',
        'Currency rates and the indexed chart in the dark theme',
      ],
    },
    desk: {
      title: 'IT Service Desk',
      text: 'Help desk: a ticket queue with filters, SLA badges, comments and status changes. Roles come from API guards all the way to the UI, updates arrive over socket.io.',
      chip: 'login: agent@demo.test',
      shotAlt:
        'Ticket queue in the service desk: SLA badges, priorities, categories and assignees',
      case: {
        kicker: 'Help desk · Nuxt and Nest',
        lead: 'A ticket queue where the SLA clock is a server entity, not a badge painted by the UI.',
        points: [
          'SLA deadlines are computed on the server and scanned by BullMQ jobs; the UI only renders the state it gets.',
          'Roles travel from API guards to the interface, so a requester never sees agent actions.',
          'Realtime list updates over socket.io, with filtering, search and pagination on the server.',
        ],
        role: 'Nuxt app, Nest API, e2e',
        tests: '82 unit + 5 e2e',
      },
      gallery: [
        'Ticket queue in the service desk: SLA badges, priorities, categories and assignees',
        'Ticket card with comments, status change and the SLA timer',
        'Agent dashboard with queue counters',
        'Agent sign-in screen',
      ],
    },
    buyer: {
      title: 'Buyer Cabinet',
      text: 'Buyer portal for a B2B order: five processing stages, payment on its own axis, per-line supplier matches, a preliminary total and an invoice PDF. Eight states switch by link.',
      chip: 'no login',
      shotAlt:
        'Buyer cabinet: the offer is ready, with processing stages, the order total and the invoice PDF',
      case: {
        kicker: 'B2B portal · Vue',
        lead: 'An order where processing status and payment status never stand in for each other.',
        points: [
          'Processing runs through five stages with two branches, while payment sits on its own axis: the buyer sees where the order stands and whether the invoice is paid at the same time.',
          'A line that is still being sourced never looks free: a dash instead of a price, a "not in the invoice" note and a plain sentence about what comes next.',
          'States live in the URL, so any scenario can be shared as a link; money is counted in minor units and a zod schema guards the data invariants.',
        ],
        role: 'Vue app, states, invoice, e2e',
        tests: '44 unit + 19 e2e',
      },
      gallery: [
        'Offer ready: the order total, the processing stages and the invoice PDF',
        'Clarification needed: the buyer drops the line or leaves it in sourcing',
        'Sourcing in progress: some lines carry no price and stay out of the invoice',
      ],
    },
    todo: {
      title: 'Beautiful Todo',
      text: 'Todo app with end-to-end types: one contract for client and server, drag-and-drop ordering, filters, stats and two languages. Runs on in-browser mocks.',
      chip: 'signed in',
      shotAlt: 'Todo list with drag handles, filters and a checkmark on completed tasks',
      case: {
        kicker: 'Full stack · typed end to end',
        lead: 'One zod contract feeds the client, the server and the generated OpenAPI schema.',
        points: [
          'oRPC gives end-to-end types from a Postgres row to button props, with no manual codegen step.',
          'httpOnly sessions with rate limiting and a written threat model; the demo build swaps the API for in-browser mocks.',
          'Coverage ratchets, nightly mutation runs and Lighthouse budgets in CI.',
        ],
        role: 'Monorepo, API, UI, CI',
        tests: '57 unit + 13 e2e',
      },
      gallery: [
        'Todo list with drag handles, filters and a checkmark on completed tasks',
        'Statistics screen with charts by day',
        'Settings with theme and language',
        'Two phone states: the todo list and the statistics',
      ],
    },
    withdraw: {
      title: 'Withdraw Page',
      text: 'Withdrawal form built around failure: an idempotency key, retries on network errors, request cancellation when you leave and a switch that simulates a server error.',
      chip: 'no login',
      shotAlt: 'Withdrawal form filled in: amount, recipient, consent and the submit button',
      case: {
        kicker: 'Next.js · failure handling',
        lead: 'A withdrawal form designed around what happens when the request fails.',
        points: [
          'An idempotency key on submit stops a double click from becoming two withdrawals.',
          'Network errors and 5xx are retried without losing what you typed, and the request is cancelled when the page unmounts.',
          'A switch simulates a server error, so the failure path can be tried in the demo.',
        ],
        role: 'Form, state, tests',
        tests: '13 unit + 1 e2e',
      },
      gallery: [
        'Withdrawal form filled in: amount, recipient, consent and the submit button',
        'Empty withdrawal form with validation hints',
        'Two phone states: a created request and a simulated error',
      ],
    },
    catalog: {
      title: 'Product Catalog',
      text: 'Product table behind a login: server-side search, sorting and paging, row selection and an add-product dialog. The session lasts until you close the tab, or longer with remember-me.',
      chip: 'login: emilys / emilyspass',
      shotAlt: 'Product table with search, sorting, pagination and an add-product button',
      case: {
        kicker: 'SPA · React',
        lead: 'A product table that keeps search, sorting and paging on the API side.',
        points: [
          'Table state lives in the URL, so a filtered view survives a reload and can be shared.',
          'Remember-me switches between localStorage and sessionStorage instead of changing the token flow.',
          'Login validation runs before any request leaves the browser, and the add-product dialog validates on the way out too.',
        ],
        role: 'UI, state, routing',
        tests: null,
      },
      gallery: [
        'Product table with search, sorting, pagination and an add-product button',
        'Add-product dialog with filled fields',
        'Two phone states: the sign-in screen and its validation hints',
      ],
    },
    tariffs: {
      title: 'Fitness Club Tariffs',
      text: 'Membership landing page: a promo timer that falls back to full prices when it ends, plans from an API, terms consent and a purchase flow.',
      chip: 'no login',
      shotAlt: 'Pricing page with a live promo countdown and four plan cards',
      case: {
        kicker: 'Landing page · Next.js',
        lead: 'A pricing page where the promo timer changes what the cards can do.',
        points: [
          'The countdown turns into an alert state under 30 seconds and then falls back to full prices.',
          'Plans arrive from an API, the recommended one is moved first regardless of the response order.',
          'Purchase stays blocked until the terms are accepted, and the layout holds from 360 px up.',
        ],
        role: 'Layout, timer, purchase flow',
        tests: null,
      },
      gallery: [
        'Pricing page with a live promo countdown and four plan cards',
        'Two phone states: the timer under thirty seconds and full prices after the promo',
      ],
    },
  },
  note: (
    <>
      <b>How this works:</b> the demos are static builds on GitHub Pages. There is no backend to
      wake up: each app mocks its API in the browser, so data resets on reload.
    </>
  ),
  approach: {
    title: 'How I work',
    lead: 'Four habits behind all eight demos.',
    items: [
      {
        title: 'Types before features',
        text: 'The client is generated from the API contract, so a backend change breaks the build instead of a user screen.',
      },
      {
        title: 'Tests that run on their own',
        text: 'Unit tests next to the logic, Playwright for the flows that matter, and CI that runs both before a merge.',
      },
      {
        title: 'Works without a mouse',
        text: 'Semantic markup, visible focus, a keyboard path to every action and a calm version for anyone who asks for less motion.',
      },
      {
        title: 'Small first screen',
        text: 'A small download, late images, no layout thrash, and animation only where it earns its place.',
      },
    ],
  },
  contact: {
    title: 'Get in touch',
    lead: 'Open to senior frontend and fullstack roles, remote or hybrid. I read every message myself and reply within one working day.',
    copy: 'Copy email',
    copied: 'Email copied',
    facts: [
      { label: 'Based in', value: 'Moscow, UTC+3' },
      { label: 'Reply time', value: 'One working day' },
      { label: 'Work format', value: 'Remote or hybrid' },
    ],
    form: {
      title: 'Tell me about the role',
      lead: 'A role, a project, a question. A few lines are enough to start.',      name: 'Your name',
      email: 'Email',
      company: 'Company (optional)',
      type: 'I am hiring for',
      types: ['Full-time', 'Contract', 'Consulting'],
      message: 'Message',
      messageHint: 'Role, stack and start date help me answer faster.',
      consent: 'I agree to my data being processed so you can reply.',
      submit: 'Send message',
      sending: 'Sending…',
      successTitle: 'Message sent',
      successLead: 'I will reply within one working day. If it is urgent, Telegram is faster.',
      errorTitle: 'That did not go through',
      errorLead: 'Your text is still here. Try again, or send it by email or Telegram.',
      byMail: 'Send by email',
      byTelegram: 'Write in Telegram',
      note: (
        <>
          No trackers, no mailing list. The message goes to my inbox and is stored by{' '}
          <a href="https://web3forms.com/privacy" target="_blank" rel="noopener noreferrer">
            Web3Forms
          </a>
          .
        </>
      ),
      errors: {
        name: 'Tell me your name',
        email: 'Check the email address',
        message: 'Add a message',
        consent: 'Please agree before sending',
      },
    },
  },
  footer: {
    note: 'The site lives on GitHub Pages. No backend, no trackers, no web fonts.',
    built: 'Prerendered HTML · about 95 KB of JS · Lighthouse 99 · Playwright in four browsers',
    profile: 'GitHub profile',
    source: 'Source',
  },
  actions: {
    demo: 'Open demo',
    code: 'Code',
    newTab: ' (opens in a new tab)',
    details: 'Details',
  },
  caseDialog: {
    close: 'Close',
    prev: 'Previous screenshot',
    next: 'Next screenshot',
    role: 'My part',
    tests: 'Tests',
  },
  theme: { toLight: 'Switch to light theme', toDark: 'Switch to dark theme' },
  localeLink: { label: 'Русский', href: '/ru/', hreflang: 'ru', lang: 'ru' },
};
