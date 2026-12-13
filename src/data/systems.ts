import type { SystemBuild, SystemTier } from './types';

/**
 * The builds, presented by the systems module as monitored services.
 *
 * Three tiers:
 *   flagship — production platforms delivered inside a role. Live work first,
 *              then concluded. These carry the real scale numbers and are
 *              dated by the parent engagement.
 *   selected — the CV's SELECTED BUILDS block, dated to the month.
 *   earlier  — the CV's EARLIER BUILDS block.
 *
 * `metrics` are transcribed facts only. Several are qualitative strings because
 * the CV gives a capability rather than a figure, and `numeric` is null in
 * those cases. Nothing here implies live monitoring: `status` describes whether
 * the thing is still running, not an SLA. Do not add uptime percentages.
 *
 * `stack` may be completed from an owned source repo that implements the
 * build. Where neither the CV nor a repo names a technology, the list stays
 * empty — render the absence rather than filling it in.
 */
export const systems: SystemBuild[] = [
  /* ── Flagship platforms: live work first, then concluded by recency ─── */
  {
    id: 'oxygean-platform',
    name: 'OXygean',
    category: 'CONSUMER + WEB3',
    tier: 'flagship',
    status: 'operational',
    date: null,
    period: { start: { year: 2025, month: 12 }, end: {year:2026,month:12,day:1} },
    description:
      'The platform served approximately 400,000 monthly active users during my time as CTO.\n\nParticipants complete short jobs and referrals for OXIT, then activate OXME on-chain after KYC; businesses pay those participants through the same rail.\n\nReact Native with encrypted Realm, NestJS API and Bull worker, admin console, OXME Factory checkout (Privy / MoonPay), and UUPS Solidity on Base with Safe treasury ops.',
    stack: [
      'React Native',
      'Realm',
      'NestJS',
      'Bull',
      'MongoDB',
      'Redis',
      'AWS EKS',
      'Fastlane',
      'Foundry',
      'Safe',
      'Privy',
      'MoonPay',
      'Solidity',
    ],
    metrics: [
      { id: 'mau', label: 'MONTHLY ACTIVE USERS', value: '~400,000', numeric: 400000 },
      { id: 'partnerships', label: 'THIRD-PARTY PARTNERSHIPS', value: '6 active', numeric: 6 },
    ],
    originId: 'oxygean-cto',
  },
  {
    id: 'hiitown-events',
    name: 'Hiitown',
    category: 'LIFESTYLE + EVENTS',
    tier: 'flagship',
    status: 'operational',
    date: null,
    period: { start: { year: 2022 }, end: null },
    description:
      'Events and ticketing for 15,000+ tickets and 100+ events.\n\nReact Native and Next.js clients, QR check-in, Apple Wallet passes, WhatsApp ticket delivery, and checkout in Stripe, Paystack and ModemPay.',
    stack: [
      'React Native',
      'Next.js',
      'NativeWind',
      'Express',
      'Cloud Run',
      'MongoDB',
      'Supabase',
      'Stripe',
      'Paystack',
      'ModemPay',
      'Apple Wallet',
      'WhatsApp Cloud API',
    ],
    metrics: [
      { id: 'tickets', label: 'TICKETS', value: '15,000+', numeric: 15000 },
      { id: 'events', label: 'EVENTS', value: '100+', numeric: 100 },
    ],
    originId: 'hiitown-founding-engineer',
  },
  {
    id: 'hiitown-logistics',
    name: 'Hiitown Logistics',
    category: 'LAST-MILE + DISPATCH',
    tier: 'flagship',
    status: 'operational',
    date: null,
    period: { start: { year: 2022 }, end: null },
    description:
      'Last-mile rides, parcels and errands — courier tracking, Cloud Tasks dispatch retries, and provider payouts through the same Stripe / Paystack / ModemPay wallet.',
    stack: ['Cloud Tasks', 'Express', 'Cloud Run', 'Stripe', 'Paystack', 'ModemPay'],
    metrics: [
      { id: 'modes', label: 'MODES', value: 'Rides · parcels · errands', numeric: 3 },
    ],
    originId: 'hiitown-founding-engineer',
  },
  {
    id: 'hiitown-platform',
    name: 'Hiitown Multi-Tenant Platform',
    category: 'PLATFORM + WHITE-LABEL',
    tier: 'flagship',
    status: 'operational',
    date: null,
    period: { start: { year: 2022 }, end: null },
    description:
      'One monorepo: shared design and domain packages.\n\nExpress for the Hiitown marketplace, Fastify tenants on Cloud Run for Wealthview, Creator Aje and partner brands, media on Cloudflare / Cloudinary.',
    stack: [
      'Turborepo',
      'pnpm',
      'Fastify',
      'Express',
      'Cloud Run',
      'Cloudflare',
      'NativeWind',
      'MongoDB',
    ],
    metrics: [
      { id: 'shared', label: 'SHARED SERVICES', value: 'UI · auth · payments · content · backend', numeric: 5 },
    ],
    originId: 'hiitown-founding-engineer',
  },
  {
    id: 'teachbuddy',
    name: 'TeachBuddy',
    category: 'EDTECH + ANDROID TV',
    tier: 'flagship',
    status: 'shipped',
    date: null,
    period: { start: { year: 2024, month: 3 }, end: { year: 2025, month: 11 } },
    description:
      'Android TV learning platform scaled to 500,000+ active devices, built on offline-first sync, local encryption and low-connectivity-optimized analytics.',
    stack: ['Android TV', 'Offline-first sync', 'Local encryption', 'Analytics'],
    metrics: [
      { id: 'devices', label: 'ACTIVE DEVICES', value: '500,000+', numeric: 500000 },
      { id: 'crash-rate', label: 'CRASH RATE', value: 'sub-2%', numeric: 2 },
    ],
    originId: 'voizzit-technical-lead',
  },
  {
    id: 'indiafirst',
    name: 'IndiaFirstNews + IndiaFirst OTT',
    category: 'MEDIA + BROADCAST',
    tier: 'flagship',
    status: 'shipped',
    date: null,
    period: { start: { year: 2024, month: 3 }, end: { year: 2025, month: 11 } },
    description:
      'News and OTT products built in a unified Next.js + React Native monorepo spanning mobile, TV and web.\n\nScalable video hosting and live-streaming infrastructure for high-traffic broadcast events.',
    stack: ['Next.js', 'React Native', 'Monorepo', 'Video hosting', 'Live streaming'],
    metrics: [
      { id: 'surfaces', label: 'SURFACES', value: 'Mobile · TV · Web', numeric: 3 },
      { id: 'load', label: 'BROADCAST LOAD', value: 'High-traffic live events', numeric: null },
    ],
    originId: 'voizzit-technical-lead',
  },
  {
    id: 'cashew-bnpl',
    name: 'Cashew BNPL + Merchant CMS',
    category: 'FINTECH + BNPL',
    tier: 'flagship',
    status: 'shipped',
    date: null,
    period: { start: { year: 2023, month: 1 }, end: { year: 2024, month: 2 } },
    description:
      'Core buy-now-pay-later experiences and a merchant-facing CMS used daily by thousands of customers.',
    stack: [],
    metrics: [
      { id: 'usage', label: 'DAILY USAGE', value: 'Thousands of customers', numeric: null },
    ],
    originId: 'cashew-senior-frontend',
  },
  {
    id: 'atlas',
    name: 'Atlas / AtlasNXT',
    category: 'SECURITY + ASSET TRACKING',
    tier: 'flagship',
    status: 'shipped',
    date: null,
    period: { start: { year: 2021, month: 3 }, end: { year: 2023, month: 1 } },
    description:
      'Mission-critical security and asset-tracking platform.\n\nBuilt interactive geospatial features with Mapbox for real-time asset visualization and situational awareness, then led frontend delivery for Atlas V1.',
    stack: ['Mapbox', 'Geospatial'],
    metrics: [
      { id: 'criticality', label: 'CRITICALITY', value: 'Mission-critical', numeric: null },
      { id: 'domain', label: 'DOMAIN', value: 'Security · asset tracking', numeric: null },
    ],
    originId: 'track24-frontend-lead',
  },

  /* ── SELECTED BUILDS ──────────────────────────────────────────────────── */
  {
    id: 'ohms',
    name: 'OHMS',
    category: 'DATING + IDENTITY',
    tier: 'selected',
    status: 'operational',
    date: null,
    period: { start: { year: 2026, month: 7 }, end: null },
    description:
      'Verified-humans dating platform — three curated matches, no endless swiping.\n\nExpo, Next.js and a Fastify API on Cloud Run, Drizzle on Supabase, Stream Chat and Stripe.',
    stack: ['Expo', 'Next.js', 'Fastify', 'tRPC', 'Drizzle', 'Supabase', 'Stream Chat', 'Stripe'],
    metrics: [
      { id: 'surfaces', label: 'SURFACES', value: 'Mobile · Web · Admin', numeric: 3 },
    ],
    originId: 'ohms-founding',
  },
  {
    id: 'oxygen-local-brain',
    name: 'Oxygen Local Brain V1',
    category: 'ML PROTOTYPE',
    tier: 'selected',
    status: 'prototype',
    date: { year: 2025, month: 11 },
    period: null,
    description:
      'Fine-tuned stanjhae/oxygen-local-brain-v1, a private DistilBERT multi-task model in Python/PyTorch with Hugging Face Transformers for 3-way sentiment, 6-class intent and 16 response templates.\n\nBuilt as an on-device Digital Self prototype; not part of the production OXygean API or earn-network stack.',
    stack: ['Python', 'PyTorch', 'Hugging Face Transformers', 'DistilBERT'],
    metrics: [
      { id: 'heads', label: 'TASK HEADS', value: 'Sentiment · intent · templates', numeric: 3 },
    ],
    originId: null,
  },
  {
    id: 'trippa',
    name: 'Trippa',
    category: 'COMMERCE + LOGISTICS',
    tier: 'selected',
    status: 'shipped',
    date: { year: 2025, month: 8 },
    period: null,
    description:
      'Shopify Remix app and WooCommerce plugin that quotes Nigerian carriers and orchestrates dispatch and fulfilment.',
    stack: ['Remix', 'Shopify', 'Prisma', 'WooCommerce'],
    metrics: [],
    originId: null,
  },
  {
    id: 'aura-engine',
    name: 'The Aura Engine',
    category: 'AI + WEB3',
    tier: 'selected',
    status: 'shipped',
    date: { year: 2025, month: 6 },
    period: null,
    description:
      'X/Twitter content scored by OpenAI into an off-chain SAURA ledger, with an Algorand staking surface for engagement-weighted rewards.',
    stack: ['OpenAI APIs', 'Twitter API', 'Algorand', 'Next.js'],
    metrics: [],
    originId: 'hiitown-founding-engineer',
  },
  {
    id: 'creator-aje',
    name: 'The Creator Aje',
    category: 'CONTENT + SEO',
    tier: 'selected',
    status: 'shipped',
    date: { year: 2025, month: 2 },
    period: null,
    description:
      'A separate brand on Hiitown monorepo technology — Next.js, shared design / blog / SEO packages, Fastify tenant and Cloudinary.\n\nNot the Hiitown marketplace.',
    stack: ['Next.js', 'Fastify', 'Cloudinary'],
    metrics: [],
    originId: null,
  },
  {
    id: 'wealthview-web',
    name: 'Wealthview',
    category: 'PROPTECH + LISTINGS',
    tier: 'selected',
    status: 'shipped',
    date: { year: 2025, month: 1 },
    period: null,
    description:
      'Dubai real-estate marketing and listings — off-plan and secondary, inquiries, referrals, Cloudinary media. Built in the Hiitown Fastify white-label factory.',
    stack: ['Next.js', 'Cloudinary', 'Fastify'],
    metrics: [],
    originId: 'wealthview-cto-consultant',
  },

  /* ── EARLIER BUILDS ───────────────────────────────────────────────────── */
  {
    id: 'tales-by-moonfire',
    name: 'Tales by Moonfire',
    category: 'GAME + NARRATIVE',
    tier: 'earlier',
    status: 'prototype',
    date: { year: 2025 },
    period: null,
    description:
      '2D post-apocalyptic African survival strategy prototype in Unity — character, resource and story systems, mobile-first UI.',
    stack: ['Unity'],
    metrics: [],
    originId: null,
  },
  {
    id: 'quickmed',
    name: 'QuickMed',
    category: 'POC LEAD',
    tier: 'earlier',
    status: 'prototype',
    date: { year: 2020, month: 4 },
    period: null,
    description:
      'Led a five-person team from healthcare concept to functional web prototype in Budapest, coordinating technical execution and delivery.',
    stack: [],
    metrics: [{ id: 'team', label: 'TEAM SIZE', value: '5', numeric: 5 }],
    originId: null,
  },
  {
    id: 'lifify',
    name: 'Lifify',
    category: 'MOBILE + BACKEND',
    tier: 'earlier',
    status: 'shipped',
    date: { year: 2018, month: 11 },
    period: null,
    description: 'Mobile-app logic and backend components for a travel and logistics product.',
    stack: [],
    metrics: [],
    originId: null,
  },
  {
    id: 'drone-delivery',
    name: 'Drone Delivery',
    category: 'IOT PROTOTYPE',
    tier: 'earlier',
    status: 'prototype',
    date: { year: 2017, month: 12 },
    period: null,
    description:
      'Telemetry, leveling and heading-control systems built with Arduino, STM32 and Express.',
    stack: ['Arduino', 'STM32', 'Express'],
    metrics: [],
    originId: null,
  },
];

export function getSystem({ id }: { id: string }): SystemBuild | undefined {
  return systems.find((system) => system.id === id);
}

export function getSystemsByTier({ tier }: { tier: SystemTier }): SystemBuild[] {
  return systems.filter((system) => system.tier === tier);
}

/** Grouped once so the systems module does not refilter on every render. */
export const systemsByTier: Record<SystemTier, SystemBuild[]> = {
  flagship: getSystemsByTier({ tier: 'flagship' }),
  selected: getSystemsByTier({ tier: 'selected' }),
  earlier: getSystemsByTier({ tier: 'earlier' }),
};

export const SYSTEM_COUNT = systems.length;
