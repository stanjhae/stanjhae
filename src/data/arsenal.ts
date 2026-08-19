import {
  mdiChip,
  mdiHexagonOutline,
  mdiRocketLaunchOutline,
  mdiServerNetwork,
  mdiToolboxOutline,
  mdiViewDashboardOutline,
} from '@mdi/js';

import type {
  AiAugmentationBlock,
  ArsenalCategory,
  CapabilityBlock,
  CoreStrength,
} from './types';

/** TECHNICAL ARSENAL — CV groupings, completed from owned source repos. */
export const arsenalCategories: ArsenalCategory[] = [
  {
    id: 'product',
    label: 'PRODUCT',
    code: 'PR',
    iconPath: mdiViewDashboardOutline,
    items: [
      'React',
      'React Native',
      'Next.js',
      'Expo',
      'TypeScript',
      'UX delivery',
      'NativeWind',
      'React Native Web',
      'Remix',
      'Vite',
      'Radix UI',
      'React Hook Form',
      'Zod',
      'TanStack Query',
    ],
  },
  {
    id: 'backend',
    label: 'BACKEND',
    code: 'BE',
    iconPath: mdiServerNetwork,
    items: [
      'Node.js',
      'Express',
      'Fastify',
      'NestJS',
      'REST',
      'MongoDB',
      'Supabase',
      'Redis',
      'tRPC',
      'Drizzle',
      'Prisma',
      'TypeORM',
      'PostgreSQL',
      'Stripe',
      'Paystack',
      'Bull',
      'WhatsApp Cloud API',
    ],
  },
  {
    id: 'platform',
    label: 'PLATFORM',
    code: 'PL',
    iconPath: mdiToolboxOutline,
    items: [
      'GCP',
      'Docker',
      'GitHub Actions',
      'Turborepo',
      'pnpm',
      'CI/CD',
      'Playwright',
      'Sentry',
      'Firebase',
      'Cloud Run',
      'Cloud Tasks',
      'Cloudflare',
      'Cloudinary',
      'Fastlane',
      'Shopify',
      'AWS EKS',
      'Helm',
    ],
  },
  {
    id: 'emerging',
    label: 'EMERGING',
    code: 'EM',
    iconPath: mdiChip,
    items: [
      'OpenAI APIs',
      'Solidity',
      'Safe',
      'Viem',
      'Wagmi',
      'Foundry',
      'Algorand',
      'Ethers.js',
      'Privy',
      'Stream Chat',
      'Apple Wallet',
      'MoonPay',
      'Unity',
      'Python',
    ],
  },
];

/** CORE STRENGTHS — label and description verbatim from the CV. */
export const coreStrengths: CoreStrength[] = [
  {
    id: 'architecture',
    label: 'ARCHITECTURE',
    description: 'Consumer platforms, APIs, monorepos, offline-first systems',
    iconPath: mdiHexagonOutline,
  },
  {
    id: 'leadership',
    label: 'LEADERSHIP',
    description: 'Roadmaps, teams, delivery, reviews, cross-functional execution',
    iconPath: mdiViewDashboardOutline,
  },
  {
    id: 'zero-to-one',
    label: '0→1 PRODUCT',
    description: 'Ambiguity to production across consumer and business products',
    iconPath: mdiRocketLaunchOutline,
  },
  {
    id: 'ai-web3',
    label: 'AI + WEB3',
    description: 'OpenAI APIs, AI-native delivery, Solidity, Safe and wallet systems',
    iconPath: mdiChip,
  },
];

export const leadershipAndDelivery: CapabilityBlock = {
  id: 'leadership-delivery',
  label: 'LEADERSHIP & DELIVERY',
  items: [
    'Technical strategy',
    'Roadmap ownership',
    'Cross-functional alignment',
    'Hiring & onboarding',
    'Outsourced engineering',
    'Scrum & Kanban',
  ],
};

export const aiAugmentedEngineering: AiAugmentationBlock = {
  id: 'ai-augmented-engineering',
  label: 'AI-AUGMENTED ENGINEERING',
  summary:
    'Daily use of Cursor, ChatGPT, Claude, Bolt.new and v0.dev for design, implementation, review and documentation.',
  tools: ['Cursor', 'ChatGPT', 'Claude', 'Bolt.new', 'v0.dev'],
  distinction: 'Cursor top 2% globally in 2025.',
};

/** Total distinct technologies across the four categories — used by the boot sequence. */
export const ARSENAL_ITEM_COUNT = arsenalCategories.reduce(
  (total, category) => total + category.items.length,
  0,
);
