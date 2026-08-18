'use client';

import { useMemo, useSyncExternalStore } from 'react';

/**
 * THE CONSOLE CLOCK — one interval for the whole HUD.
 *
 * Two problems this solves.
 *
 * 1. **Hydration.** The server cannot know the visitor's wall clock, and a
 *    counter that ticks every second is guaranteed to disagree with whatever
 *    was rendered on the server. So the snapshot is `null` until the first
 *    subscription lands, the server snapshot is `null` too, and every readout
 *    renders a fixed-width placeholder for exactly one commit before going
 *    live. Server HTML and first client render are identical by construction,
 *    so there is nothing to mismatch.
 *
 * 2. **Re-render blast radius.** A ticking React context re-renders its whole
 *    subtree once a second. A module-level store read through
 *    `useSyncExternalStore` re-renders only the components that actually
 *    display a clock, and the single interval is shared between all of them —
 *    so the status bar clock, the uptime counter and the standby readout can
 *    never drift a second apart from each other.
 *
 * The interval is reference-counted: it starts with the first subscriber and
 * stops with the last, so nothing runs when no clock is on screen.
 */

type Listener = () => void;

const listeners = new Set<Listener>();

/** Epoch milliseconds, truncated to the second so the snapshot is stable. */
let snapshot: number | null = null;
let alignTimeout: ReturnType<typeof setTimeout> | null = null;
let interval: ReturnType<typeof setInterval> | null = null;

function currentSecond(): number {
  return Math.floor(Date.now() / 1000) * 1000;
}

function emit(): void {
  for (const listener of listeners) listener();
}

function tick(): void {
  const next = currentSecond();
  if (next === snapshot) return;
  snapshot = next;
  emit();
}

function start(): void {
  if (alignTimeout !== null || interval !== null) return;
  snapshot = currentSecond();
  // Align to the top of the next second so the readout steps when the wall
  // clock does, rather than drifting by however long hydration took.
  alignTimeout = setTimeout(() => {
    alignTimeout = null;
    tick();
    interval = setInterval(tick, 1000);
  }, 1000 - (Date.now() % 1000));
}

function stop(): void {
  if (alignTimeout !== null) {
    clearTimeout(alignTimeout);
    alignTimeout = null;
  }
  if (interval !== null) {
    clearInterval(interval);
    interval = null;
  }
}

function subscribe(onChange: Listener): () => void {
  listeners.add(onChange);
  start();
  return () => {
    listeners.delete(onChange);
    if (listeners.size === 0) stop();
  };
}

function getSnapshot(): number | null {
  return snapshot;
}

function getServerSnapshot(): number | null {
  return null;
}

/**
 * The shared wall clock, or `null` before the first client tick.
 *
 * Treat `null` as "render the placeholder": it is the only value the server
 * ever produces, and it lasts for a single commit on the client.
 */
export function useHudClock(): Date | null {
  const value = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  // The store's snapshot is the epoch number, which is what makes it stable
  // enough for `useSyncExternalStore`; the `Date` is derived here so that
  // consumers get one identity per second rather than one per render.
  return useMemo(() => (value === null ? null : new Date(value)), [value]);
}
