'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';

import { useReducedMotion } from '@/lib/use-reduced-motion';

import { isSequentialItemVisible, shouldArmSequentialReveal } from './sequential-reveal';

/**
 * `useLayoutEffect` on the client, `useEffect` on the server, so arming the
 * hidden state does not trip React's server warning.
 */
const useIsomorphicLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

export interface SequentialReveal {
  /** Attach to the element whose visibility starts the stream. */
  ref: React.RefObject<HTMLElement | null>;
  /** Whether the item at `index` should be shown yet. */
  isRevealed: ({ index }: { index: number }) => boolean;
  /** True while lines are still arriving — drives the log caret. */
  pending: boolean;
}

/**
 * Reveals a list one item at a time once it scrolls into view, like log lines
 * arriving from a build.
 *
 * The hidden state is *armed* in a layout effect rather than baked into the
 * server markup: without JavaScript every line renders visible, and with it the
 * hide lands before the first paint so there is no flash. Under
 * `prefers-reduced-motion` the hook never arms and the whole list is present
 * immediately — no observer, no timer.
 */
export function useSequentialReveal({
  count,
  stepMs = 110,
}: {
  count: number;
  stepMs?: number;
}): SequentialReveal {
  const reducedMotion = useReducedMotion();
  const ref = useRef<HTMLElement | null>(null);
  const [armed, setArmed] = useState(false);
  const [revealed, setRevealed] = useState(0);

  useIsomorphicLayoutEffect(() => {
    if (!shouldArmSequentialReveal({ reducedMotion })) return;
    setArmed(true);
  }, [reducedMotion]);

  useEffect(() => {
    const node = ref.current;
    const unsupported = typeof IntersectionObserver !== 'function';

    if (reducedMotion || node === null || unsupported) {
      setRevealed(count);
      return;
    }

    let timer: ReturnType<typeof setInterval> | undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        observer.disconnect();
        timer = setInterval(() => {
          setRevealed((current) => {
            const next = current + 1;
            if (next >= count && timer !== undefined) clearInterval(timer);
            return next;
          });
        }, stepMs);
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.1 },
    );

    observer.observe(node);

    return () => {
      observer.disconnect();
      if (timer !== undefined) clearInterval(timer);
    };
  }, [count, reducedMotion, stepMs]);

  return {
    ref,
    isRevealed: ({ index }: { index: number }) =>
      isSequentialItemVisible({ armed, index, revealed }),
    pending: armed && revealed < count,
  };
}
