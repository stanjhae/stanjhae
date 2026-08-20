'use client';

import { useEffect } from 'react';

import { useHud } from '@/components/hud/hud-context';
import type { BootTiming } from '@/data/types';

import { FIRST_PLAY_CAP_MS, remainingFirstPlayCap } from './boot-constants';
import { markBootComplete } from './boot-handoff';

export interface BootHydratorProps {
  timings: BootTiming[];
  totalDurationMs: number;
  storageKey: string;
}

/**
 * Tiny client island that decides whether gsap is allowed to load.
 *
 * The overlay markup is already in the document. This module only imports the
 * animator when the head script resolved to `pending`, so lab runs and
 * returning visitors never pay for gsap. Skip listeners are armed immediately
 * so a slow chunk cannot bury the console.
 */
export function BootHydrator({ timings, totalDurationMs, storageKey }: BootHydratorProps) {
  const { setBooting } = useHud();

  useEffect(() => {
    if (document.documentElement.dataset.boot !== 'pending') {
      setBooting({ booting: false });
      return;
    }

    let cancelled = false;
    let animatorReady = false;
    let teardown: (() => void) | undefined;
    const startedAtMs = Date.now();

    const skipEarly = () => {
      if (animatorReady) return;
      if (document.documentElement.dataset.boot !== 'pending') return;
      markBootComplete({ storageKey });
      setBooting({ booting: false });
    };

    window.addEventListener('keydown', skipEarly);
    window.addEventListener('pointerdown', skipEarly);
    const firstPlayCap = window.setTimeout(skipEarly, FIRST_PLAY_CAP_MS);

    void import(/* webpackPrefetch: false */ './boot-animator').then(({ playBootSequence }) => {
      if (cancelled) return;
      if (document.documentElement.dataset.boot !== 'pending') return;

      animatorReady = true;
      window.removeEventListener('keydown', skipEarly);
      window.removeEventListener('pointerdown', skipEarly);
      window.clearTimeout(firstPlayCap);

      teardown = playBootSequence({
        timings,
        totalDurationMs,
        storageKey,
        firstPlayCapMs: remainingFirstPlayCap({ startedAtMs, nowMs: Date.now() }),
        onComplete: () => setBooting({ booting: false }),
      });
    });

    return () => {
      cancelled = true;
      window.removeEventListener('keydown', skipEarly);
      window.removeEventListener('pointerdown', skipEarly);
      window.clearTimeout(firstPlayCap);
      teardown?.();
    };
  }, [setBooting, storageKey, timings, totalDurationMs]);

  return null;
}
