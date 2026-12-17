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

import type { AiAugmentationBlock, ArsenalCategory, CapabilityBlock, CoreStrength } from './types';

/** TECHNICAL ARSENAL — CV groupings, completed from owned source repos. */
export const arsenalCategories: ArsenalCategory[] = [
  {
    id: 'languages',
    label: 'Languages',
    code: 'LG',
    iconPath: mdiCodeTags,
    items: ['TypeScript', 'JavaScript', 'Python'],
  },
  {
    id: 'frontend',
    label: 'Frontend',
    code: 'FE',
    iconPath: mdiCodeTags,
    items: ['React', 'Next.js', 'React Native'],
  },
  {
    id: 'backend',
    label: 'Backend',
    code: 'BE',
    iconPath: mdiServerNetwork,
    items: ['Node.js', 'NestJS', 'Fastify', 'REST APIs'],
  },
  {
    id: 'data',
    label: 'Data',
    code: 'DB',
    iconPath: mdiServerNetwork,
    items: ['PostgreSQL', 'MongoDB', 'Redis'],
  },
  {
    id: 'platform',
    label: 'Infrastructure',
    code: 'PL',
    iconPath: mdiToolboxOutline,
    items: ['AWS EKS', 'Google Cloud Run', 'Docker', 'Kubernetes', 'CI/CD'],
  },
  {
    id: 'ai',
    label: 'AI',
    code: 'AI',
    iconPath: mdiChip,
    items: ['LLM integrations', 'Transformers', 'Model prototyping with PyTorch'],
  },
  {
    id: 'blockchain',
    label: 'Blockchain',
    code: 'BC',
    iconPath: mdiLinkVariant,
    items: ['Solidity', 'Wallet infrastructure', 'Smart contracts on Base'],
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
    'OpenAI API delivery, Python/PyTorch + Hugging Face model prototyping.\n\nDaily use of Cursor, ChatGPT and Claude across prototyping, implementation, debugging, review and documentation.',
  tools: ['Cursor', 'ChatGPT', 'Claude', 'OpenAI APIs', 'PyTorch', 'Hugging Face'],
  distinction: 'Cursor top 2% globally in 2025.',
};

/** Total distinct technologies across the categories — used by the boot sequence. */
export const ARSENAL_ITEM_COUNT = arsenalCategories.reduce(
  (total, category) => total + category.items.length,
  0,
);
