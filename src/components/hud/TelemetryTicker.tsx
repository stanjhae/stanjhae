'use client';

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
 * Real derived facts only. Nothing on this site is monitored, so there is no
 * request rate and no uptime percentage scrolling past — every figure here is
 * read out of `src/data` on the server and handed down as a string.
 *
 * The track holds two identical runs and translates by exactly half its width,
 * which is what makes the loop seamless. The second run is `aria-hidden` so a
 * screen reader gets the list once.
 *
 * Motion is applied through `motion-safe:`, so under `prefers-reduced-motion`
 * the track simply does not animate and the first few facts sit there
 * statically — frozen, not sped up.
 */
export function TelemetryTicker({ facts }: TelemetryTickerProps) {
  return (
    <Box
      as="footer"
      data-hud-piece="ticker"
      aria-label="Telemetry"
      className={cn(
        'group fixed inset-x-0 bottom-[var(--hud-dock)] z-30 md:bottom-0',
        'h-[var(--hud-ticker)] overflow-hidden border-t border-line',
        'bg-surface/92 backdrop-blur-sm',
        // Softens the right-hand cut so facts fade out rather than clipping.
        'hud-edge-fade-x',
      )}
    >
      <HStack
        gap="none"
        className={cn(
          'h-full w-max [--hud-marquee-duration:140s]',
          'motion-safe:hud-marquee-track',
          'group-hover:[animation-play-state:paused]',
          'group-focus-within:[animation-play-state:paused]',
        )}
      >
        <TickerRun facts={facts} />
        <TickerRun facts={facts} duplicate />
      </HStack>

      {/* The facts scroll out from behind this badge, which is opaque and sits
          above the track — cheaper and steadier than masking the edge. */}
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

interface TickerRunProps {
  facts: TelemetryFact[];
  duplicate?: boolean;
}

function TickerRun({ facts, duplicate = false }: TickerRunProps) {
  return (
    <HStack
      as="ul"
      gap="none"
      aria-hidden={duplicate ? true : undefined}
      className="h-full shrink-0"
    >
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
