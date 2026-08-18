import { mdiInformationOutline } from '@mdi/js';
import type { Metadata } from 'next';

import { Box, Divider, HStack, Icon, Panel, Text, VStack } from '@/components/primitives';
import { ServiceBriefGrid } from '@/components/systems/ServiceBrief';
import { ServiceCard } from '@/components/systems/ServiceCard';
import { ServiceIndex } from '@/components/systems/ServiceIndex';
import { TierHeading } from '@/components/systems/TierHeading';
import { getDeployment, getModule, systems, systemsByTier } from '@/data';
import { moduleMetadata } from '@/lib/module-metadata';

const moduleRoute = getModule({ id: 'systems' });

export const metadata: Metadata = moduleMetadata({ id: 'systems' });

/** "v5.0.0 — Voizzit IndiaFirst", or null where the build stands alone. */
function resolveOriginLabel({ originId }: { originId: string | null }): string | null {
  if (originId === null) return null;
  const deployment = getDeployment({ id: originId });
  if (deployment === undefined) return null;
  return `${deployment.release} — ${deployment.company}`;
}

export default function SystemsPage() {
  const operationalCount = systems.filter((system) => system.status === 'operational').length;

  const counters = [
    { label: 'Services', value: `${systems.length}` },
    { label: 'Platforms', value: `${systemsByTier.flagship.length}` },
    { label: 'Selected', value: `${systemsByTier.selected.length}` },
    { label: 'Earlier', value: `${systemsByTier.earlier.length}` },
    { label: 'Still running', value: `${operationalCount}` },
  ];

  return (
    <VStack as="section" gap="2xl" aria-labelledby="systems-title">
      <VStack gap="lg">
        <HStack gap="md" wrap>
          <Text variant="label" as="span" tone="faint" numeric>
            {`CH ${moduleRoute.channel} / ${moduleRoute.code}`}
          </Text>
          <Divider className="hidden max-w-24 sm:block" />
          <Text variant="label" as="span" tone="faint">
            Builds as a service registry
          </Text>
        </HStack>

        <Text variant="display" as="h1" id="systems-title" tone="ink">
          Service registry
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

        <Panel tone="neutral" padding="md" elevation="sunken">
          <HStack gap="sm" align="start">
            <Icon path={mdiInformationOutline} className="text-ink-faint mt-0.5 text-base" />
            <Text variant="caption" as="p" tone="muted">
              Every figure below is transcribed from the source CV. Nothing here is polling a live
              service, so there are no uptime percentages and no latency readouts. Status describes
              whether a system is still running, not an SLA.
            </Text>
          </HStack>
        </Panel>
      </VStack>

      <ServiceIndex systems={systems} />

      <VStack gap="lg">
        <TierHeading tier="flagship" count={systemsByTier.flagship.length} />

        <VStack as="ul" gap="xl">
          {systemsByTier.flagship.map((system) => (
            <ServiceCard
              key={system.id}
              system={system}
              originLabel={resolveOriginLabel({ originId: system.originId })}
            />
          ))}
        </VStack>
      </VStack>

      <VStack gap="lg">
        <TierHeading tier="selected" count={systemsByTier.selected.length} />

        <VStack as="ul" gap="xl">
          {systemsByTier.selected.map((system) => (
            <ServiceCard
              key={system.id}
              system={system}
              originLabel={resolveOriginLabel({ originId: system.originId })}
            />
          ))}
        </VStack>
      </VStack>

      <VStack gap="lg">
        <TierHeading tier="earlier" count={systemsByTier.earlier.length} />
        <ServiceBriefGrid systems={systemsByTier.earlier} />
      </VStack>
    </VStack>
  );
}
