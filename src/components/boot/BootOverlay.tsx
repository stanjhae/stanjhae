import { mdiChevronDoubleRight } from '@mdi/js';

import { HudButton } from '@/components/hud/controls/HudButton';
import { Box, Divider, HStack, Scanline, Text, VStack } from '@/components/primitives';
import type { BootStatus, BootTiming } from '@/data/types';
import { padNumber } from '@/lib/format';

/** Glyph and tone per check result. Fixed width so the right column stays a column. */
const STATUS_GLYPH: Record<BootStatus, string> = {
  ok: '[ OK ]',
  signal: '[ ** ]',
  warn: '[ !! ]',
  info: '[ -- ]',
};

const STATUS_TONE: Record<BootStatus, 'ok' | 'signal' | 'warn' | 'muted'> = {
  ok: 'ok',
  signal: 'signal',
  warn: 'warn',
  info: 'muted',
};

export interface BootOverlayProps {
  timings: BootTiming[];
}

/**
 * The cold-boot overlay markup.
 *
 * Always in the server HTML so a first visit never flashes the assembled HUD.
 * Visibility is decided before paint by `data-boot` on `<html>` — this file
 * has no client JS and does not import gsap. The hydrator attaches the
 * animator only when the visit is actually `pending`.
 */
export function BootOverlay({ timings }: BootOverlayProps) {
  return (
    <Box
      as="section"
      data-boot-overlay
      aria-label="Console cold boot"
      className="fixed inset-0 z-[80] overflow-hidden bg-surface"
    >
      <Box aria-hidden className="console-grid absolute inset-0 opacity-30" />
      <Scanline variant="both" intensity="subtle" />

      <VStack
        justify="center"
        gap="xl"
        className="relative mx-auto h-full max-w-3xl px-5 py-8 sm:px-8"
      >
        <VStack gap="sm">
          <HStack justify="between" gap="sm">
            <HStack gap="sm">
              <Box
                aria-hidden
                className="h-2.5 w-2.5 rotate-45 bg-signal motion-safe:animate-pulse"
              />
              <Text variant="label" as="p" tone="signal">
                MISSION CONTROL
              </Text>
            </HStack>
            <Text variant="label" as="span" tone="faint">
              POWER-ON SELF TEST
            </Text>
          </HStack>
          <Divider tone="strong" />
        </VStack>

        <Box as="ul" data-boot-log className="h-[min(56vh,27rem)] overflow-hidden">
          {timings.map((timing, index) => (
            <HStack
              key={timing.line.id}
              as="li"
              data-boot-line
              gap="sm"
              className="py-[0.1875rem] opacity-0"
            >
              <Text
                variant="caption"
                as="span"
                tone="faint"
                numeric
                className="hidden shrink-0 sm:inline"
              >
                {padNumber({ value: index + 1, length: 2 })}
              </Text>

              <Text
                variant="caption"
                as="span"
                tone="muted"
                data-boot-label
                className="shrink-0 whitespace-nowrap"
              >
                {timing.line.label}
              </Text>

              <Box aria-hidden className="h-px min-w-4 flex-1 border-b border-dashed border-line" />

              <Text
                variant="caption"
                as="span"
                tone="ink"
                data-boot-value
                truncate
                className="min-w-0 opacity-0"
              >
                {timing.line.value}
              </Text>

              <Text
                variant="caption"
                as="span"
                tone={STATUS_TONE[timing.line.status]}
                data-boot-status
                numeric
                className="shrink-0 opacity-0"
              >
                {STATUS_GLYPH[timing.line.status]}
              </Text>
            </HStack>
          ))}
        </Box>

        <VStack gap="sm">
          <HStack justify="between" gap="sm">
            <Text variant="label" as="span" tone="faint">
              SELF TEST
            </Text>
            <Text variant="label" as="span" tone="signal" numeric data-boot-percent>
              000%
            </Text>
          </HStack>

          <Box className="h-1 w-full overflow-hidden bg-surface-sunken">
            <Box data-boot-bar className="h-full w-full origin-left scale-x-0 bg-signal" />
          </Box>

          <HStack justify="between" gap="sm">
            <Text variant="caption" as="p" tone="faint" className="tracking-label uppercase">
              Press any key to skip
              <Box as="span" aria-hidden className="ml-1 inline-block hud-caret">
                _
              </Box>
            </Text>

            <HudButton
              label="SKIP BOOT"
              data-boot-skip
              variant="outline"
              tone="signal"
              iconPath={mdiChevronDoubleRight}
              className="shrink-0"
            />
          </HStack>
        </VStack>
      </VStack>
    </Box>
  );
}
