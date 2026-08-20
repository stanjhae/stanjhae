import {
  mdiAccountSearch,
  mdiChip,
  mdiCodeTags,
  mdiHexagonOutline,
  mdiLinkVariant,
  mdiRocketLaunchOutline,
  mdiServerNetwork,
  mdiToolboxOutline,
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
    id: 'languages',
    label: 'LANGUAGES + CLIENT',
    code: 'LC',
    iconPath: mdiCodeTags,
    items: [
      'Python',
      'TypeScript',
      'JavaScript',
      'React',
      'React Native',
      'Next.js',
      'Expo',
      'NativeWind',
      'Remix',
      'Mapbox',
      'DeckGL',
      'HighchartsJS',
      'Android TV',
      'Unity',
    ],
  },
  {
    id: 'backend',
    label: 'BACKEND + DATA',
    code: 'BE',
    iconPath: mdiServerNetwork,
    items: [
      'Node.js',
      'Express',
      'Fastify',
      'NestJS',
      'REST',
      'tRPC',
      'MongoDB',
      'PostgreSQL',
      'Supabase',
      'Redis',
      'Drizzle',
      'Prisma',
      'Bull',
      'Realm',
    ],
  },
  {
    id: 'ai',
    label: 'AI + ML',
    code: 'AI',
    iconPath: mdiChip,
    items: [
      'PyTorch',
      'Hugging Face Transformers',
      'OpenAI APIs',
      'Multi-task classification',
      'Model prototyping',
      'LLM product integration',
      'Cursor',
      'Claude',
      'ChatGPT',
    ],
  },
  {
    id: 'platform',
    label: 'PLATFORM + INTEGRATIONS',
    code: 'PL',
    iconPath: mdiToolboxOutline,
    items: [
      'Cloud Run',
      'AWS EKS',
      'Docker',
      'Cloud Tasks',
      'CI/CD',
      'Fastlane',
      'Stripe',
      'Paystack',
      'WhatsApp Cloud API',
      'Stream Chat',
      'Shopify',
      'WooCommerce',
      'Turborepo',
      'pnpm',
      'Cloudflare',
      'Cloudinary',
      'Apple Wallet',
      'ModemPay',
      'Solidity',
      'Safe',
      'Foundry',
      'Algorand',
      'Privy',
      'MoonPay',
      'TDD',
      'Test automation',
    ],
  },
];

/** CORE STRENGTHS — FDE themes from the CV's forward-deployed delivery line. */
export const coreStrengths: CoreStrength[] = [
  {
    id: 'discovery',
    label: 'DISCOVERY',
    description: 'Stakeholder conversations and ambiguous requirements, turned into a brief',
    iconPath: mdiAccountSearch,
  },
  {
    id: 'design',
    label: 'SOLUTION DESIGN',
    description: 'Solution design and rapid prototypes that can ship',
    iconPath: mdiHexagonOutline,
  },
  {
    id: 'integrations',
    label: 'INTEGRATIONS',
    description: 'API and third-party integrations, including the debugging',
    iconPath: mdiLinkVariant,
  },
  {
    id: 'ownership',
    label: 'PRODUCTION OWNERSHIP',
    description: 'From discovery to production, still on the hook after it ships',
    iconPath: mdiRocketLaunchOutline,
  },
];

export const leadershipAndDelivery: CapabilityBlock = {
  id: 'forward-deployed-delivery',
  label: 'FORWARD-DEPLOYED DELIVERY',
  items: [
    'Stakeholder discovery',
    'Ambiguous requirements',
    'Solution design',
    'Rapid prototypes',
    'API & third-party integrations',
    'Integration debugging',
    'Production ownership',
  ],
};

export const aiAugmentedEngineering: AiAugmentationBlock = {
  id: 'ai-augmented-engineering',
  label: 'AI-AUGMENTED ENGINEERING',
  summary:
    'OpenAI API delivery, Python/PyTorch + Hugging Face model prototyping, and daily use of Cursor, ChatGPT and Claude across prototyping, implementation, debugging, review and documentation.',
  tools: ['Cursor', 'ChatGPT', 'Claude', 'OpenAI APIs', 'PyTorch', 'Hugging Face'],
  distinction: 'Cursor top 2% globally in 2025.',
};

/** Total distinct technologies across the four categories — used by the boot sequence. */
export const ARSENAL_ITEM_COUNT = arsenalCategories.reduce(
  (total, category) => total + category.items.length,
  0,
);
