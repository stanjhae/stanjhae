'use client';

import {
  useEffect,
  useRef,
  useState,
  type MouseEvent,
  type PointerEvent,
  type TouchEvent,
} from 'react';

import { Box, Divider, HStack, Text, VStack } from '@/components/primitives';
import { identity } from '@/data/identity';
import { cn } from '@/lib/cn';

import { useHudClock } from './clock-store';
import { useHud } from './hud-context';
import {
  STANDBY_CLICK_GUARD_MS,
  consumeStandbyEvent,
  isStandbyOverlayMounted,
  nextStandbyGesture,
  type StandbyGesture,
} from './standby-wake';
import { formatStationTime, formatStationUptime } from './station-clock';

/**
 * STANDBY.
 *
 * After ninety idle seconds the console dims into a telemetry sweep. The first
 * pointer is handled here: `preventDefault` + `stopPropagation`, then wake,
 * then stay mounted until the trailing `click` is consumed. Window-level
 * `pointerdown` / `touchstart` must not unmount this layer or the tap activates
 * the dock underneath.
 *
 * It is never entered under `prefers-reduced-motion`, never during the boot,
 * and never while the command bar is open — all decided upstream.
 *
 * `aria-hidden` because everything on it is a restatement of the status bar,
 * and it appears unprompted. Nothing here is focusable, so it cannot trap a
 * keyboard visitor: the first Tab both wakes the console and moves focus.
 */
export function StandbyOverlay() {
  const { standby, noteActivity } = useHud();
  const now = useHudClock();
  const [gesture, setGesture] = useState<StandbyGesture>('idle');
  const releaseTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (releaseTimerRef.current !== null) clearTimeout(releaseTimerRef.current);
    };
  }, []);

  const mounted = isStandbyOverlayMounted({ standby, gesture });

  if (!mounted) return null;

  const clearReleaseTimer = () => {
    if (releaseTimerRef.current === null) return;
    clearTimeout(releaseTimerRef.current);
    releaseTimerRef.current = null;
  };

  const absorbPointer = ({ event }: { event: PointerEvent<HTMLElement> | TouchEvent<HTMLElement> }) => {
    consumeStandbyEvent({ event });
    setGesture(nextStandbyGesture({ phase: 'pointerdown' }));
    noteActivity();
  };

  const consumeClick = ({ event }: { event: MouseEvent<HTMLElement> }) => {
    consumeStandbyEvent({ event });
    clearReleaseTimer();
    setGesture(nextStandbyGesture({ phase: 'click' }));
  };

  const armClickGuard = ({ event }: { event: PointerEvent<HTMLElement> }) => {
    consumeStandbyEvent({ event });
    clearReleaseTimer();
    releaseTimerRef.current = setTimeout(() => {
      setGesture(nextStandbyGesture({ phase: 'timeout' }));
      releaseTimerRef.current = null;
    }, STANDBY_CLICK_GUARD_MS);
  };

  return (
    <Box
      aria-hidden
      className="fixed inset-0 z-50 touch-none overflow-hidden bg-surface/88 backdrop-blur-[2px]"
      onPointerDown={(event) => absorbPointer({ event })}
      onTouchStart={(event) => absorbPointer({ event })}
      onPointerUp={(event) => armClickGuard({ event })}
      onClick={(event) => consumeClick({ event })}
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
