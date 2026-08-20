'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { Box, HStack, Icon, Text, VStack } from '@/components/primitives';
import { findModuleByPathname, modules } from '@/data/modules';
import type { ModuleRoute } from '@/data/types';
import { cn } from '@/lib/cn';

import { useHud } from './hud-context';
import { moduleRoute } from './module-route';

/**
 * THE MODULE RAIL.
 *
 * A left vertical rail on desktop, a bottom dock under the thumb on mobile —
 * one `<nav>` and one list in both cases, so the document has a single set of
 * navigation landmarks and links no matter the width.
 *
 * The active module is marked three ways at once: `aria-current="page"` for
 * assistive technology, the signal token for colour, and an edge bar for
 * anyone who cannot separate the two. Signal is reserved for meaning across
 * this codebase, and "you are here" is the meaning it carries in the chrome.
 *
 * Channel numbers are not decoration: 1–5 are live shortcuts, registered in
 * `hud-context`, and the flyout names the key.
 */
export function ModuleRail() {
  // `usePathname` is nullable — it has no value outside a mounted route, which
  // is reachable during an error or not-found render. Falling back to the root
  // path highlights OVERVIEW rather than leaving the rail with nothing active.
  const pathname = usePathname() ?? '/';
  const activeModule = findModuleByPathname({ pathname });

  return (
    <Box
      as="nav"
      aria-label="Console modules"
      data-hud-piece="rail"
      className={cn(
        'fixed inset-x-0 bottom-0 z-30 h-[var(--hud-dock)] border-t border-line',
        'bg-surface/90 backdrop-blur-md',
        'md:inset-x-auto md:top-[var(--hud-status)] md:bottom-[var(--hud-ticker)]',
        'md:left-0 md:h-auto md:w-[var(--hud-rail)] md:border-t-0 md:border-r',
      )}
    >
      <HStack
        as="ul"
        gap="none"
        align="stretch"
        full
        className="h-full md:flex-col md:justify-start md:pt-2"
      >
        {modules.map((module) => (
          <RailItem
            key={module.id}
            module={module}
            active={activeModule?.id === module.id}
          />
        ))}
      </HStack>
    </Box>
  );
}

interface RailItemProps {
  module: ModuleRoute;
  active: boolean;
}

function RailItem({ module, active }: RailItemProps) {
  const { blip } = useHud();

  return (
    <Box as="li" className="relative min-w-0 flex-1 md:flex-none">
      <Link
        href={moduleRoute({ href: module.href })}
        prefetch={module.id !== 'comms'}
        aria-current={active ? 'page' : undefined}
        onClick={() => blip({ kind: 'nav' })}
        className={cn(
          'group relative flex h-full w-full flex-col items-center justify-center gap-1',
          'px-1 py-2 md:h-16 md:gap-1.5',
          'motion-safe:transition-colors motion-safe:duration-150',
          'text-ink-faint hover:bg-surface-raised hover:text-ink',
          { 'bg-signal/10 text-signal hover:bg-signal/10 hover:text-signal': active },
        )}
      >
        {/* Edge bar: top on the mobile dock, left on the desktop rail. */}
        <Box
          aria-hidden
          className={cn(
            'absolute top-0 left-0 h-0.5 w-full md:h-full md:w-0.5',
            'motion-safe:transition-colors',
            { 'bg-signal': active, 'bg-transparent': !active },
          )}
        />

        <Text
          variant="label"
          as="span"
          tone="inherit"
          numeric
          className="hidden text-[0.5625rem] opacity-70 md:block"
        >
          {module.channel}
        </Text>

        <Icon path={module.iconPath} className="text-xl md:text-2xl" />

        <Text
          variant="caption"
          as="span"
          tone="inherit"
          className="text-[0.625rem] leading-none md:hidden"
        >
          {module.plainLabel}
        </Text>

        <Text
          variant="caption"
          as="span"
          tone="inherit"
          className="hidden px-0.5 text-center text-[0.625rem] leading-tight md:block"
        >
          {module.plainLabel}
        </Text>

        {/* Desktop flyout. Decorative — the link is already named by its code
            and the visually hidden full label below. */}
        <Box
          aria-hidden
          className={cn(
            'pointer-events-none absolute top-1/2 left-full z-40 hidden -translate-y-1/2',
            'translate-x-2 border border-line bg-surface-raised px-2 py-1.5 opacity-0 shadow-lg',
            'md:block',
            'group-hover:opacity-100 group-focus-visible:opacity-100',
            'motion-safe:transition-opacity motion-safe:duration-150',
          )}
        >
          <VStack gap="none" className="gap-1">
            <Text variant="label" as="span" tone={active ? 'signal' : 'ink'}>
              {module.plainLabel}
            </Text>
            <Text variant="caption" as="span" tone="faint" className="whitespace-nowrap">
              {module.label} · CH {module.channel} · KEY {module.index + 1}
            </Text>
          </VStack>
        </Box>

        <Text variant="label" as="span" className="sr-only">
          {module.plainLabel}, {module.label}
        </Text>
      </Link>
    </Box>
  );
}
