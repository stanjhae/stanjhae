'use client';

import { useSyncExternalStore } from 'react';

const QUERY = '(prefers-reduced-motion: reduce)';

function subscribe(onChange: () => void): () => void {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return () => {};
  }
  const list = window.matchMedia(QUERY);
  list.addEventListener('change', onChange);
  return () => list.removeEventListener('change', onChange);
}

function getSnapshot(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia(QUERY).matches;
}

/** Server always reports "motion allowed" so markup matches the first client paint. */
function getServerSnapshot(): boolean {
  return false;
}

/**
 * Reactive `prefers-reduced-motion`.
 *
 * Prefer the `motion-safe:` / `motion-reduce:` Tailwind variants for anything
 * expressible in CSS. Reach for this hook only when the decision is in
 * JavaScript — skipping a GSAP timeline, freezing the globe to a static frame,
 * disabling the idle sweep.
 */
export function useReducedMotion(): boolean {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
