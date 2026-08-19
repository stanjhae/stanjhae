import { Box, HStack, Panel, Text } from '@/components/primitives';
import type { Deployment } from '@/data';
import { cn } from '@/lib/cn';

import { CareerSpineInstrument } from './CareerSpineInstrument';
import { buildCareerSpine, placeSpineNodes } from './career-spine';

export interface CareerSpineProps {
  deployments: readonly Deployment[];
  now: Date;
}

const LEGEND: { id: string; label: string; className: string }[] = [
  { id: 'active', label: 'Now', className: 'bg-signal' },
  { id: 'shipped', label: 'Past', className: 'bg-ink-faint' },
];

/**
 * The career as one instrument: a salaried trunk, ventures as satellites,
 * size equal to months served.
 *
 * Built on the server from the record. The client island owns only selection.
 */
export function CareerSpine({ deployments, now }: CareerSpineProps) {
  const spine = buildCareerSpine({ deployments, now });
  const placed = placeSpineNodes({ spine });

  return (
    <Panel
      code="DPL-01"
      title="Career"
      padding="none"
      ticks
      footer={
        <HStack gap="lg" wrap full>
          {LEGEND.map((item) => (
            <HStack gap="xs" key={item.id}>
              <Box
                as="span"
                aria-hidden
                className={cn('h-2 w-5 shrink-0 rounded-panel', item.className)}
              />
              <Text variant="label" as="span" tone="faint">
                {item.label}
              </Text>
            </HStack>
          ))}
        </HStack>
      }
    >
      <CareerSpineInstrument spine={spine} placed={placed} />
    </Panel>
  );
}
