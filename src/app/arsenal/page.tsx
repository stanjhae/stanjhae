import type { Metadata } from 'next';

import { AiAugmentationPanel } from '@/components/arsenal/AiAugmentationPanel';
import {
  CapabilityLegend,
  CapabilityMatrix,
} from '@/components/arsenal/CapabilityMatrix';
import { ARSENAL_COVERAGE } from '@/components/arsenal/citations';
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
  const counters = [
    { label: 'Categories', value: `${arsenalCategories.length}` },
    { label: 'Technologies', value: `${ARSENAL_COVERAGE.listed}` },
    { label: 'Cited in record', value: `${ARSENAL_COVERAGE.cited}` },
    { label: 'Core strengths', value: `${coreStrengths.length}` },
  ];

  return (
    <VStack as="section" gap="2xl" aria-labelledby="arsenal-title">
      <VStack gap="lg">
        <HStack gap="md" wrap>
          <Text variant="label" as="span" tone="faint" numeric>
            {`CH ${moduleRoute.channel} / ${moduleRoute.code}`}
          </Text>
          <Divider className="hidden max-w-24 sm:block" />
          <Text variant="label" as="span" tone="faint">
            Capability, unranked and corroborated
          </Text>
        </HStack>

        <Text variant="display" as="h1" id="arsenal-title" tone="ink">
          Capability matrix
        </Text>

        <Text variant="lead" as="p" tone="muted" balance className="max-w-2xl">
          {moduleRoute.description}
        </Text>

        <Box
          as="ul"
          className="border-line bg-line flex flex-wrap gap-px overflow-hidden rounded-panel border"
        >
          {counters.map((counter) => (
            <VStack
              as="li"
              key={counter.label}
              gap="xs"
              className="bg-surface-raised grow basis-36 px-4 py-3"
            >
              <Text variant="label" as="span" tone="faint">
                {counter.label}
              </Text>
              <Text variant="readout" as="span" tone="ink" numeric>
                {counter.value}
              </Text>
            </VStack>
          ))}
        </Box>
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
    </VStack>
  );
}
