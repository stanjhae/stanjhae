import type { ReactNode } from 'react';

import { BootHydrator } from '@/components/boot/BootHydrator';
import { BootOverlay } from '@/components/boot/BootOverlay';
import { CommandBarMount } from '@/components/command/CommandBarMount';
import { Box } from '@/components/primitives';
import { BOOT_STORAGE_KEY, BOOT_TARGET_DURATION_MS, computeBootTimings } from '@/data/boot';
import { cn } from '@/lib/cn';

import { Backdrop } from './Backdrop';
import { ModuleRail } from './ModuleRail';
import { ReticleMount } from './ReticleMount';
import { StandbyOverlay } from './StandbyOverlay';
import { StatusBar } from './StatusBar';
import { TelemetryTicker } from './TelemetryTicker';
import { HudProvider } from './hud-context';
import { telemetryFacts } from './telemetry';

export interface HudShellProps {
  children: ReactNode;
}

/**
 * THE PERSISTENT CHROME.
 *
 * A server component. Everything that needs the browser is a client island
 * inside it, and the data layer is read here — the boot timings and the ticker
 * facts are computed on the server and handed down as plain values, so the CV
 * never reaches the client bundle.
 *
 * ── THE CONTENT AREA CONTRACT ─────────────────────────────────────────────
 *
 * `children` are rendered into a scrollable `<main>` that already accounts for
 * every chrome offset and supplies the page gutters. Route pages therefore:
 *
 *   • must not use fixed or absolute positioning at their root
 *   • must not set a page background
 *   • must not assume full viewport height
 *   • must not add their own outer gutter padding
 *
 * They render a normal-flow vertical stack of sections and Panels, and this
 * shell puts them in the right place at every width.
 *
 * ── Why `<main>` is the scroll container ──────────────────────────────────
 *
 * The document itself does not scroll (`overflow: hidden` on `body` in
 * `globals.css`). `<main>` is fixed to the viewport and scrolls internally,
 * which is what guarantees the chrome cannot drift — on iOS in particular,
 * fixed chrome over a scrolling document detaches during momentum scrolling.
 *
 * It is fixed to `inset-0` and pushes its content clear with padding rather
 * than being inset by the chrome, so a long page genuinely scrolls *under* the
 * translucent status bar instead of stopping at its edge.
 *
 * Offsets, all declared in `globals.css`:
 *
 *   --hud-status  3rem      status bar, top edge, full width
 *   --hud-rail    5.25rem   module rail, left edge, ≥48rem only
 *   --hud-ticker  1.875rem  telemetry ticker
 *   --hud-dock    4rem      module dock, bottom edge, <48rem only (+ safe area)
 *   --hud-bottom  ticker + dock, collapsing to just the ticker at ≥48rem
 *
 * Gutters are `px-4 / sm:px-6 / lg:px-8` with `py-6 / lg:py-10`, inside a
 * `max-w-[104rem]` centred column.
 */
export function HudShell({ children }: HudShellProps) {
  const bootTimings = computeBootTimings({ totalMs: BOOT_TARGET_DURATION_MS });

  return (
    <HudProvider>
      {/* First in the tree and z-index-free, so it paints behind everything
          without creating a stacking context that would trap the chrome. */}
      <Backdrop />

      <StatusBar />
      <ModuleRail />

      <Box
        as="main"
        id="mission-main"
        data-hud-piece="main"
        tabIndex={-1}
        className={cn(
          'fixed inset-0 z-0 overflow-y-auto overscroll-contain outline-none',
          'pt-[var(--hud-status)] pb-[var(--hud-bottom)] md:ps-[var(--hud-rail)]',
          'scroll-pt-[var(--hud-status)]',
        )}
      >
        <Box className="mx-auto w-full max-w-[104rem] px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
          {children}
        </Box>
      </Box>

      <TelemetryTicker facts={telemetryFacts} />
      <ReticleMount />
      <StandbyOverlay />
      <CommandBarMount bootStorageKey={BOOT_STORAGE_KEY} />

      <BootOverlay timings={bootTimings} />
      <BootHydrator
        timings={bootTimings}
        totalDurationMs={BOOT_TARGET_DURATION_MS}
        storageKey={BOOT_STORAGE_KEY}
      />
    </HudProvider>
  );
}
