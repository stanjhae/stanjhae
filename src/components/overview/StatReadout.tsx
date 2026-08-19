'use client';

import { useEffect, useRef, useState } from 'react';

import { Box, Gauge, Text } from '@/components/primitives';
import type { HeadlineStat } from '@/data/types';
import { cn } from '@/lib/cn';
import { useReducedMotion } from '@/lib/use-reduced-motion';

/** Segments in the reveal strip under each figure. */
const STRIP_SEGMENTS = 14;

export interface StatReadoutProps {
  stat: HeadlineStat;
  className?: string;
}

/**
 * One headline figure. The strip fills on scroll; the number does not wait.
 *
 * The figure is the CV string, always. A count-up from zero put `~0K` and
 * `0+ YRS` in the first paint — crawlers, no-JS, and anyone who has not
 * scrolled far enough yet saw empty claims. The strip still fills on scroll;
 * the number does not wait for it.
 *
 * The strip itself is ornament and says so: it is `aria-hidden`, it measures the
 * reveal rather than a proportion, and it claims no denominator the CV does not
 * supply.
 */
export function StatReadout({ stat, className }: StatReadoutProps) {
  const anchorRef = useRef<HTMLElement | null>(null);
  const [scrolledIntoView, setScrolledIntoView] = useState(false);
  const reducedMotion = useReducedMotion();

  // With motion off there is nothing to trigger: the figure is simply already
  // at rest, which keeps the reveal out of an effect entirely.
  const revealed = scrolledIntoView || reducedMotion;

  useEffect(() => {
    const anchor = anchorRef.current;
    if (anchor === null || reducedMotion) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry === undefined || !entry.isIntersecting) return;
        setScrolledIntoView(true);
        observer.disconnect();
      },
      { threshold: 0.45 },
    );

    observer.observe(anchor);
    return () => observer.disconnect();
  }, [reducedMotion]);

  return (
    <Box ref={anchorRef} as="span" className={cn('block min-w-0', className)}>
      <Text
        variant="display"
        as="span"
        className="block font-stretch-condensed text-4xl leading-none sm:text-5xl"
      >
        {stat.display}
      </Text>

      <Gauge
        aria-hidden
        label={stat.label}
        value={revealed ? STRIP_SEGMENTS : 0}
        max={STRIP_SEGMENTS}
        segments={STRIP_SEGMENTS}
        size="sm"
        showLabel={false}
        showValue={false}
        className="mt-3"
      />
    </Box>
  );
}
