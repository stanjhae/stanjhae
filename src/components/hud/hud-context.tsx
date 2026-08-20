'use client';

import { usePathname, useRouter } from 'next/navigation';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from 'react';

import { isCommandBarReady } from '@/components/command/command-bar-ready';
import { captureCommandReturnFocus } from '@/components/command/return-focus';
import { modules } from '@/data/modules';
import { useReducedMotion } from '@/lib/use-reduced-motion';

import {
  getAudioEnabled,
  getAudioHydrated,
  getServerAudioEnabled,
  getServerAudioHydrated,
  playBlip,
  setAudioEnabled as writeAudioEnabled,
  subscribeAudio,
  toggleAudio as flipAudio,
  unlockAudio,
  type BlipKind,
} from './audio';
import { moduleRoute } from './module-route';
import { STANDBY_WINDOW_ACTIVITY_EVENTS } from './standby-wake';

/**
 * Shared state for the persistent chrome.
 *
 * Deliberately small: the things that genuinely cross component boundaries.
 * Two things are pointedly *not* here, both for the same reason — a context
 * value that changes re-renders every consumer:
 *
 *   • the wall clock, which lives in `clock-store` and ticks once a second
 *   • the mute switch, which lives in `audio` and is read through a store
 *
 * so that a ticking clock re-renders the clock, and nothing else.
 */
export interface HudContextValue {
  /** Console audio. On until the visitor mutes it, then remembered. */
  audioEnabled: boolean;
  /** `false` until the stored mute preference has been read. */
  audioHydrated: boolean;
  setAudioEnabled: ({ enabled }: { enabled: boolean }) => void;
  toggleAudio: () => void;
  /** Fire a blip. A no-op while muted, so callers never branch on the flag. */
  blip: ({ kind }: { kind: BlipKind }) => void;

  commandOpen: boolean;
  setCommandOpen: ({ open }: { open: boolean }) => void;

  /** `true` from first paint until the cold boot hands over (or is skipped). */
  booting: boolean;
  setBooting: ({ booting }: { booting: boolean }) => void;

  /** The idle telemetry sweep. Never entered under reduced motion. */
  standby: boolean;
  /** Reset idle and re-arm the standby timer. Overlay-owned pointer wakes use this. */
  noteActivity: () => void;
}

const HudContext = createContext<HudContextValue | null>(null);

/** Idle period before the console drops into the standby sweep. */
const STANDBY_IDLE_MS = 90_000;

const WIDE_VIEWPORT = '(min-width: 48rem)';

function subscribeWideViewport(onChange: () => void): () => void {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return () => {};
  }
  const list = window.matchMedia(WIDE_VIEWPORT);
  list.addEventListener('change', onChange);
  return () => list.removeEventListener('change', onChange);
}

function getWideViewportSnapshot(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia(WIDE_VIEWPORT).matches;
}

function getWideViewportServerSnapshot(): boolean {
  return false;
}

/** Fires only when a shortcut would not be stealing a keystroke from the visitor. */
function isOccupiedTarget({ target }: { target: EventTarget | null }): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (target.isContentEditable) return true;
  const tag = target.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
  // A focused [tabindex] widget (citation scope, custom control) owns its keys.
  return target.closest('[tabindex]:not([tabindex="-1"])') !== null;
}

export interface HudProviderProps {
  children: ReactNode;
}

export function HudProvider({ children }: HudProviderProps) {
  const router = useRouter();
  const pathname = usePathname();
  const reducedMotion = useReducedMotion();
  const wideViewport = useSyncExternalStore(
    subscribeWideViewport,
    getWideViewportSnapshot,
    getWideViewportServerSnapshot,
  );

  const audioEnabled = useSyncExternalStore(
    subscribeAudio,
    getAudioEnabled,
    getServerAudioEnabled,
  );
  const audioHydrated = useSyncExternalStore(
    subscribeAudio,
    getAudioHydrated,
    getServerAudioHydrated,
  );

  const [commandOpen, setCommandOpenState] = useState(false);
  const [booting, setBootingState] = useState(true);
  const [idle, setIdle] = useState(false);

  const setAudioEnabled = useCallback(({ enabled }: { enabled: boolean }) => {
    writeAudioEnabled({ enabled });
  }, []);

  const toggleAudio = useCallback(() => {
    flipAudio();
  }, []);

  // Reads the store at call time rather than closing over React state, so the
  // identity is stable for the lifetime of the shell and can never be stale.
  const blip = useCallback(({ kind }: { kind: BlipKind }) => {
    playBlip({ kind, enabled: getAudioEnabled() });
  }, []);

  useEffect(() => {
    if (!audioEnabled) return;

    const unlock = () => {
      unlockAudio();
    };

    window.addEventListener('pointerdown', unlock, { once: true });
    window.addEventListener('keydown', unlock, { once: true });

    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, [audioEnabled]);

  const setCommandOpen = useCallback(({ open }: { open: boolean }) => {
    setCommandOpenState(open);
  }, []);

  const setBooting = useCallback(({ booting: next }: { booting: boolean }) => {
    setBootingState(next);
  }, []);

  const noteActivityRef = useRef<() => void>(() => {
    setIdle(false);
  });

  const noteActivity = useCallback(() => {
    noteActivityRef.current();
  }, []);

  /* ── Standby ──────────────────────────────────────────────────────────────
     Suspended entirely while the boot is running, while the command bar is
     open, and under reduced motion — a screensaver that fades in unprompted is
     exactly the kind of motion that preference exists to refuse.

     The suspension is applied to the *derived* value rather than by resetting
     state from an effect: the effect only arms a timer and subscribes to
     input, which is what effects are for. */
  const onContact = pathname === '/comms';
  const standbySuspended = reducedMotion || booting || commandOpen || !wideViewport || onContact;

  useEffect(() => {
    if (standbySuspended) return;

    let timeout: ReturnType<typeof setTimeout> | null = null;

    const arm = () => {
      if (timeout !== null) clearTimeout(timeout);
      timeout = setTimeout(() => setIdle(true), STANDBY_IDLE_MS);
    };

    const onActivity = () => {
      setIdle(false);
      arm();
    };

    noteActivityRef.current = onActivity;

    for (const name of STANDBY_WINDOW_ACTIVITY_EVENTS) {
      window.addEventListener(name, onActivity, { passive: true });
    }
    arm();

    return () => {
      if (timeout !== null) clearTimeout(timeout);
      noteActivityRef.current = () => {
        setIdle(false);
      };
      for (const name of STANDBY_WINDOW_ACTIVITY_EVENTS) {
        window.removeEventListener(name, onActivity);
      }
    };
  }, [standbySuspended]);

  /* ── Global shortcuts ─────────────────────────────────────────────────────
     ⌘K / Ctrl+K opens the command bar from anywhere. 1–5 jump straight to a
     module: the power-user path, and the reason the rail shows channel numbers
     at all. Both stand down while the visitor is typing. */
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const isCommandKey = event.key.toLowerCase() === 'k' && (event.metaKey || event.ctrlKey);

      if (isCommandKey) {
        event.preventDefault();
        setCommandOpenState((open) => {
          if (!open) {
            captureCommandReturnFocus({ target: document.activeElement });
            playBlip({ kind: 'open', enabled: getAudioEnabled() });
            return true;
          }
          if (!isCommandBarReady()) return true;
          playBlip({ kind: 'close', enabled: getAudioEnabled() });
          return false;
        });
        return;
      }

      if (event.defaultPrevented) return;
      if (booting || commandOpen) return;
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (isOccupiedTarget({ target: event.target })) return;

      const channel = Number.parseInt(event.key, 10);
      if (Number.isNaN(channel) || channel < 1 || channel > modules.length) return;

      const target = modules[channel - 1];
      if (target === undefined) return;

      event.preventDefault();
      playBlip({ kind: 'nav', enabled: getAudioEnabled() });
      router.push(moduleRoute({ href: target.href }));
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [booting, commandOpen, router]);

  const standby = idle && !standbySuspended;

  const value = useMemo<HudContextValue>(
    () => ({
      audioEnabled,
      audioHydrated,
      setAudioEnabled,
      toggleAudio,
      blip,
      commandOpen,
      setCommandOpen,
      booting,
      setBooting,
      standby,
      noteActivity,
    }),
    [
      audioEnabled,
      audioHydrated,
      setAudioEnabled,
      toggleAudio,
      blip,
      commandOpen,
      setCommandOpen,
      booting,
      setBooting,
      standby,
      noteActivity,
    ],
  );

  return <HudContext.Provider value={value}>{children}</HudContext.Provider>;
}

export function useHud(): HudContextValue {
  const value = useContext(HudContext);
  if (value === null) {
    throw new Error('useHud must be used inside the HUD shell.');
  }
  return value;
}
