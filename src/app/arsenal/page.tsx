import type { Metadata } from 'next';

import { AiAugmentationPanel } from '@/components/arsenal/AiAugmentationPanel';
import {
  CapabilityLegend,
  CapabilityMatrix,
} from '@/components/arsenal/CapabilityMatrix';
import { CitationScope } from '@/components/arsenal/CitationScope';
import { CoreStrengthGrid } from '@/components/arsenal/CoreStrengthGrid';
import { EducationPanel } from '@/components/arsenal/EducationPanel';
import { LeadershipPanel } from '@/components/arsenal/LeadershipPanel';
import { SectionRule } from '@/components/arsenal/SectionRule';
import { Box, Divider, HStack, Text, VStack } from '@/components/primitives';
import {
  aiAugmentedEngineering,
  arsenalCategories,
  coreStrengths,
  education,
  getModule,
  leadershipAndDelivery,
} from '@/data';
import { moduleMetadata } from '@/lib/module-metadata';

const moduleRoute = getModule({ id: 'arsenal' });

export const metadata: Metadata = moduleMetadata({ id: 'arsenal' });

export default function ArsenalPage() {
  return (
    <VStack as="section" gap="2xl" aria-labelledby="arsenal-title">
      <VStack gap="lg">
        <HStack gap="md" wrap>
          <Text variant="label" as="span" tone="faint" numeric>
            {`CH ${moduleRoute.channel} / ${moduleRoute.code}`}
          </Text>
          <Divider className="hidden max-w-24 sm:block" />
          <Text variant="label" as="span" tone="faint">
            {moduleRoute.plainLabel}
          </Text>
        </HStack>

        <Text variant="display" as="h1" id="arsenal-title" tone="ink">
          {moduleRoute.plainLabel}
        </Text>

        <Text variant="lead" as="p" tone="muted" balance className="max-w-2xl">
          {moduleRoute.description}
        </Text>
      </VStack>

      <VStack gap="lg">
        <SectionRule label="Core strengths" />
        <CoreStrengthGrid strengths={coreStrengths} />
      </VStack>

      <VStack gap="lg">
        <SectionRule label="Technical arsenal" />
        <CapabilityMatrix categories={arsenalCategories} />
        <CapabilityLegend />
      </VStack>

      <VStack gap="lg">
        <SectionRule label="Practice" />
        <AiAugmentationPanel block={aiAugmentedEngineering} />
        <Box className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <LeadershipPanel block={leadershipAndDelivery} />
          <EducationPanel entries={education} />
        </Box>
      </VStack>

      <CitationScope categories={arsenalCategories} />
    </VStack>
  );
}
