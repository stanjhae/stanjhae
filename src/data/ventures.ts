import type { Deployment } from './types';

/**
 * LEADERSHIP, VENTURES & ADVISORY.
 *
 * Same `Deployment` shape as primary experience so the deployments module can
 * render one merged timeline, distinguished by `kind`. These run concurrently
 * with salaried roles, so their release tags branch off the primary release
 * they overlap: Hiitown began during v3 (Track24 Frontend Team Lead), the
 * Wealthview engagement sat inside v5 (Voizzit IndiaFirst).
 *
 * Hiitown is dated "2022 - Present" on the CV with no month, so its start
 * stamp carries year precision only.
 */
export const ventures: Deployment[] = [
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
    stack: ['CI/CD', 'Testing', 'Security'],
    systemIds: [],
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
    summary: 'Founded and built a digital-first lifestyle and events platform.',
    highlights: [
      'Launched Hiitown Events with React Native, Next.js and Supabase; grew early traction to 5,000+ users, 100+ events and 10 service providers.',
      'Designed a multi-tenant pnpm + Turborepo platform for branded partner apps sharing UI, auth, payments, content and backend services.',
    ],
    stack: ['React Native', 'Next.js', 'Supabase', 'pnpm', 'Turborepo'],
    systemIds: ['hiitown-events', 'hiitown-platform'],
  },
];
