'use client';

import { Box, Chip, Divider, HStack, StatusPill, Text } from '@/components/primitives';
import { identity } from '@/data/identity';
import { cn } from '@/lib/cn';

import { AudioToggle } from './AudioToggle';
import { CommandTrigger } from './CommandTrigger';
import { ThemeToggle } from './ThemeToggle';
import { useHudClock } from './clock-store';
import {
  formatStationDate,
  formatStationTime,
  formatStationUptime,
  stationDateTimeAttribute,
} from './station-clock';

/**
 * The persistent header.
 *
 * Fixed to the top edge and translucent, so content scrolls *under* it rather
 * than stopping at it — the chrome reads as glass over the instrument field
 * instead of a bar bolted on above it.
 *
 * Nothing here is `aria-live`. The clock and the uptime counter both change
 * every second, and announcing them would make the page unusable with a screen
 * reader for the sake of information that is decorative to a non-sighted
 * visitor. They remain readable on demand, which is the right trade.
 */
export function StatusBar() {
  const now = useHudClock();

  const time = formatStationTime({ now });
  const date = formatStationDate({ now });
  const uptime = formatStationUptime({ now });
  const uptimeCompact = formatStationUptime({ now, compact: true });
  const dateTime = stationDateTimeAttribute({ now });

  return (
    <Box
      as="header"
      data-hud-piece="status"
      className={cn(
        'fixed inset-x-0 top-0 z-30 h-[var(--hud-status)]',
        'border-b border-line bg-surface/85 backdrop-blur-md',
      )}
    >
      <HStack full justify="between" gap="sm" className="h-full px-2 sm:px-3">
        {/* ── Operator ─────────────────────────────────────────────────── */}
        <HStack gap="sm" className="min-w-0">
          <Chip
            as="a"
            href="#mission-main"
            label="SKIP TO CONTENT"
            tone="signal"
            variant="solid"
            uppercase
            className="sr-only focus:not-sr-only"
          />

          <HStack gap="xs" className="min-w-0 shrink-0">
            <Box
              aria-hidden
              className="h-2.5 w-2.5 rotate-45 bg-signal motion-safe:animate-pulse"
            />
            <Text variant="label" as="span" tone="signal" className="tracking-label">
              {identity.callSign}
            </Text>
          </HStack>

          <Divider orientation="vertical" className="hidden h-4 sm:block" />

          <Text
            variant="label"
            as="span"
            tone="muted"
            truncate
            className="hidden min-w-0 lg:inline"
          >
            {identity.name.toUpperCase()}
          </Text>

          <StatusPill label="LINK OK" tone="ok" pulse className="hidden sm:inline-flex" />
        </HStack>

        {/* ── Uptime ───────────────────────────────────────────────────────
            The counter is the conceit in one line: the career as a process
            that has been running since 2014 and has not been restarted. */}
        <HStack gap="xs" className="hidden min-w-0 md:flex">
          <Text variant="label" as="span" tone="faint" className="shrink-0">
            UPTIME
          </Text>
          <Text
            variant="label"
            as="span"
            tone="ink"
            numeric
            className="shrink-0 tracking-chrome tabular-nums"
          >
            <Box as="span" className="hidden xl:inline">
              {uptime}
            </Box>
            <Box as="span" className="xl:hidden">
              {uptimeCompact}
            </Box>
          </Text>
        </HStack>

        {/* ── Station time and controls ────────────────────────────────── */}
        <HStack gap="xs" className="shrink-0">
          <Text variant="label" as="span" tone="faint" className="hidden 2xl:inline">
            {date}
          </Text>

          <HStack gap="xs" className="shrink-0">
            <Text variant="label" as="span" tone="faint" className="hidden sm:inline">
              {identity.location.city.slice(0, 3).toUpperCase()}
            </Text>
            <Text
              variant="label"
              as="time"
              tone="ink"
              numeric
              dateTime={dateTime}
              className="tracking-chrome tabular-nums"
            >
              {time}
            </Text>
            <Text variant="label" as="span" tone="faint" className="hidden lg:inline">
              {identity.location.utcOffset}
            </Text>
          </HStack>

          <Divider orientation="vertical" className="mx-1 hidden h-4 sm:block" />

          <CommandTrigger />
          <ThemeToggle />
          <AudioToggle />
        </HStack>
      </HStack>
    </Box>
  );
}
