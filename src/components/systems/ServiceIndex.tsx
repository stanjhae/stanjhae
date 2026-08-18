import { Box, HStack, Panel, StatusPill, Text } from '@/components/primitives';
import type { SystemBuild } from '@/data';

import { STATUS_LABEL, STATUS_TONE, TIER_META, formatSystemWindow } from './service';

export interface ServiceIndexProps {
  systems: SystemBuild[];
}

/**
 * The registry index — every service on one screen before any detail.
 *
 * Deliberately dense and scannable: this is the list a reader checks to see the
 * shape of the estate, then drops into a card for the specifics.
 */
export function ServiceIndex({ systems }: ServiceIndexProps) {
  return (
    <Panel
      code="SR-01"
      title="Service index"
      padding="none"
      ticks
      headerAccessory={
        <Text variant="label" as="span" tone="faint" numeric>
          {`${systems.length} registered`}
        </Text>
      }
    >
      <Box as="ul" className="divide-line divide-y">
        {systems.map((system) => (
          <Box
            as="li"
            key={system.id}
            className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 px-3 py-2.5 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_9rem_8rem]"
          >
            <Text
              variant="body"
              as="span"
              tone="ink"
              truncate
              className="col-start-1 row-start-1"
            >
              {system.name}
            </Text>

            <Text
              variant="label"
              as="span"
              tone="faint"
              truncate
              className="col-span-2 col-start-1 row-start-2 md:col-span-1 md:col-start-2 md:row-start-1"
            >
              {system.category}
            </Text>

            <Text
              variant="label"
              as="span"
              tone="muted"
              numeric
              truncate
              className="hidden md:col-start-3 md:row-start-1 md:inline"
            >
              {formatSystemWindow({ system })}
            </Text>

            <HStack
              gap="sm"
              justify="end"
              className="col-start-2 row-start-1 md:col-start-4 md:row-start-1"
            >
              <Text variant="label" as="span" tone="faint" className="hidden lg:inline">
                {TIER_META[system.tier].code}
              </Text>
              <StatusPill
                label={STATUS_LABEL[system.status]}
                tone={STATUS_TONE[system.status]}
              />
            </HStack>
          </Box>
        ))}
      </Box>
    </Panel>
  );
}
