'use client';

import { useEffect, useState, useSyncExternalStore, type ComponentType } from 'react';

const FINE_POINTER = '(pointer: fine)';
const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';

function subscribeFinePointer(onStoreChange: () => void): () => void {
  if (typeof window.matchMedia !== 'function') return () => {};

  const pointer = window.matchMedia(FINE_POINTER);
  const motion = window.matchMedia(REDUCED_MOTION);
  pointer.addEventListener('change', onStoreChange);
  motion.addEventListener('change', onStoreChange);
  return () => {
    pointer.removeEventListener('change', onStoreChange);
    motion.removeEventListener('change', onStoreChange);
  };
}

function getFinePointerSnapshot(): boolean {
  if (typeof window.matchMedia !== 'function') return false;
  if (window.matchMedia(REDUCED_MOTION).matches) return false;
  return window.matchMedia(FINE_POINTER).matches;
}

function getFinePointerServerSnapshot(): boolean {
  return false;
}

/**
 * The reticle is a mouse-only decoration. PSI mobile is a coarse pointer, so
 * the chunk must not parse there. Reduced motion never gets it either.
 */
export function ReticleMount() {
  const enabled = useSyncExternalStore(
    subscribeFinePointer,
    getFinePointerSnapshot,
    getFinePointerServerSnapshot,
  );
  const [Reticle, setReticle] = useState<ComponentType | null>(null);

  useEffect(() => {
    if (!enabled) return;

    let cancelled = false;
    void import(/* webpackPrefetch: false */ './Reticle').then((module) => {
      if (!cancelled) setReticle(() => module.Reticle);
    });

    return () => {
      cancelled = true;
    };
  }, [enabled]);

  if (Reticle === null) return null;
  return <Reticle />;
}
