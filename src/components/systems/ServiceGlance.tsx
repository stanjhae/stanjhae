import { Box, Chip, HStack, StatusPill, Text, VStack } from '@/components/primitives';
import type { SystemBuild } from '@/data';

import {
  STATUS_LABEL,
  STATUS_TONE,
  formatGlanceLine,
  formatServiceName,
  getGlanceMetrics,
  getGlanceStack,
} from './service';

export interface ServiceGlanceProps {
  system: SystemBuild;
}

/**
 * One rack card — name, a quiet category/window line, stack chips, then a figure.
 *
 * Colour that depends on lock state is expressed through `group-data-[locked]`
 * so this file can stay a server component.
 */
export function ServiceGlance({ system }: ServiceGlanceProps) {
  const figures = getGlanceMetrics({ system });
  const stack = getGlanceStack({ system, limit: 3 });
  const isLive = system.status === 'operational';
  const first = figures[0] ?? null;
  const second = figures[1] ?? null;

  return (
    <VStack gap="md" className="min-w-0 grow">
      <VStack gap="sm" className="min-w-0">
        <Text
          variant="name"
          as="h3"
          tone="ink"
          id={`service-label-${system.id}`}
          className="min-w-0 group-data-[locked=true]:text-signal"
        >
          {formatServiceName({ system })}
        </Text>
        <Text variant="body" as="p" tone={isLive ? 'muted' : 'faint'} className="min-w-0">
          {formatGlanceLine({ system })}
        </Text>
        {stack.items.length === 0 ? null : (
          <HStack as="ul" gap="xs" wrap className="min-w-0 list-none">
            {stack.items.map((item) => (
              <Chip as="li" key={item} label={item} size="sm" />
            ))}
            {stack.overflow === 0 ? null : (
              <Chip as="li" label={`+${stack.overflow}`} size="sm" tone="neutral" />
            )}
          </HStack>
        )}
      </VStack>

      <Box className="grid min-w-0 grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] items-end gap-x-6 gap-y-2">
        {first === null ? (
          <Box className="min-w-0" />
        ) : (
          <VStack gap="xs" className="min-w-0">
            <Text variant="label" as="span" tone="faint" truncate>
              {first.label}
            </Text>
            <Text
              variant="readout"
              as="span"
              tone={first.numeric !== null ? 'signal' : isLive ? 'ink' : 'muted'}
              numeric
              truncate
            >
              {first.value}
            </Text>
          </VStack>
        )}

        {second === null ? (
          <Box className="min-w-0" />
        ) : (
          <VStack gap="xs" className="min-w-0">
            <Text variant="label" as="span" tone="faint" truncate>
              {second.label}
            </Text>
            <Text
              variant="body"
              as="span"
              weight="semibold"
              tone={isLive ? 'ink' : 'muted'}
              numeric
              truncate
            >
              {second.value}
            </Text>
          </VStack>
        )}

        <HStack justify="end" className="shrink-0">
          <StatusPill
            label={STATUS_LABEL[system.status]}
            tone={STATUS_TONE[system.status]}
          />
        </HStack>
      </Box>
    </VStack>
  );
}
