'use client';

import { Box, HStack, Text, VStack } from '@/components/primitives';
import { cn } from '@/lib/cn';

import type { DeploymentSpan, TimelineTick } from './timeline-scale';
import { useSequentialReveal } from './use-sequential-reveal';

export interface DeploymentGanttProps {
  /** Chronological, oldest first — the chart reads top to bottom as history. */
  spans: DeploymentSpan[];
  ticks: TimelineTick[];
}

/**
 * The overlap chart.
 *
 * One shared month axis for every engagement, so the chronology is legible
 * rather than asserted: the two Track24 rows meet end to end as a progression,
 * and the Hiitown branch runs underneath four consecutive primary releases.
 *
 * Bar offset and width are the module's only inline styles — dynamic
 * percentages with no Tailwind equivalent, the same exemption `Gauge` takes.
 * Bars grow from their left edge as the chart scrolls into view, one after the
 * next; under `prefers-reduced-motion` they are simply drawn at full width.
 */
export function DeploymentGantt({ spans, ticks }: DeploymentGanttProps) {
  const { ref, isRevealed } = useSequentialReveal({ count: spans.length, stepMs: 90 });

  return (
    <VStack gap="sm" ref={ref} full>
      <Box className="relative">
        <Box aria-hidden className="pointer-events-none absolute inset-y-0 left-[5.5rem] right-0 sm:left-36">
          {ticks.map((tick) => (
            <Box
              as="span"
              key={tick.year}
              className="absolute inset-y-0 w-px bg-line/60"
              style={{ left: `${tick.offsetPercent}%` }}
            />
          ))}
        </Box>

        <VStack as="ul" gap="xs" className="list-none">
          {spans.map((span, index) => (
            <HStack as="li" key={span.id} gap="sm" full>
              <VStack gap="none" className="w-[5.5rem] shrink-0 sm:w-36">
                <Text variant="label" as="span" tone={span.concurrent ? 'faint' : 'muted'} truncate>
                  {span.release}
                </Text>
                <Text variant="caption" as="span" tone="ink" truncate>
                  {span.company}
                </Text>
              </VStack>

              <Box className="relative h-7 min-w-0 flex-1">
                <Box
                  as="span"
                  aria-hidden
                  className={cn(
                    'absolute top-1/2 origin-left -translate-y-1/2 rounded-panel motion-safe:transition-transform motion-safe:duration-700 motion-safe:ease-out',
                    {
                      'h-2.5': !span.concurrent,
                      'h-2 border border-dashed': span.concurrent,
                      'bg-signal': !span.concurrent && span.status === 'active',
                      'bg-ink-faint': !span.concurrent && span.status === 'shipped',
                      'border-signal/70 bg-signal/20': span.concurrent && span.status === 'active',
                      'border-line-strong bg-ink-faint/20':
                        span.concurrent && span.status === 'shipped',
                      'scale-x-0': !isRevealed({ index }),
                    },
                  )}
                  style={{ left: `${span.offsetPercent}%`, width: `${span.widthPercent}%` }}
                />
              </Box>

              <Text
                variant="caption"
                as="span"
                tone="faint"
                numeric
                className="w-16 shrink-0 text-right"
              >
                {span.durationLabel}
              </Text>
            </HStack>
          ))}
        </VStack>
      </Box>

      <HStack gap="sm" full className="pl-[5.5rem] sm:pl-36">
        <Box className="relative h-4 min-w-0 flex-1">
          {ticks.map((tick) => (
            <Text
              key={tick.year}
              variant="caption"
              as="span"
              tone="faint"
              numeric
              className="absolute top-0 pl-1"
              style={{ left: `${tick.offsetPercent}%` }}
            >
              {tick.year}
            </Text>
          ))}
        </Box>
        <Box as="span" className="w-16 shrink-0" />
      </HStack>
    </VStack>
  );
}
