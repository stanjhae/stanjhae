'use client';

import { mdiCrosshairs } from '@mdi/js';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type MouseEvent,
  type ReactNode,
} from 'react';

import { Box, HStack, Icon, Text } from '@/components/primitives';
import { cn } from '@/lib/cn';
import { useReducedMotion } from '@/lib/use-reduced-motion';

import { DEFAULT_OPEN_SERVICE_IDS, nextServiceSearch, readServiceId } from './service';

interface RackContextValue {
  openIds: ReadonlySet<string>;
  hydrated: boolean;
  toggle: ({ id }: { id: string }) => void;
  ensureOpen: ({ id }: { id: string }) => void;
  isOpen: ({ id }: { id: string }) => boolean;
}

const RackContext = createContext<RackContextValue | null>(null);
const LineContext = createContext<string | null>(null);

function useRack(): RackContextValue {
  const value = useContext(RackContext);
  if (value === null) {
    throw new Error('ServiceLine must render inside ServiceRack.');
  }
  return value;
}

function useLineId(): string {
  const id = useContext(LineContext);
  if (id === null) {
    throw new Error('ServiceLine trigger and drawer must render inside ServiceLine.');
  }
  return id;
}

const SERVICE_URL_EVENT = 'systems-svc';

function subscribeHydration(): () => void {
  return () => {};
}

/** False on the server and the first client paint; true after hydration. */
function useHydrated(): boolean {
  return useSyncExternalStore(subscribeHydration, () => true, () => false);
}

function subscribeServiceUrl(onChange: () => void): () => void {
  window.addEventListener('popstate', onChange);
  window.addEventListener('hashchange', onChange);
  window.addEventListener(SERVICE_URL_EVENT, onChange);
  return () => {
    window.removeEventListener('popstate', onChange);
    window.removeEventListener('hashchange', onChange);
    window.removeEventListener(SERVICE_URL_EVENT, onChange);
  };
}

function writeServiceId({ id }: { id: string | null }): void {
  const url = new URL(window.location.href);
  const search = nextServiceSearch({ id, search: url.search });
  const next = `${url.pathname}${search}`;
  const current = `${window.location.pathname}${window.location.search}${window.location.hash}`;
  if (next !== current) {
    // router.replace would refetch the static RSC payload for a client-only
    // exclusive lock. replaceState keeps the URL in sync without a navigation.
    window.history.replaceState(window.history.state, '', next);
  }
  window.dispatchEvent(new Event(SERVICE_URL_EVENT));
}

function isModifiedClick({
  event,
}: {
  event: Pick<MouseEvent, 'button' | 'metaKey' | 'ctrlKey' | 'shiftKey' | 'altKey'>;
}): boolean {
  return event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;
}

export interface ServiceRackProps {
  knownIds: readonly string[];
  children: ReactNode;
}

/**
 * Multi-open lock-on for the service registry.
 *
 * Scale products start open. `?svc=` / `#id` adds that id to the set and
 * scrolls to it. The list itself stays a server tree.
 */
export function ServiceRack({ knownIds, children }: ServiceRackProps) {
  const known = useMemo(() => new Set(knownIds), [knownIds]);
  const getSnapshot = useCallback(
    () =>
      readServiceId({
        search: window.location.search,
        hash: window.location.hash,
        knownIds: known,
      }),
    [known],
  );
  const requested = useSyncExternalStore(subscribeServiceUrl, getSnapshot, () => null);
  const [userIds, setUserIds] = useState<ReadonlySet<string> | null>(null);
  const hydrated = useHydrated();
  const didScrollDeepLink = useRef(false);
  const reducedMotion = useReducedMotion();

  const openIds = useMemo(() => {
    const next = new Set(
      userIds === null
        ? DEFAULT_OPEN_SERVICE_IDS.filter((id) => known.has(id))
        : [...userIds],
    );
    if (requested !== null) next.add(requested);
    return next;
  }, [known, requested, userIds]);

  useEffect(() => {
    if (didScrollDeepLink.current) return;
    if (requested === null) {
      didScrollDeepLink.current = true;
      return;
    }

    didScrollDeepLink.current = true;
    writeServiceId({ id: requested });
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.getElementById(requested)?.scrollIntoView({
      block: 'start',
      behavior: reduceMotion ? 'auto' : 'smooth',
    });
  }, [requested]);

  const toggle = useCallback(
    ({ id }: { id: string }) => {
      const currentlyOpen = openIds.has(id);
      const nextOpen = !currentlyOpen;
      setUserIds(() => {
        const next = new Set(openIds);
        if (currentlyOpen) next.delete(id);
        else next.add(id);
        return next;
      });
      writeServiceId({ id: nextOpen ? id : null });
      if (nextOpen) {
        requestAnimationFrame(() => {
          document.getElementById(id)?.scrollIntoView({
            block: 'nearest',
            behavior: reducedMotion ? 'auto' : 'smooth',
          });
        });
      }
    },
    [openIds, reducedMotion],
  );

  const ensureOpen = useCallback(
    ({ id }: { id: string }) => {
      setUserIds(() => {
        const next = new Set(openIds);
        next.add(id);
        return next;
      });
      writeServiceId({ id });
      requestAnimationFrame(() => {
        document.getElementById(id)?.scrollIntoView({
          block: 'nearest',
          behavior: reducedMotion ? 'auto' : 'smooth',
        });
      });
    },
    [openIds, reducedMotion],
  );

  const isOpen = useCallback(({ id }: { id: string }) => openIds.has(id), [openIds]);

  const value = useMemo(
    () => ({ openIds, hydrated, toggle, ensureOpen, isOpen }),
    [openIds, hydrated, toggle, ensureOpen, isOpen],
  );

  return <RackContext.Provider value={value}>{children}</RackContext.Provider>;
}

export interface ServiceLineProps {
  id: string;
  status: 'operational' | 'shipped' | 'prototype';
  children: ReactNode;
}

function ServiceLineRoot({ id, status, children }: ServiceLineProps) {
  const { isOpen } = useRack();
  const locked = isOpen({ id });

  return (
    <LineContext.Provider value={id}>
      <Box
        as="li"
        id={id}
        data-locked={locked ? 'true' : undefined}
        data-status={status}
        className="group border-line bg-surface-raised scroll-mt-24 overflow-hidden rounded-panel border"
      >
        {children}
      </Box>
    </LineContext.Provider>
  );
}

/** Lock-on API for instruments that live inside the same rack. */
export function useServiceLock(): RackContextValue {
  return useRack();
}

export interface ServiceLineSlotProps {
  children: ReactNode;
}

export function ServiceLineTrigger({ children }: ServiceLineSlotProps) {
  const id = useLineId();
  const { isOpen, toggle } = useRack();
  const locked = isOpen({ id });

  return (
    <HStack
      as="a"
      href={`#${id}`}
      gap="sm"
      align="start"
      full
      aria-expanded={locked}
      aria-controls={`telemetry-${id}`}
      onClick={(event) => {
        if (isModifiedClick({ event })) return;
        event.preventDefault();
        toggle({ id });
      }}
      className={cn(
        'px-5 py-6 no-underline md:px-6 md:py-7',
        'hover:bg-surface-sunken focus-visible:bg-surface-sunken',
        'focus-visible:outline-signal cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px]',
        'motion-safe:transition-colors',
        {
          'bg-surface-sunken': locked,
        },
      )}
    >
      <Box
        aria-hidden
        className={cn('w-0.5 self-stretch rounded-panel motion-safe:transition-colors', {
          'bg-signal': locked,
          'bg-line group-data-[status=operational]:bg-ok/70 group-data-[status=prototype]:bg-warn/70':
            !locked,
        })}
      />

      {children}

      <HStack gap="xs" className="shrink-0 pt-1">
        <Icon
          path={mdiCrosshairs}
          className={cn('text-base motion-safe:transition-colors', {
            'text-ink-faint': !locked,
            'text-signal': locked,
          })}
        />
        <Text variant="label" as="span" tone={locked ? 'signal' : 'faint'}>
          {locked ? 'Close' : 'Open'}
        </Text>
      </HStack>
    </HStack>
  );
}

export function ServiceLineDrawer({ children }: ServiceLineSlotProps) {
  const id = useLineId();
  const { isOpen, hydrated } = useRack();
  const locked = isOpen({ id });

  return (
    <Box
      className={cn(
        'grid min-h-0 motion-safe:transition-[grid-template-rows] motion-safe:duration-500 motion-safe:ease-out',
        {
          'group-[:target]:grid-rows-[1fr]': !hydrated,
          'grid-rows-[1fr]': locked,
          'grid-rows-[0fr]': !locked,
        },
      )}
    >
      <Box
        className="min-h-0 overflow-hidden"
        inert={hydrated && !locked ? true : undefined}
      >
        <Box
          id={`telemetry-${id}`}
          role="region"
          aria-labelledby={`service-label-${id}`}
          className={cn('border-line bg-surface-sunken border-t', {
            'motion-safe:console-bringup': locked,
          })}
        >
          {children}
        </Box>
      </Box>
    </Box>
  );
}

/** One registry entry. Compose with `ServiceLineTrigger` and `ServiceLineDrawer`. */
export const ServiceLine = Object.assign(ServiceLineRoot, {
  Trigger: ServiceLineTrigger,
  Drawer: ServiceLineDrawer,
});
