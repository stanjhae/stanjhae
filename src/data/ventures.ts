import type { Deployment } from './types';

/**
 * LEADERSHIP, VENTURES & ADVISORY.
 *
 * Same `Deployment` shape as primary experience so the deployments module can
 * render one merged timeline, distinguished by `kind`. These run concurrently
 * with salaried roles, so their release tags branch off the primary release
 * they overlap: Hiitown began during v3 (Track24 Frontend Team Lead), the
 * Wealthview engagement sat inside v5 (Voizzit IndiaFirst), OHMS sits inside
 * v6 (OXygean CTO).
 *
 * Hiitown is dated "2022 - Present" on the CV with no month, so its start
 * stamp carries year precision only. OHMS starts from the first commit on
 * the owned repo (July 2026).
 */
export const ventures: Deployment[] = [
  {
    id: 'ohms-founding',
    kind: 'venture',
    release: 'v6.1.0-venture',
    company: 'OHMS',
    role: 'Founding Engineer',
    employmentType: null,
    location: 'Dubai, UAE',
    start: { year: 2026, month: 7 },
    end: null,
    status: 'active',
    summary:
      'Building a verified-humans dating platform — three curated matches, no endless swiping.',
    highlights: [
      'Shipping web, mobile and admin on Expo, Next.js and a Fastify API on Cloud Run.',
      'Postgres via Supabase with Drizzle and tRPC; Stream Chat and Stripe on the product surface.',
    ],
    stack: ['Expo', 'Next.js', 'Fastify', 'tRPC', 'Drizzle', 'Supabase', 'Stream Chat', 'Stripe'],
    systemIds: ['ohms'],
  },
  {
    id: 'wealthview-cto-consultant',
    kind: 'advisory',
    release: 'v5.1.0-advisory',
    company: 'Wealthview Real Estate',
    role: 'CTO Consultant',
    employmentType: null,
    location: 'Dubai, UAE',
    start: { year: 2025, month: 1 },
    end: { year: 2025, month: 1 },
    status: 'shipped',
    summary:
      'Directed architecture for a scalable CRM and property-listings platform serving agencies and end clients.',
    highlights: [
      'Directed architecture for a scalable CRM and property-listings platform serving agencies and end clients.',
      'Established CI/CD, testing and security standards, and aligned engineering delivery with business milestones.',
    ],
    stack: ['Next.js', 'Cloudinary', 'CI/CD', 'Testing', 'Security'],
    systemIds: ['wealthview-web'],
  },
  {
    id: 'hiitown-founding-engineer',
    kind: 'venture',
    release: 'v3.1.0-venture',
    company: 'Hiitown',
    role: 'Founding Engineer',
    employmentType: null,
    location: 'Dubai, UAE',
    start: { year: 2022 },
    end: null,
    status: 'active',
    summary: 'Founded and built a digital-first events, logistics and white-label platform.',
    highlights: [
      'Launched Hiitown with React Native, Next.js and Supabase; grew early traction to 15,000+ tickets, 100+ events and 10 service providers.',
      'Ran last-mile logistics — rides, parcels and errands — with courier dispatch on Cloud Tasks and a multi-gateway wallet (Stripe, Paystack, ModemPay).',
      'Operated WhatsApp Cloud API for tickets and ops, and a multi-tenant Fastify factory for branded partner apps.',
    ],
    stack: [
      'React Native',
      'Next.js',
      'NativeWind',
      'Express',
      'Fastify',
      'Supabase',
      'Stripe',
      'WhatsApp Cloud API',
      'Cloud Run',
      'pnpm',
      'Turborepo',
    ],
    systemIds: ['hiitown-events', 'hiitown-logistics', 'hiitown-platform'],
  },
];
