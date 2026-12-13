import type { Deployment } from './types';

/**
 * LEADERSHIP, VENTURES & ADVISORY.
 *
 * Same `Deployment` shape as primary experience so the deployments module can
 * render one merged timeline, distinguished by `kind`. These run concurrently
 * with salaried roles, so their release tags branch off the primary release
 * they overlap: Hiitown began during v2 (Track24), the Wealthview engagement
 * sat inside v4 (Voizzit IndiaFirst), OHMS sits inside v5 (OXygean CTO).
 *
 * Hiitown is dated "2022 - Present" on the CV with no month, so its start
 * stamp carries year precision only. OHMS starts from the first commit on
 * the owned repo (July 2026).
 */
export const ventures: Deployment[] = [
  {
    id: 'ohms-founding',
    kind: 'venture',
    release: 'v5.1.0-venture',
    company: 'OHMS',
    role: 'Founding Engineer',
    employmentType: null,
    location: 'Dubai, UAE',
    start: { year: 2026, month: 7 },
    end: null,
    status: 'active',
    summary:
      'Building a verified-human dating product across mobile, web and admin.\n\nExpo + Next.js clients into a Fastify API on Cloud Run, with tRPC, Drizzle/Postgres via Supabase, Stream Chat and Stripe.',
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
    release: 'v4.1.0-advisory',
    company: 'Wealthview Real Estate',
    role: 'CTO Consultant',
    employmentType: null,
    location: 'Dubai, UAE',
    start: { year: 2025, month: 1 },
    end: { year: 2025, month: 1 },
    status: 'shipped',
    summary:
      'Directed architecture for a scalable CRM and property-listings platform.\n\nEstablished CI/CD, testing and security standards and translated business milestones into an executable technical delivery plan.',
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
    release: 'v2.1.0-venture',
    company: 'Hiitown',
    role: 'Founding Engineer',
    employmentType: null,
    location: 'Remote / UAE, The Gambia & Liberia',
    start: { year: 2022 },
    end: null,
    status: 'active',
    summary:
      'Founded Hiitown, now in The Gambia and Liberia. Built ticketing, logistics and white-label products and delivered more than 15,000 tickets across over 100 events.',
    highlights: [
      'Built ticketing and commerce flows across React Native, Next.js, Express/MongoDB and Cloud Run, including QR check-in, Apple Wallet passes, WhatsApp ticket delivery and Stripe/Paystack/ModemPay checkout.',
      'Built last-mile dispatch with Cloud Tasks and a multi-tenant Fastify platform on Cloud Run for independently branded partner apps, sharing auth, payments, content and backend services.',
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
