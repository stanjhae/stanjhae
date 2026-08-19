import { cva, type VariantProps } from 'class-variance-authority';
import type { ElementType, HTMLAttributes, ReactNode, Ref } from 'react';

import { cn } from '@/lib/cn';

export type TextElement =
  | 'p'
  | 'span'
  | 'h1'
  | 'h2'
  | 'h3'
  | 'h4'
  | 'h5'
  | 'h6'
  | 'label'
  | 'strong'
  | 'em'
  | 'li'
  | 'dt'
  | 'dd'
  | 'code'
  | 'time'
  | 'figcaption'
  | 'legend';

/**
 * The console type scale.
 *
 * `label` is HUD chrome — field names, axis ticks, panel codes. `name` and
 * `body` are what a stranger reads: company, role, the one line. `meta` is
 * dates and duration — quieter than a name, larger than a field code.
 * `readout` is numeric telemetry and is tabular so digits never shift.
 */
export const textVariants = cva('', {
  variants: {
    variant: {
      display:
        'font-display font-stretch-condensed text-4xl leading-[0.95] font-bold tracking-tight sm:text-5xl lg:text-6xl',
      title:
        'font-display font-stretch-condensed text-2xl leading-tight font-bold tracking-tight uppercase sm:text-3xl',
      name: 'font-display text-xl leading-snug font-semibold tracking-tight sm:text-2xl',
      heading: 'font-mono text-sm leading-snug font-semibold tracking-chrome uppercase',
      lead: 'font-mono text-lg leading-relaxed',
      body: 'font-mono text-base leading-relaxed',
      label: 'font-mono text-[0.6875rem] leading-none font-medium tracking-label uppercase',
      readout: 'font-mono text-2xl leading-none font-semibold tracking-tight tabular-nums',
      meta: 'font-mono text-xs leading-normal tracking-normal',
      caption: 'font-mono text-xs leading-relaxed',
    },
    tone: {
      ink: 'text-ink',
      muted: 'text-ink-muted',
      faint: 'text-ink-faint',
      signal: 'text-signal',
      ok: 'text-ok',
      warn: 'text-warn',
      alert: 'text-alert',
      neutral: 'text-ink',
      inherit: '',
    },
    weight: {
      regular: 'font-normal',
      medium: 'font-medium',
      semibold: 'font-semibold',
      bold: 'font-bold',
    },
    align: {
      start: 'text-left',
      center: 'text-center',
      end: 'text-right',
    },
    truncate: {
      true: 'truncate',
      false: '',
    },
    numeric: {
      true: 'tabular-nums',
      false: '',
    },
    balance: {
      true: 'text-balance',
      false: '',
    },
  },
  defaultVariants: {
    variant: 'body',
    tone: 'ink',
    truncate: false,
    numeric: false,
    balance: false,
  },
});

export type TextVariant = NonNullable<VariantProps<typeof textVariants>['variant']>;

/**
 * Element each variant renders as when `as` is not given.
 *
 * Override with `as` whenever the document outline demands it — in particular
 * the page's single `h1`.
 */
const DEFAULT_ELEMENT: Record<TextVariant, TextElement> = {
  display: 'h2',
  title: 'h3',
  name: 'h3',
  heading: 'h4',
  lead: 'p',
  body: 'p',
  label: 'span',
  readout: 'span',
  meta: 'span',
  caption: 'p',
};

export interface TextProps
  extends Omit<HTMLAttributes<HTMLElement>, 'color'>,
    VariantProps<typeof textVariants> {
  as?: TextElement;
  className?: string;
  children?: ReactNode;
  ref?: Ref<HTMLElement>;
  /** Valid when `as="label"`. */
  htmlFor?: string;
  /** Valid when `as="time"`. */
  dateTime?: string;
}

export function Text({
  as,
  variant = 'body',
  tone,
  weight,
  align,
  truncate,
  numeric,
  balance,
  className,
  children,
  ref,
  ...rest
}: TextProps) {
  const Component = (as ?? DEFAULT_ELEMENT[variant ?? 'body']) as ElementType;

  return (
    <Component
      className={cn(
        textVariants({ variant, tone, weight, align, truncate, numeric, balance }),
        className,
      )}
      ref={ref}
      {...rest}
    >
      {children}
    </Component>
  );
}
