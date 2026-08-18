import type { SystemBuild, SystemTier } from './types';

/**
 * The builds, presented by the systems module as monitored services.
 *
 * Three tiers:
 *   flagship — production platforms delivered inside a role. These carry the
 *              real scale numbers and are dated by the parent engagement.
 *   selected — the CV's SELECTED BUILDS block, dated to the month.
 *   earlier  — the CV's EARLIER BUILDS block.
 *
 * `metrics` are transcribed facts only. Several are qualitative strings because
 * the CV gives a capability rather than a figure, and `numeric` is null in
 * those cases. Nothing here implies live monitoring: `status` describes whether
 * the thing is still running, not an SLA. Do not add uptime percentages.
 *
 * `stack` may legitimately be empty where the CV names no technology for a
 * build — render the absence rather than filling it in.
 */
export const systems: SystemBuild[] = [
  /* ── Flagship platforms, most recent first ────────────────────────────── */
  {
    id: 'oxygean-platform',
    name: 'OXygean',
    category: 'CONSUMER PLATFORM + WEB3',
    tier: 'flagship',
    status: 'operational',
    date: null,
    period: { start: { year: 2025, month: 12 }, end: null },
    description:
      'Consumer platform spanning mobile, web, core APIs and Web3 infrastructure, with system architecture across wallet flows, Safe treasury operations, blockchain integrations and upgradeable Solidity contracts.',
    stack: ['Solidity', 'Safe', 'Web3'],
    metrics: [
      { id: 'mau', label: 'MONTHLY ACTIVE USERS', value: '~400,000', numeric: 400000 },
      { id: 'partnerships', label: 'THIRD-PARTY PARTNERSHIPS', value: '6 active', numeric: 6 },
    ],
    originId: 'oxygean-cto',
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
      'News and OTT products built in a unified Next.js + React Native monorepo spanning mobile, TV and web, with scalable video hosting and live-streaming infrastructure for high-traffic broadcast events.',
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
      'Mission-critical security and asset-tracking platform. Built interactive geospatial features with Mapbox for real-time asset visualization and situational awareness, then led frontend delivery for Atlas V1.',
    stack: ['Mapbox', 'Geospatial'],
    metrics: [
      { id: 'criticality', label: 'CRITICALITY', value: 'Mission-critical', numeric: null },
      { id: 'domain', label: 'DOMAIN', value: 'Security · asset tracking', numeric: null },
    ],
    originId: 'track24-frontend-lead',
  },
  {
    id: 'hiitown-events',
    name: 'Hiitown Events',
    category: 'LIFESTYLE + EVENTS',
    tier: 'flagship',
    status: 'operational',
    date: null,
    period: { start: { year: 2022 }, end: null },
    description:
      'Digital-first lifestyle and events platform launched with React Native, Next.js and Supabase.',
    stack: ['React Native', 'Next.js', 'Supabase'],
    metrics: [
      { id: 'users', label: 'USERS', value: '5,000+', numeric: 5000 },
      { id: 'events', label: 'EVENTS', value: '100+', numeric: 100 },
      { id: 'providers', label: 'SERVICE PROVIDERS', value: '10', numeric: 10 },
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
      'Multi-tenant pnpm + Turborepo platform for branded partner apps sharing UI, auth, payments, content and backend services.',
    stack: ['pnpm', 'Turborepo', 'Multi-tenant'],
    metrics: [
      { id: 'shared', label: 'SHARED SERVICES', value: 'UI · auth · payments · content · backend', numeric: 5 },
    ],
    originId: 'hiitown-founding-engineer',
  },

  /* ── SELECTED BUILDS ──────────────────────────────────────────────────── */
  {
    id: 'trippa',
    name: 'Trippa',
    category: 'COMMERCE + LOGISTICS',
    tier: 'selected',
    status: 'shipped',
    date: { year: 2025, month: 8 },
    period: null,
    description:
      'Shopify/e-commerce integration into a delivery-orchestration layer that aggregates dispatch and fulfilment providers.',
    stack: ['Shopify', 'E-commerce', 'Delivery orchestration'],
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
      'Social Rewards Protocol built with OpenAI APIs and Algorand, including the Aura Index — a staking mechanism tied to content value and engagement signals.',
    stack: ['OpenAI APIs', 'Algorand', 'Staking'],
    metrics: [],
    originId: null,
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
      'Creator-focused microsite with a custom blog, interactive media components and a full SEO implementation.',
    stack: ['Custom blog', 'Interactive media', 'SEO'],
    metrics: [],
    originId: null,
  },

  /* ── EARLIER BUILDS ───────────────────────────────────────────────────── */
  {
    id: 'quickmed',
    name: 'QuickMed',
    category: 'POC LEAD',
    tier: 'earlier',
    status: 'prototype',
    date: { year: 2020, month: 4 },
    period: null,
    description:
      'Led a five-person team to deliver a functional healthcare web prototype in Budapest.',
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
