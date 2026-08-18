import { cva, type VariantProps } from 'class-variance-authority';
import type { HTMLAttributes, Ref } from 'react';

import { cn } from '@/lib/cn';

import type { Tone } from './tone';

const pillVariants = cva(
  'inline-flex items-center gap-1.5 rounded-pill border font-mono leading-none font-medium tracking-label uppercase',
  {
    variants: {
      tone: {
        neutral: 'border-line text-ink-muted',
        signal: 'border-signal/40 text-signal',
        ok: 'border-ok/40 text-ok',
        warn: 'border-warn/40 text-warn',
        alert: 'border-alert/40 text-alert',
      },
      size: {
        sm: 'px-2 py-1 text-[0.5625rem]',
        md: 'px-2.5 py-1.5 text-[0.6875rem]',
      },
    },
    defaultVariants: { tone: 'neutral', size: 'sm' },
  },
);

const dotVariants = cva('h-1.5 w-1.5 shrink-0 rounded-pill', {
  variants: {
    tone: {
      neutral: 'bg-ink-faint',
      signal: 'bg-signal',
      ok: 'bg-ok',
      warn: 'bg-warn',
      alert: 'bg-alert',
    },
  },
  defaultVariants: { tone: 'neutral' },
});

export interface StatusPillProps
  extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'>,
    VariantProps<typeof pillVariants> {
  label: string;
  tone?: Tone;
  /** Show the leading status dot. */
  dot?: boolean;
  /** Pulse the dot to read as "live". Suppressed under `prefers-reduced-motion`. */
  pulse?: boolean;
  className?: string;
  ref?: Ref<HTMLSpanElement>;
}

/** Small state badge. Used standalone and inside `Panel`'s header bar. */
export function StatusPill({
  label,
  tone = 'neutral',
  size,
  dot = true,
  pulse = false,
  className,
  ref,
  ...rest
}: StatusPillProps) {
  return (
    <span className={cn(pillVariants({ tone, size }), className)} ref={ref} {...rest}>
      {dot ? (
        <span
          aria-hidden
          className={cn(dotVariants({ tone }), { 'motion-safe:animate-pulse': pulse })}
        />
      ) : null}
      {label}
    </span>
  );
}
