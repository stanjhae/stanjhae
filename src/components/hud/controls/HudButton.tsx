import { cva, type VariantProps } from 'class-variance-authority';
import type { ButtonHTMLAttributes, ReactNode, Ref } from 'react';

import { Icon, type Tone } from '@/components/primitives';
import { cn } from '@/lib/cn';

/**
 * LOCAL CONTROL PRIMITIVE.
 *
 * `src/components/primitives` has no button — `Chip` can render as one, but it
 * cannot take `type`, `aria-pressed` or `disabled`, which every control in the
 * chrome needs. Rather than edit the shared primitives layer, the shell keeps
 * its own button here. It follows the same rules as the real primitives: cva
 * variants, `cn` object notation, semantic tokens only, sized by font size.
 *
 * If this ever moves into `src/components/primitives`, nothing in the shell
 * changes but the import.
 */

const buttonVariants = cva(
  cn(
    'inline-flex shrink-0 items-center justify-center gap-1.5 rounded-panel border font-mono',
    'leading-none tracking-chrome whitespace-nowrap select-none',
    'motion-safe:transition-colors motion-safe:duration-150',
    'disabled:pointer-events-none disabled:opacity-40',
  ),
  {
    variants: {
      variant: {
        /* Status-bar and rail controls: no frame until you reach for them. */
        chrome: 'border-transparent bg-transparent hover:bg-surface-raised',
        outline: 'border-line bg-transparent hover:border-line-strong hover:bg-surface-raised',
        solid: 'border-line bg-surface-raised hover:border-line-strong',
        ghost: 'border-transparent bg-transparent hover:opacity-80',
      },
      tone: {
        neutral: 'text-ink-muted hover:text-ink',
        signal: 'text-signal hover:text-signal',
        ok: 'text-ok',
        warn: 'text-warn',
        alert: 'text-alert',
      },
      size: {
        /* Icon-only chrome controls. Square, thumb-reachable at 32px. */
        sm: 'h-8 min-w-8 px-2 text-[0.625rem]',
        md: 'h-9 min-w-9 px-2.5 text-[0.6875rem]',
        lg: 'h-11 min-w-11 px-4 text-xs',
      },
      uppercase: {
        true: 'uppercase',
        false: '',
      },
      full: {
        true: 'w-full',
        false: '',
      },
    },
    defaultVariants: {
      variant: 'chrome',
      tone: 'neutral',
      size: 'sm',
      uppercase: true,
      full: false,
    },
  },
);

export interface HudButtonProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'type'>,
    VariantProps<typeof buttonVariants> {
  /**
   * Accessible name. Also the visible text unless `iconOnly` is set, in which
   * case it becomes the `aria-label` — so an icon-only control is never
   * nameless.
   */
  label: string;
  /** Overrides `label` as the visible content when the text needs structure. */
  children?: ReactNode;
  /** MDI path, rendered at the button's own font size. */
  iconPath?: string;
  iconOnly?: boolean;
  tone?: Tone;
  /** Reads as engaged: the signal token, which is reserved for meaning. */
  active?: boolean;
  className?: string;
  ref?: Ref<HTMLButtonElement>;
}

export function HudButton({
  label,
  children,
  iconPath,
  iconOnly = false,
  variant,
  tone,
  size,
  uppercase,
  full,
  active = false,
  className,
  ref,
  ...rest
}: HudButtonProps) {
  return (
    <button
      type="button"
      aria-label={iconOnly ? label : undefined}
      className={cn(
        buttonVariants({ variant, tone, size, uppercase, full }),
        {
          'border-signal/45 bg-signal/10 text-signal hover:text-signal': active,
          'px-0': iconOnly,
        },
        className,
      )}
      ref={ref}
      {...rest}
    >
      {iconPath === undefined ? null : <Icon path={iconPath} className="text-sm" />}
      {iconOnly ? null : (children ?? <span className="min-w-0 truncate">{label}</span>)}
    </button>
  );
}
