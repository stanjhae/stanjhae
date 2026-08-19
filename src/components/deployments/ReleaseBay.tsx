'use client';

import { mdiRocketLaunchOutline } from '@mdi/js';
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
import type { DeploymentStatus } from '@/data';
import { cn } from '@/lib/cn';
import { useReducedMotion } from '@/lib/use-reduced-motion';

import { nextReleaseSearch, readReleaseId } from './release';

interface BayContextValue {
  liveId: string | null;
  hydrated: boolean;
  toggle: ({ id }: { id: string }) => void;
}

interface LineValue {
  id: string;
  status: DeploymentStatus;
}

const BayContext = createContext<BayContextValue | null>(null);
const LineContext = createContext<LineValue | null>(null);

function useBay(): BayContextValue {
  const value = useContext(BayContext);
  if (value === null) {
    throw new Error('ReleaseLine must render inside ReleaseBay.');
  }
  return value;
}

function useLine(): LineValue {
  const value = useContext(LineContext);
  if (value === null) {
    throw new Error('ReleaseLine trigger and log must render inside ReleaseLine.');
  }
  return value;
}

function useLineId(): string {
  return useLine().id;
}

const RELEASE_URL_EVENT = 'deployments-rel';

function subscribeHydration(): () => void {
  return () => {};
}

/** False on the server and the first client paint; true after hydration. */
function useHydrated(): boolean {
  return useSyncExternalStore(subscribeHydration, () => true, () => false);
}

function subscribeReleaseUrl(onChange: () => void): () => void {
  window.addEventListener('popstate', onChange);
  window.addEventListener('hashchange', onChange);
  window.addEventListener(RELEASE_URL_EVENT, onChange);
  return () => {
    window.removeEventListener('popstate', onChange);
    window.removeEventListener('hashchange', onChange);
    window.removeEventListener(RELEASE_URL_EVENT, onChange);
  };
}

function writeReleaseId({ id }: { id: string | null }): void {
  const url = new URL(window.location.href);
  const search = nextReleaseSearch({ id, search: url.search });
  const next = `${url.pathname}${search}`;
  const current = `${window.location.pathname}${window.location.search}${window.location.hash}`;
  if (next !== current) {
    // router.replace would refetch the static RSC payload for a client-only
    // exclusive lock. replaceState keeps the URL in sync without a navigation.
    window.history.replaceState(window.history.state, '', next);
  }
  window.dispatchEvent(new Event(RELEASE_URL_EVENT));
}

function isModifiedClick({
  event,
}: {
  event: Pick<MouseEvent, 'button' | 'metaKey' | 'ctrlKey' | 'shiftKey' | 'altKey'>;
}): boolean {
  return event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;
}

const DEFAULT_LIVE_ID = 'oxygean-cto';

export interface ReleaseBayProps {
  knownIds: readonly string[];
  children: ReactNode;
}

/**
 * Exclusive bring-up for the release ledger.
 *
 * The list stays a server tree — glance rows and deploy logs are passed as
 * children. This island only holds which release is live, mirrors it into
 * `?rel=`, and accepts `#id` on the way in so a recruiter can open a role
 * without JavaScript.
 */
export function ReleaseBay({ knownIds, children }: ReleaseBayProps) {
  const known = useMemo(() => new Set(knownIds), [knownIds]);
  const getSnapshot = useCallback(
    () =>
      readReleaseId({
        search: window.location.search,
        hash: window.location.hash,
        knownIds: known,
      }),
    [known],
  );
  const requested = useSyncExternalStore(subscribeReleaseUrl, getSnapshot, () => null);
  const [fallbackId, setFallbackId] = useState<string | null>(() =>
    known.has(DEFAULT_LIVE_ID) ? DEFAULT_LIVE_ID : null,
  );
  const liveId = requested ?? fallbackId;
  const hydrated = useHydrated();
  const didScrollDeepLink = useRef(false);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (didScrollDeepLink.current) return;
    const requested = readReleaseId({
      search: window.location.search,
      hash: window.location.hash,
      knownIds: known,
    });
    if (requested === null) {
      didScrollDeepLink.current = true;
      return;
    }

    didScrollDeepLink.current = true;
    writeReleaseId({ id: requested });
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.getElementById(requested)?.scrollIntoView({
      block: 'start',
      behavior: reduceMotion ? 'auto' : 'smooth',
    });
  }, [known]);

  const toggle = useCallback(
    ({ id }: { id: string }) => {
      const next = liveId === id ? null : id;
      setFallbackId(next);
      writeReleaseId({ id: next });
      if (next !== null) {
        requestAnimationFrame(() => {
          document.getElementById(next)?.scrollIntoView({
            block: 'nearest',
            behavior: reducedMotion ? 'auto' : 'smooth',
          });
        });
      }
    },
    [liveId, reducedMotion],
  );

  const value = useMemo(() => ({ liveId, hydrated, toggle }), [liveId, hydrated, toggle]);

  return <BayContext.Provider value={value}>{children}</BayContext.Provider>;
}

export interface ReleaseLineProps {
  id: string;
  concurrent: boolean;
  status: DeploymentStatus;
  children: ReactNode;
}

function ReleaseLineRoot({ id, concurrent, status, children }: ReleaseLineProps) {
  const { liveId } = useBay();
  const live = liveId === id;

  return (
    <LineContext.Provider value={{ id, status }}>
      <Box
        as="li"
        id={id}
        data-live={live ? 'true' : undefined}
        data-status={status}
        className={cn('group relative scroll-mt-24 pl-6 sm:pl-10', {
          'pl-12 sm:pl-16': concurrent,
        })}
      >
        <Box
          as="span"
          aria-hidden
          className={cn('absolute top-6 h-3 w-3 rounded-pill border', {
            'left-0': !concurrent,
            'left-6 sm:left-8': concurrent,
            'border-signal bg-signal': status === 'active',
            'border-line-strong bg-surface': status === 'shipped' && !concurrent,
            'border-dashed border-line-strong bg-surface': concurrent && status === 'shipped',
          })}
        />

        {concurrent ? (
          <Box
            as="span"
            aria-hidden
            className="absolute top-[1.875rem] left-1.5 w-4 border-t border-dashed border-line sm:w-6.5"
          />
        ) : null}

        <Box
          className={cn('overflow-hidden rounded-panel border bg-surface-raised', {
            'border-signal/45': status === 'active',
            'border-line': status === 'shipped',
          })}
        >
          {children}
        </Box>
      </Box>
    </LineContext.Provider>
  );
}

export interface ReleaseLineSlotProps {
  children: ReactNode;
}

export function ReleaseLineTrigger({ children }: ReleaseLineSlotProps) {
  const { id, status } = useLine();
  const { liveId, toggle } = useBay();
  const live = liveId === id;
  const active = status === 'active';

  return (
    <HStack
      as="a"
      href={`#${id}`}
      gap="sm"
      align="start"
      wrap
      full
      aria-expanded={live}
      aria-controls={`deploy-log-${id}`}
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
          'bg-surface-sunken': live,
        },
      )}
    >
      <Box
        aria-hidden
        className={cn('self-stretch rounded-panel motion-safe:transition-colors', {
          'w-1 bg-signal': active || live,
          'w-0.5 bg-line': !active && !live,
        })}
      />

      {children}

      <HStack gap="xs" className="shrink-0 pt-1">
        <Icon
          path={mdiRocketLaunchOutline}
          className={cn('text-base motion-safe:transition-colors', {
            'text-ink-faint': !live,
            'text-signal': live,
          })}
        />
        <Text variant="label" as="span" tone={live ? 'signal' : 'faint'}>
          {live ? 'Close' : 'Open'}
        </Text>
      </HStack>
    </HStack>
  );
}

export function ReleaseLineLog({ children }: ReleaseLineSlotProps) {
  const id = useLineId();
  const { liveId, hydrated } = useBay();
  const live = liveId === id;

  return (
    <Box
      className={cn(
        'grid min-h-0 motion-safe:transition-[grid-template-rows] motion-safe:duration-500 motion-safe:ease-out',
        {
          'group-[:target]:grid-rows-[1fr]': !hydrated,
          'grid-rows-[1fr]': live,
          'grid-rows-[0fr]': !live,
        },
      )}
    >
      <Box className="min-h-0 overflow-hidden" inert={hydrated && !live ? true : undefined}>
        <Box
          id={`deploy-log-${id}`}
          role="region"
          aria-labelledby={`release-label-${id}`}
          className={cn('border-line bg-surface-sunken border-t', {
            'motion-safe:console-bringup': live,
          })}
        >
          {children}
        </Box>
      </Box>
    </Box>
  );
}

/** One release on the trunk. Compose with `ReleaseLineTrigger` and `ReleaseLineLog`. */
export const ReleaseLine = Object.assign(ReleaseLineRoot, {
  Trigger: ReleaseLineTrigger,
  Log: ReleaseLineLog,
});
