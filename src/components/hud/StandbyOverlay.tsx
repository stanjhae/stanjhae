'use client';

import { Box, Divider, HStack, Text, VStack } from '@/components/primitives';
import { identity } from '@/data/identity';
import { cn } from '@/lib/cn';

import { useHudClock } from './clock-store';
import { useHud } from './hud-context';
import { formatStationTime, formatStationUptime } from './station-clock';

/**
 * STANDBY.
 *
 * After ninety idle seconds the console dims into a telemetry sweep. Any
 * input at all brings it back — the window-level activity listeners in
 * `hud-context` already do that, so this layer carries no handlers of its own;
 * it only needs to absorb the click that wakes it rather than passing it
 * through to whatever link happens to be underneath.
 *
 * It is never entered under `prefers-reduced-motion`, never during the boot,
 * and never while the command bar is open — all decided upstream.
 *
 * `aria-hidden` because everything on it is a restatement of the status bar,
 * and it appears unprompted. Nothing here is focusable, so it cannot trap a
 * keyboard visitor: the first Tab both wakes the console and moves focus.
 */
export function StandbyOverlay() {
  const { standby } = useHud();
  const now = useHudClock();

  if (!standby) return null;

  return (
    <Box
      aria-hidden
      className="fixed inset-0 z-50 overflow-hidden bg-surface/88 backdrop-blur-[2px]"
    >
      {/* The sweep itself. Frozen by the `motion-safe:` gate, though standby
          cannot be reached under reduced motion in the first place. */}
      <Box
        className={cn(
          'absolute inset-x-0 top-0 h-40 [--hud-sweep-duration:6s]',
          'bg-gradient-to-b from-transparent via-signal/12 to-transparent',
          'motion-safe:hud-sweep',
        )}
      />
      <Box
        className={cn(
          'absolute inset-x-0 top-0 h-px [--hud-sweep-duration:6s]',
          'bg-signal/40 motion-safe:hud-sweep',
        )}
      />

      <VStack
        align="center"
        justify="center"
        gap="lg"
        className="h-full px-6 text-center"
      >
        <HStack gap="sm" justify="center">
          <Box aria-hidden className="h-2 w-2 rotate-45 bg-signal motion-safe:animate-pulse" />
          <Text variant="label" as="span" tone="signal">
            STANDBY
          </Text>
          <Box aria-hidden className="h-2 w-2 rotate-45 bg-signal motion-safe:animate-pulse" />
        </HStack>

        <Text variant="display" as="p" tone="ink" className="tabular-nums">
          {formatStationTime({ now })}
        </Text>

        <VStack gap="sm" align="center" className="w-full max-w-md">
          <Divider tone="line" />
          <HStack gap="sm" justify="center" wrap className="justify-center">
            <Text variant="label" as="span" tone="faint">
              {identity.location.display.toUpperCase()}
            </Text>
            <Text variant="label" as="span" tone="faint">
              {identity.location.utcOffset}
            </Text>
          </HStack>
          <Text variant="label" as="span" tone="muted" numeric>
            UPTIME {formatStationUptime({ now })}
          </Text>
          <Divider tone="line" />
        </VStack>

        <Text variant="caption" as="p" tone="faint" className="tracking-label uppercase">
          Any input resumes the console
        </Text>
      </VStack>
    </Box>
  );
}
