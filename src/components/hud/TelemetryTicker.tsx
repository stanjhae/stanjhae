import { mdiChartLine } from '@mdi/js';

import { Box, HStack, Icon, Text } from '@/components/primitives';
import { cn } from '@/lib/cn';

import type { TelemetryFact } from './telemetry';

export interface TelemetryTickerProps {
  facts: TelemetryFact[];
}

/**
 * THE BOTTOM TICKER.
 *
 * Real derived facts only. Below `md` the first two facts (name and role)
 * sit still. The scrolling track is decorative and stays out of the
 * accessibility tree; one short summary names the operator.
 */
export function TelemetryTicker({ facts }: TelemetryTickerProps) {
  const frozen = facts.slice(0, 2);
  const summary = frozen.map((fact) => fact.value).join('. ');

  return (
    <Box
      as="footer"
      data-hud-piece="ticker"
      aria-label="Telemetry"
      className={cn(
        'group fixed inset-x-0 bottom-[var(--hud-dock)] z-30 md:bottom-0',
        'h-[var(--hud-ticker)] overflow-hidden border-t border-line',
        'bg-surface/92 backdrop-blur-sm',
        'hud-edge-fade-x',
      )}
    >
      <Text variant="caption" as="p" className="sr-only">
        {summary}
      </Text>

      <HStack gap="md" aria-hidden className="h-full ps-14 sm:ps-24 md:hidden">
        {frozen.map((fact) => (
          <HStack key={fact.id} gap="xs" className="min-w-0">
            <Text variant="label" as="span" tone="faint">
              {fact.label}
            </Text>
            <Text
              variant="label"
              as="span"
              tone={fact.emphasis === true ? 'signal' : 'ink'}
              numeric
              truncate
            >
              {fact.value}
            </Text>
          </HStack>
        ))}
      </HStack>

      <HStack
        gap="none"
        aria-hidden
        className={cn(
          'hidden h-full w-max [--hud-marquee-duration:140s] md:flex',
          'motion-safe:hud-marquee-track',
          'group-hover:[animation-play-state:paused]',
          'group-focus-within:[animation-play-state:paused]',
        )}
      >
        <TickerRun facts={facts} />
        <TickerRun facts={facts} />
      </HStack>

      <HStack
        gap="xs"
        className="absolute inset-y-0 left-0 z-10 border-r border-line bg-surface px-2 sm:px-3"
      >
        <Icon path={mdiChartLine} className="text-xs text-signal" />
        <Text variant="label" as="span" tone="faint" className="hidden sm:inline">
          TELEMETRY
        </Text>
      </HStack>
    </Box>
  );
}

function TickerRun({ facts }: { facts: TelemetryFact[] }) {
  return (
    <HStack as="ul" gap="none" className="h-full shrink-0">
      {facts.map((fact) => (
        <HStack as="li" key={fact.id} gap="xs" className="h-full shrink-0 px-4">
          <Text variant="label" as="span" tone="faint" className="text-[0.5625rem]">
            {fact.label}
          </Text>
          <Box aria-hidden className="h-1 w-1 rotate-45 bg-line-strong" />
          <Text
            variant="label"
            as="span"
            tone={fact.emphasis === true ? 'signal' : 'ink'}
            numeric
            className="text-[0.5625rem]"
          >
            {fact.value}
          </Text>
        </HStack>
      ))}
    </HStack>
  );
}
