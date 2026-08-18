import { Box, Chip, HStack, Panel, StatusPill, Text, VStack } from '@/components/primitives';
import type { SystemBuild } from '@/data';

import { STATUS_LABEL, STATUS_TONE, formatServiceHandle, formatSystemWindow } from './service';

export interface ServiceBriefProps {
  system: SystemBuild;
}

/**
 * Compact registry entry for the earlier tier.
 *
 * The CV gives these builds a sentence each, so they get a card sized to a
 * sentence rather than a full service panel padded out to match.
 */
export function ServiceBrief({ system }: ServiceBriefProps) {
  return (
    <Panel as="li" padding="lg" id={system.id} className="h-full scroll-mt-24">
      <VStack gap="md" className="h-full">
        <HStack gap="sm" justify="between" align="start">
          <VStack gap="xs" className="min-w-0">
            <Text variant="label" as="span" tone="faint" truncate>
              {formatServiceHandle({ system })}
            </Text>
            <Text variant="heading" as="h3" tone="ink">
              {system.name}
            </Text>
          </VStack>
          <StatusPill
            label={STATUS_LABEL[system.status]}
            tone={STATUS_TONE[system.status]}
          />
        </HStack>

        <HStack gap="md" wrap>
          <Text variant="label" as="span" tone="muted">
            {system.category}
          </Text>
          <Text variant="label" as="span" tone="faint" numeric>
            {formatSystemWindow({ system })}
          </Text>
        </HStack>

        <Text variant="caption" as="p" tone="muted" className="grow">
          {system.description}
        </Text>

        {system.metrics.length === 0 && system.stack.length === 0 ? null : (
          <HStack as="ul" gap="xs" wrap>
            {system.metrics.map((metric) => (
              <Chip
                key={metric.id}
                as="li"
                label={`${metric.label}: ${metric.value}`}
                tone="neutral"
                variant="solid"
              />
            ))}
            {system.stack.map((item) => (
              <Chip key={item} as="li" label={item} tone="neutral" />
            ))}
          </HStack>
        )}
      </VStack>
    </Panel>
  );
}

export interface ServiceBriefGridProps {
  systems: SystemBuild[];
}

export function ServiceBriefGrid({ systems }: ServiceBriefGridProps) {
  return (
    <Box as="ul" className="grid grid-cols-1 gap-4 md:grid-cols-3">
      {systems.map((system) => (
        <ServiceBrief key={system.id} system={system} />
      ))}
    </Box>
  );
}
