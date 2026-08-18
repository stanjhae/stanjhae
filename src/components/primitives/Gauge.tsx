import { cva, type VariantProps } from 'class-variance-authority';
import type { HTMLAttributes } from 'react';

import { cn } from '@/lib/cn';
import { toPercent } from '@/lib/format';

import { Text } from './Text';
import type { Tone } from './tone';

const trackVariants = cva('relative overflow-hidden rounded-panel bg-surface-sunken', {
  variants: {
    size: {
      sm: 'h-1',
      md: 'h-2',
      lg: 'h-3',
    },
    orientation: {
      horizontal: 'w-full',
      vertical: 'h-full w-2',
    },
  },
  defaultVariants: { size: 'md', orientation: 'horizontal' },
});

const fillVariants = cva('motion-safe:transition-all motion-safe:duration-700 motion-safe:ease-out', {
  variants: {
    tone: {
      neutral: 'bg-ink-muted',
      signal: 'bg-signal',
      ok: 'bg-ok',
      warn: 'bg-warn',
      alert: 'bg-alert',
    },
    orientation: {
      horizontal: 'h-full',
      vertical: 'w-full self-end',
    },
  },
  defaultVariants: { tone: 'signal', orientation: 'horizontal' },
});

const segmentVariants = cva('flex-1 rounded-[1px] motion-safe:transition-colors', {
  variants: {
    tone: {
      neutral: 'bg-ink-muted',
      signal: 'bg-signal',
      ok: 'bg-ok',
      warn: 'bg-warn',
      alert: 'bg-alert',
    },
    filled: {
      true: '',
      false: 'bg-line',
    },
  },
  defaultVariants: { tone: 'signal', filled: false },
});

export interface GaugeProps
  extends Omit<HTMLAttributes<HTMLDivElement>, 'children'>,
    VariantProps<typeof trackVariants> {
  /** Accessible name and, unless `showLabel` is false, the visible caption. */
  label: string;
  value: number;
  min?: number;
  max?: number;
  tone?: Tone;
  /** Text shown on the right of the caption row. Defaults to a percentage. */
  displayValue?: string;
  showLabel?: boolean;
  showValue?: boolean;
  /**
   * Render as N discrete blocks instead of a continuous bar — the segmented
   * LED look. Leave undefined for a continuous fill.
   */
  segments?: number;
  className?: string;
  trackClassName?: string;
}

/**
 * Proportional readout bar.
 *
 * Exposed as `role="meter"` with a human-readable `aria-valuetext`, so screen
 * readers get "THROUGHPUT, 62%" rather than a bare number. The fill width is
 * the one inline style in the primitives layer: it is a dynamic numeric
 * quantity with no Tailwind equivalent. Transitions are gated behind
 * `motion-safe:`.
 */
export function Gauge({
  label,
  value,
  min = 0,
  max = 100,
  tone = 'signal',
  size,
  orientation = 'horizontal',
  displayValue,
  showLabel = true,
  showValue = true,
  segments,
  className,
  trackClassName,
  ...rest
}: GaugeProps) {
  const percent = toPercent({ value, min, max });
  const readout = displayValue ?? `${Math.round(percent)}%`;
  const filledSegments = segments === undefined ? 0 : Math.round((percent / 100) * segments);

  const meter = (
    <div
      role="meter"
      aria-label={label}
      aria-valuenow={value}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuetext={readout}
      className={cn(
        segments === undefined
          ? trackVariants({ size, orientation })
          : cn('flex gap-0.5', {
              'w-full': orientation === 'horizontal',
              'h-full flex-col-reverse': orientation === 'vertical',
            }),
        trackClassName,
      )}
    >
      {segments === undefined ? (
        <span
          className={cn(fillVariants({ tone, orientation }))}
          style={orientation === 'vertical' ? { height: `${percent}%` } : { width: `${percent}%` }}
        />
      ) : (
        Array.from({ length: segments }, (_, index) => (
          <span
            key={index}
            className={cn(segmentVariants({ tone, filled: index < filledSegments }), {
              'h-1': size === 'sm',
              'h-2': size === undefined || size === 'md',
              'h-3': size === 'lg',
            })}
          />
        ))
      )}
    </div>
  );

  if (!showLabel && !showValue) {
    return (
      <div className={cn('min-w-0', className)} {...rest}>
        {meter}
      </div>
    );
  }

  return (
    <div className={cn('flex min-w-0 flex-col gap-1.5', className)} {...rest}>
      <div className="flex items-baseline justify-between gap-3">
        {showLabel ? (
          <Text variant="label" as="span" tone="muted" truncate>
            {label}
          </Text>
        ) : (
          <span />
        )}
        {showValue ? (
          <Text
            variant="label"
            as="span"
            tone={tone === 'neutral' ? 'ink' : tone}
            numeric
            className="shrink-0"
          >
            {readout}
          </Text>
        ) : null}
      </div>
      {meter}
    </div>
  );
}
