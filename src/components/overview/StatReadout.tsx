'use client';

import NumberFlow from '@number-flow/react';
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
 * One headline figure, rolled on scroll into view.
 *
 * Two of the four figures are not quantities. "12+ YRS" is a duration the CV
 * states as a floor, and "0→1" is a capability, not a count — so neither gets
 * forced into a fake tally. They roll where a roll is truthful (the 12) and
 * render as-authored where it is not (the arrow), and both keep the same type
 * scale, the same strip and the same frame as the two figures that do count. The
 * dignity is in the typography, not in the animation.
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

  const { odometer } = stat;
  const rollable = odometer !== null && !reducedMotion;

  return (
    <Box ref={anchorRef} as="span" className={cn('block min-w-0', className)}>
      <Text
        variant="display"
        as="span"
        className="block font-stretch-condensed text-4xl leading-none sm:text-5xl"
      >
        {rollable ? (
          <NumberFlow
            value={revealed ? odometer.value : 0}
            prefix={odometer.prefix}
            suffix={odometer.suffix}
            format={{ useGrouping: false }}
            willChange
            aria-label={stat.display}
          />
        ) : (
          stat.display
        )}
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
