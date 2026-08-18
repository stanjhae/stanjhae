import { cva, type VariantProps } from 'class-variance-authority';
import type { ElementType, HTMLAttributes, ReactNode, Ref } from 'react';

import { cn } from '@/lib/cn';

import { Icon } from './Icon';
import type { Tone } from './tone';

const chipVariants = cva(
  'inline-flex max-w-full items-center gap-1.5 rounded-panel border font-mono leading-none tracking-chrome whitespace-nowrap',
  {
    variants: {
      tone: {
        neutral: '',
        signal: '',
        ok: '',
        warn: '',
        alert: '',
      },
      variant: {
        outline: 'bg-transparent',
        solid: '',
        ghost: 'border-transparent bg-transparent',
      },
      size: {
        sm: 'px-1.5 py-1 text-[0.625rem]',
        md: 'px-2.5 py-1.5 text-xs',
      },
      uppercase: {
        true: 'uppercase',
        false: '',
      },
    },
    compoundVariants: [
      { variant: 'outline', tone: 'neutral', class: 'border-line text-ink-muted' },
      { variant: 'outline', tone: 'signal', class: 'border-signal/50 text-signal' },
      { variant: 'outline', tone: 'ok', class: 'border-ok/50 text-ok' },
      { variant: 'outline', tone: 'warn', class: 'border-warn/50 text-warn' },
      { variant: 'outline', tone: 'alert', class: 'border-alert/50 text-alert' },

      { variant: 'solid', tone: 'neutral', class: 'border-line bg-surface-sunken text-ink' },
      { variant: 'solid', tone: 'signal', class: 'border-signal bg-signal text-on-signal' },
      { variant: 'solid', tone: 'ok', class: 'border-ok/20 bg-ok/15 text-ok' },
      { variant: 'solid', tone: 'warn', class: 'border-warn/20 bg-warn/15 text-warn' },
      { variant: 'solid', tone: 'alert', class: 'border-alert/20 bg-alert/15 text-alert' },

      { variant: 'ghost', tone: 'neutral', class: 'text-ink-muted' },
      { variant: 'ghost', tone: 'signal', class: 'text-signal' },
      { variant: 'ghost', tone: 'ok', class: 'text-ok' },
      { variant: 'ghost', tone: 'warn', class: 'text-warn' },
      { variant: 'ghost', tone: 'alert', class: 'text-alert' },
    ],
    defaultVariants: { tone: 'neutral', variant: 'outline', size: 'sm', uppercase: false },
  },
);

export type ChipElement = 'span' | 'li' | 'a' | 'button';

export interface ChipProps
  extends Omit<HTMLAttributes<HTMLElement>, 'children'>,
    VariantProps<typeof chipVariants> {
  as?: ChipElement;
  /** Chip text. Use `children` instead when you need mixed content. */
  label?: string;
  children?: ReactNode;
  tone?: Tone;
  /** Optional leading MDI path. Sized by the chip's own font size. */
  iconPath?: string;
  /** Required when `as="a"`. */
  href?: string;
  className?: string;
  ref?: Ref<HTMLElement>;
}

/** Compact tag — tech stack items, category markers, metadata. */
export function Chip({
  as = 'span',
  label,
  children,
  tone = 'neutral',
  variant,
  size,
  uppercase,
  iconPath,
  className,
  ref,
  ...rest
}: ChipProps) {
  const Component = as as ElementType;

  return (
    <Component
      className={cn(chipVariants({ tone, variant, size, uppercase }), className)}
      ref={ref}
      {...rest}
    >
      {iconPath === undefined ? null : <Icon path={iconPath} />}
      <span className="min-w-0 truncate">{children ?? label}</span>
    </Component>
  );
}
