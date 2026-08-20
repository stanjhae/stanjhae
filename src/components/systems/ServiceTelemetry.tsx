import { mdiSourceCommit } from '@mdi/js';

import {
  Box,
  Chip,
  Divider,
  HStack,
  Icon,
  Scanline,
  Text,
  VStack,
} from '@/components/primitives';
import { Prose } from '@/components/prose/Prose';
import type { SystemBuild } from '@/data';
import { splitProse } from '@/lib/prose';

import { ArchitectureDiagram } from './ArchitectureDiagram';
import { getArchitecture } from './architecture';
import { formatSystemWindow } from './service';

export interface ServiceTelemetryProps {
  system: SystemBuild;
  /** "v4.0.0 — Voizzit IndiaFirst", where the build has a parent engagement. */
  originLabel: string | null;
}

/**
 * The drawer that comes up when a registry row locks.
 *
 * Same facts as the old full card — description, metrics, topology, stack,
 * origin — framed as a channel coming onto the scope rather than a second
 * copy of the same panel.
 */
export function ServiceTelemetry({ system, originLabel }: ServiceTelemetryProps) {
  const architecture = getArchitecture({ systemId: system.id });

  return (
    <Box className="relative">
      <Scanline variant="scanlines" intensity="subtle" />

      <VStack gap="lg" className="px-4 py-4 md:px-5">
        <HStack gap="md" justify="between" wrap>
          <HStack gap="sm">
            <Box
              aria-hidden
              className="h-3 w-1.5 bg-signal motion-safe:hud-caret"
            />
            <Text variant="label" as="span" tone="signal">
              {system.name}
            </Text>
          </HStack>

          <HStack gap="md" wrap>
            <Text variant="meta" as="span" tone="muted" numeric>
              {formatSystemWindow({ system })}
            </Text>
            {originLabel === null ? null : (
              <>
                <Divider orientation="vertical" />
                <HStack gap="xs">
                  <Icon path={mdiSourceCommit} className="text-ink-faint text-sm" />
                  <Text variant="meta" as="span" tone="muted">
                    {originLabel}
                  </Text>
                </HStack>
              </>
            )}
          </HStack>
        </HStack>

        <Prose paragraphs={splitProse({ text: system.description })} />

        {system.metrics.length === 0 ? null : (
          <Box
            as="ul"
            className="border-line bg-line grid grid-cols-[repeat(auto-fit,minmax(11rem,1fr))] gap-px overflow-hidden rounded-panel border"
          >
            {system.metrics.map((metric, index) => (
              <VStack as="li" key={metric.id} gap="xs" className="bg-surface-sunken px-4 py-3">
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

        {system.stack.length === 0 ? null : (
          <VStack gap="sm">
            <Divider />
            <HStack as="ul" gap="xs" wrap>
              {system.stack.map((item) => (
                <Chip key={item} as="li" label={item} tone="neutral" />
              ))}
            </HStack>
          </VStack>
        )}
      </VStack>
    </Box>
  );
}
