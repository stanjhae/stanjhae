'use client';

import { useSyncExternalStore } from 'react';

/** Nothing to subscribe to: hydration happens once and never reverses. */
function subscribe(): () => void {
  return () => {};
}

function getSnapshot(): boolean {
  return true;
}

function getServerSnapshot(): boolean {
  return false;
}

/**
 * `false` on the server and during hydration, `true` afterwards.
 *
 * For values React cannot know until it is running in the browser — the
 * resolved theme being the one that matters here, since next-themes only knows
 * it after its own script has read `localStorage`. Rendering that value too
 * early is the classic theme-toggle hydration mismatch.
 *
 * The usual spelling of this is `useState(false)` plus an effect, which the
 * React hooks lint rules now flag, correctly: it is a second render pass for
 * something `useSyncExternalStore` expresses directly, and this way the
 * hydrated value lands in the same commit as hydration itself.
 */
export function useHydrated(): boolean {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
