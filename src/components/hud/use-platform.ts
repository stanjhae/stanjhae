'use client';

import { useSyncExternalStore } from 'react';

/**
 * Whether to print `⌘K` or `CTRL K`.
 *
 * The platform is a fact about the environment, not React state, and it never
 * changes for the lifetime of the page — so it is resolved once at module
 * scope and read through `useSyncExternalStore` with an inert subscription.
 *
 * The server renders `⌘K` and so does the first client render, because the
 * server snapshot is fixed at `true`. A non-Apple visitor sees it correct
 * itself in the same commit as hydration rather than through an effect, which
 * would be a second render pass for a value that was already knowable.
 */
function detectAppleKeyboard(): boolean {
  if (typeof navigator === 'undefined') return true;

  const platform =
    (navigator as Navigator & { userAgentData?: { platform?: string } }).userAgentData?.platform ??
    navigator.platform ??
    '';

  return /mac|iphone|ipad|ipod/i.test(platform);
}

const IS_APPLE_KEYBOARD = detectAppleKeyboard();

/** Nothing to subscribe to: the value cannot change. */
function subscribe(): () => void {
  return () => {};
}

function getSnapshot(): boolean {
  return IS_APPLE_KEYBOARD;
}

function getServerSnapshot(): boolean {
  return true;
}

export function useIsAppleKeyboard(): boolean {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
