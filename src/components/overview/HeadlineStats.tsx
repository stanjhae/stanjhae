import { HStack, Panel, Text, VStack } from '@/components/primitives';
import type { HeadlineStat } from '@/data/types';
import { cn } from '@/lib/cn';

import { StatReadout } from './StatReadout';

export interface HeadlineStatsProps {
  stats: HeadlineStat[];
  className?: string;
}

/**
 * The four figures the whole site is accountable to.
 *
 * Each one carries its own provenance line, because a scale number without a
 * source is marketing. The only client code here is the odometer island inside
 * `StatReadout`; the frames, labels and captions are all server-rendered.
 *
 * Laid out as a wrapping row with basis widths rather than a CSS grid — one
 * column, then two, then four — so the layout stays expressible in flexbox and
 * survives the React Native constraint on feature code.
 */
export function HeadlineStats({ stats, className }: HeadlineStatsProps) {
  return (
    <HStack as="ul" gap="md" align="stretch" wrap className={cn('min-w-0', className)}>
      {stats.map((stat, index) => (
        <Panel
          key={stat.id}
          as="li"
          elevation="raised"
          padding="none"
          interactive
          className="min-w-0 grow basis-full sm:basis-[40%] xl:basis-[20%]"
        >
          <Panel.Header
            title={stat.label}
            code={`FIG-${String(index + 1).padStart(2, '0')}`}
            className="min-h-8 py-1.5"
          />
          <VStack gap="md" className="px-4 pt-4 pb-3">
            <StatReadout stat={stat} />
            <HStack gap="sm" align="start" className="border-t border-line/70 pt-2.5">
              <Text variant="caption" tone="faint" className="shrink-0">
                SRC
              </Text>
              <Text variant="caption" tone="muted" className="min-w-0">
                {stat.source}
              </Text>
            </HStack>
          </VStack>
        </Panel>
      ))}
    </HStack>
  );
}
