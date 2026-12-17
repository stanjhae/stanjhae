import type { Deployment, MonthStamp } from './types';
import { ventures } from './ventures';

/**
 * PRIMARY EXPERIENCE, reverse-chronological.
 *
 * Release tags follow the chronology rather than the display order: the
 * earliest role is v1.0.0 and each subsequent primary role takes the next major
 * version, so the deployments module can read top-to-bottom as a descending
 * release history. Concurrent ventures and advisory work branch off the primary
 * release they overlap — see `ventures.ts`.
 */
export const deployments: Deployment[] = [
  {
    id: 'oxygean-cto',
    kind: 'primary',
    release: 'v5.0.0',
    company: 'OXygean',
    role: 'Chief Technology Officer',
    employmentType: 'Full-time',
    location: 'Dubai, UAE',
    start: { year: 2025, month: 12 },
    end: { year: 2026, month: 12, day: 1 },
    status: 'shipped',
    summary:
      'Led the engineering team behind a consumer platform where people complete tasks and earn digital rewards.',
    highlights: [
      'Connected the React Native app to NestJS APIs, background workers and Solidity contracts so users could move from identity checks to wallet activation and rewards.',
      'Worked with product, compliance and external partners to deliver integrations. Reviewed code, debugged production issues and coordinated releases across AWS EKS and the mobile stores.',
    ],
    stack: [
      'Solidity',
      'Safe',
      'Foundry',
      'NestJS',
      'React Native',
      'Realm',
      'Fastlane',
      'AWS EKS',
      'Privy',
    ],
    systemIds: ['oxygean-platform'],
  },
  {
    id: 'voizzit-technical-lead',
    kind: 'primary',
    release: 'v4.0.0',
    company: 'Voizzit IndiaFirst',
    role: 'Technical Lead',
    employmentType: null,
    location: 'Dubai, UAE',
    start: { year: 2024, month: 3 },
    end: { year: 2025, month: 12 },
    status: 'shipped',
    summary: null,
    highlights: [
      'Helped our team keep TeachBuddy’s crash rate below 2% across 500,000+ active Android TV devices. Adapted analytics for unreliable connections.',
      'Brought IndiaFirstNews and IndiaFirst OTT into a shared Next.js and React Native codebase. Automated builds and releases with Turborepo and CI/CD to reduce repeated work across TV, mobile and web.',
    ],
    stack: ['Next.js', 'React Native', 'Android TV', 'Turborepo', 'CI/CD'],
    systemIds: ['teachbuddy', 'indiafirst'],
  },
  {
    id: 'cashew-senior-frontend',
    kind: 'primary',
    release: 'v3.0.0',
    company: 'Cashew Payments',
    role: 'Senior Frontend Engineer',
    employmentType: null,
    location: 'Dubai, UAE',
    start: { year: 2023, month: 1 },
    end: { year: 2024, month: 3 },
    status: 'shipped',
    summary: null,
    highlights: [
      'Designed frontend architecture for instalment checkout and a merchant CMS alongside product, design and engineering colleagues.',
      'Led the adoption of automated tests and continuous delivery so the team could catch regressions before release. Mentored engineers through code reviews.',
    ],
    stack: ['CI/CD', 'Test automation'],
    systemIds: ['cashew-bnpl'],
  },
  {
    id: 'track24-frontend-lead',
    kind: 'primary',
    release: 'v2.0.0',
    company: 'Track24',
    role: 'Frontend Team Lead / Software Developer',
    employmentType: null,
    location: 'Dubai, UAE',
    start: { year: 2021, month: 3 },
    end: { year: 2023, month: 1 },
    status: 'shipped',
    summary: null,
    highlights: [
      'Built Mapbox views and dashboards for AtlasNXT that let operators follow assets in real time.',
      'Progressed from developer to frontend lead for Atlas V1. Led planning and code reviews and introduced test-driven practices into the team’s delivery process.',
    ],
    stack: ['Mapbox', 'TDD', 'CI/CD'],
    systemIds: ['atlas'],
  },
  {
    id: 'the-it-solutions-developer',
    kind: 'primary',
    release: 'v1.0.0',
    company: 'The IT Solutions',
    role: 'Software Developer',
    employmentType: null,
    location: 'Debrecen, Hungary',
    start: { year: 2019, month: 6 },
    end: { year: 2021, month: 3 },
    status: 'shipped',
    summary: null,
    highlights: [
      'Worked with an international team to help a Dutch energy client explore operational data. Combined Mapbox and DeckGL maps with Highcharts in a React and TypeScript application.',
    ],
    stack: ['React', 'Next.js', 'TypeScript', 'Mapbox', 'DeckGL', 'HighchartsJS'],
    systemIds: [],
  },
];

/** Sort key: months since year zero, so year-precision stamps land in January. */
function startKey({ stamp }: { stamp: MonthStamp }): number {
  return stamp.year * 12 + ((stamp.month ?? 1) - 1);
}

function isActivePrimary({ deployment }: { deployment: Deployment }): boolean {
  return deployment.kind === 'primary' && deployment.status === 'active';
}

/** Pin active employment first, then show concurrent work in date order. */
export function sortCareerLedger({
  deployments: entries,
}: {
  deployments: readonly Deployment[];
}): Deployment[] {
  const pinned = entries
    .filter((deployment) => isActivePrimary({ deployment }))
    .sort((a, b) => startKey({ stamp: b.start }) - startKey({ stamp: a.start }));
  const rest = entries
    .filter((deployment) => !isActivePrimary({ deployment }))
    .sort((a, b) => startKey({ stamp: b.start }) - startKey({ stamp: a.start }));
  return [...pinned, ...rest];
}

/**
 * Primary roles plus ventures and advisory work, merged by newest start date.
 * The career ledger reorders this through `sortCareerLedger` so the active
 * primary stays on top; the spine places primaries newest-first by start date.
 */
export const allDeployments: Deployment[] = [...deployments, ...ventures].sort(
  (a, b) => startKey({ stamp: b.start }) - startKey({ stamp: a.start }),
);

export function getDeployment({ id }: { id: string }): Deployment | undefined {
  return allDeployments.find((deployment) => deployment.id === id);
}

export const DEPLOYMENT_COUNT = allDeployments.length;
