import { mdiSourceCommit } from '@mdi/js';

import {
  Box,
  Chip,
  Divider,
  HStack,
  Icon,
  Panel,
  StatusPill,
  Text,
  VStack,
} from '@/components/primitives';
import type { SystemBuild } from '@/data';

import { ArchitectureDiagram } from './ArchitectureDiagram';
import { getArchitecture } from './architecture';
import { STATUS_LABEL, STATUS_TONE, formatServiceHandle, formatSystemWindow } from './service';

export interface ServiceCardProps {
  system: SystemBuild;
  /** "v5.0.0 — Voizzit IndiaFirst", where the build has a parent engagement. */
  originLabel: string | null;
}

/**
 * A build presented as an entry in a service registry.
 *
 * Metrics are read straight off the data layer, which holds transcribed facts
 * only. The first metric gets the signal colour because it is the figure worth
 * reading first; the rest stay neutral so the accent keeps meaning something.
 */
export function ServiceCard({ system, originLabel }: ServiceCardProps) {
  const architecture = getArchitecture({ systemId: system.id });

  return (
    <Box as="li" id={system.id} className="scroll-mt-24">
      <Panel padding="none" tone="neutral">
        <Panel.Header className="flex-wrap gap-y-2">
          <VStack gap="xs" className="min-w-0">
            <Text variant="label" as="span" tone="faint" truncate>
              {formatServiceHandle({ system })}
            </Text>
            <Text variant="heading" as="h3" tone="ink" className="min-w-0">
              {system.name}
            </Text>
          </VStack>
          <HStack gap="sm" wrap justify="end">
            <Chip label={system.category} tone="neutral" uppercase />
            <StatusPill
              label={STATUS_LABEL[system.status]}
              tone={STATUS_TONE[system.status]}
              size="md"
            />
          </HStack>
        </Panel.Header>

        <Panel.Body padding="lg">
          <VStack gap="lg">
            <HStack gap="md" wrap>
              <Text variant="label" as="span" tone="muted" numeric>
                {formatSystemWindow({ system })}
              </Text>
              {originLabel === null ? null : (
                <>
                  <Divider orientation="vertical" />
                  <HStack gap="xs">
                    <Icon path={mdiSourceCommit} className="text-ink-faint text-sm" />
                    <Text variant="label" as="span" tone="muted">
                      {originLabel}
                    </Text>
                  </HStack>
                </>
              )}
            </HStack>

            <Text variant="body" as="p" tone="muted">
              {system.description}
            </Text>

            {system.metrics.length === 0 ? null : (
              <Box
                as="ul"
                className="border-line bg-line grid grid-cols-[repeat(auto-fit,minmax(11rem,1fr))] gap-px overflow-hidden rounded-panel border"
              >
                {system.metrics.map((metric, index) => (
                  <VStack
                    as="li"
                    key={metric.id}
                    gap="xs"
                    className="bg-surface-sunken px-4 py-3"
                  >
                    <Text variant="label" as="span" tone="faint">
                      {metric.label}
                    </Text>
                    <Text
                      variant={metric.numeric === null ? 'body' : 'readout'}
                      as="span"
                      tone={index === 0 && metric.numeric !== null ? 'signal' : 'ink'}
                      numeric
                    >
                      {metric.value}
                    </Text>
                  </VStack>
                ))}
              </Box>
            )}

            {architecture === null ? null : (
              <VStack gap="md">
                <HStack gap="md">
                  <Text variant="label" as="span" tone="faint" className="shrink-0">
                    Topology
                  </Text>
                  <Divider className="w-auto shrink grow" />
                </HStack>
                <ArchitectureDiagram architecture={architecture} systemName={system.name} />
              </VStack>
            )}

            <VStack gap="sm">
              <Divider />
              {system.stack.length === 0 ? (
                <Text variant="caption" as="p" tone="faint">
                  No technology named for this build in the source record.
                </Text>
              ) : (
                <HStack as="ul" gap="xs" wrap>
                  {system.stack.map((item) => (
                    <Chip key={item} as="li" label={item} tone="neutral" />
                  ))}
                </HStack>
              )}
            </VStack>
          </VStack>
        </Panel.Body>
      </Panel>
    </Box>
  );
}
