import { cva, type VariantProps } from 'class-variance-authority';
import type { HTMLAttributes } from 'react';

import { cn } from '@/lib/cn';

import { Text } from './Text';

/** Colour only, so the labelled and unlabelled rules can share it. */
const toneVariants = cva('', {
  variants: {
    tone: {
      line: 'bg-line',
      strong: 'bg-line-strong',
      signal: 'bg-signal',
    },
  },
  defaultVariants: { tone: 'line' },
});

/**
 * Geometry for a rule that spans its container on its own.
 *
 * `w-full shrink-0` is right for a standalone rule and wrong inside the
 * labelled row, where two of them would each demand the full width and push the
 * caption out of the box. The labelled branch therefore uses `flex-1` rules
 * instead of this.
 */
const ruleVariants = cva('shrink-0', {
  variants: {
    orientation: {
      horizontal: 'h-px w-full',
      vertical: 'h-full min-h-4 w-px',
    },
  },
  defaultVariants: { orientation: 'horizontal' },
});

/** Elements the caption may render as — a plain span, or a real section heading. */
export type DividerLabelElement = 'span' | 'h2' | 'h3';

export interface DividerProps
  extends Omit<HTMLAttributes<HTMLDivElement>, 'children'>,
    VariantProps<typeof ruleVariants>,
    VariantProps<typeof toneVariants> {
  /**
   * Optional inline caption. With a label the divider becomes a labelled
   * section rule (rule · label · rule) and is horizontal only.
   */
  label?: string;
  /**
   * Semantics for the caption. Defaults to `span`; pass a heading level where
   * the caption genuinely titles the section that follows, so the caption joins
   * the document outline instead of being decorative text.
   */
  labelAs?: DividerLabelElement;
  className?: string;
}

/** Hairline rule. Horizontal by default; `orientation="vertical"` for chrome separators. */
export function Divider({
  orientation = 'horizontal',
  tone,
  label,
  labelAs = 'span',
  className,
  ...rest
}: DividerProps) {
  if (label !== undefined && orientation === 'horizontal') {
    // `flex-1 min-w-0` on both rules: they divide whatever the caption leaves
    // rather than each claiming the full width.
    const captionRule = cn('h-px min-w-0 flex-1', toneVariants({ tone }));

    return (
      <div className={cn('flex w-full items-center gap-3', className)} {...rest}>
        <span aria-hidden className={captionRule} />
        <Text variant="label" tone="faint" as={labelAs} className="shrink-0">
          {label}
        </Text>
        <span aria-hidden className={captionRule} />
      </div>
    );
  }

  return (
    <div
      role="separator"
      aria-orientation={orientation === 'vertical' ? 'vertical' : 'horizontal'}
      className={cn(ruleVariants({ orientation }), toneVariants({ tone }), className)}
      {...rest}
    />
  );
}
