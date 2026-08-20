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
    end: null,
    status: 'active',
    summary:
      'Lead technology strategy and hands-on execution for a consumer platform serving approximately 400,000 monthly active users.\n\nCoverage across mobile, backend APIs, platform infrastructure and Web3.',
    highlights: [
      'Own architecture across React Native + encrypted Realm, NestJS APIs, Bull workers, MongoDB/Redis, wallet flows and upgradeable Solidity contracts.',
      'Run the production delivery path across AWS EKS backend workloads and Fastlane releases to TestFlight, Google Play and Huawei.',
      'Translate product, GTM, compliance, security and partner requirements into deployable technical solutions; coordinate six active third-party partnerships and integrations.',
      'Lead engineering operations end-to-end across roadmap, technical reviews, engineer onboarding, outsourced teams and production delivery while remaining hands-on in implementation and debugging.',
    ],
    stack: ['Solidity', 'Safe', 'Foundry', 'NestJS', 'React Native', 'Realm', 'Fastlane', 'AWS EKS', 'Privy'],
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
    end: { year: 2025, month: 11 },
    status: 'shipped',
    summary: null,
    highlights: [
      'Scaled TeachBuddy (Android TV) to 500,000+ active devices with a sub-2% crash rate, using offline-first sync, local encryption and low-connectivity-optimized analytics.',
      'Built IndiaFirstNews and IndiaFirst OTT in a unified Next.js + React Native monorepo, spanning mobile, TV and web.',
      'Delivered scalable video hosting and live-streaming infrastructure for high-traffic broadcast events.',
      'Introduced Turborepo and automated CI/CD workflows, reducing cross-platform release effort and accelerating time-to-market.',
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
    end: { year: 2024, month: 2 },
    status: 'shipped',
    summary: null,
    highlights: [
      'Architected and shipped core BNPL experiences and a merchant-facing CMS used daily by thousands of customers, partnering with product and design on conversion-critical journeys.',
      'Led test automation and CI/CD adoption, reducing rollback risk and improving release confidence across frontend delivery.',
      'Mentored engineers and contributed to architecture, code quality and cross-functional delivery standards.',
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
      'Progressed from Software Developer to Frontend Team Lead on AtlasNXT / Atlas V1, a mission-critical security and asset-tracking platform; built geospatial workflows, dashboards and enterprise features.',
      'Led planning, code reviews and delivery; strengthened TDD/CI/CD practices and contributed to hiring, onboarding and team process design.',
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
      'Built data-rich interfaces for a Dutch energy-sector client, including interactive geospatial maps and operational chart visualizations.',
      'Delivered with React, Next.js, TypeScript, Mapbox + DeckGL and HighchartsJS in an international Agile team.',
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

/**
 * Recruiter scan order for the career ledger.
 *
 * Pin the active salaried role first (the homepage lead), then the rest by
 * newest start date. Ventures stay in that remaining sequence so they read as
 * concurrent branches, not as a replacement for the primary line.
 */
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

/** Count used by the boot sequence and the deployments module header. */
export const DEPLOYMENT_COUNT = allDeployments.length;
