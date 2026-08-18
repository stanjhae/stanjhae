import { cva, type VariantProps } from 'class-variance-authority';
import type { ElementType, HTMLAttributes, ReactNode, Ref } from 'react';

import { cn } from '@/lib/cn';

import type { BoxElement } from './Box';
import { Scanline } from './Scanline';
import { StatusPill, type StatusPillProps } from './StatusPill';
import { Text } from './Text';
import type { Tone } from './tone';

/* ── Frame ──────────────────────────────────────────────────────────────── */

const panelVariants = cva('relative isolate min-w-0 rounded-panel border', {
  variants: {
    tone: {
      neutral: 'border-line',
      signal: 'border-signal/45',
      ok: 'border-ok/45',
      warn: 'border-warn/45',
      alert: 'border-alert/45',
    },
    elevation: {
      raised: 'bg-surface-raised',
      sunken: 'bg-surface-sunken',
      flush: 'bg-transparent',
    },
    interactive: {
      true: 'motion-safe:transition-colors hover:border-line-strong focus-within:border-signal/70',
      false: '',
    },
  },
  defaultVariants: { tone: 'neutral', elevation: 'raised', interactive: false },
});

const bodyVariants = cva('min-w-0', {
  variants: {
    padding: {
      none: 'p-0',
      sm: 'p-3',
      md: 'p-4',
      lg: 'p-6',
    },
  },
  defaultVariants: { padding: 'md' },
});

export type PanelTone = Tone;
export type PanelElevation = NonNullable<VariantProps<typeof panelVariants>['elevation']>;
export type PanelPadding = NonNullable<VariantProps<typeof bodyVariants>['padding']>;

/* ── Corner ticks ───────────────────────────────────────────────────────── */

const TICK_CORNERS = [
  'top-0 left-0 border-t border-l',
  'top-0 right-0 border-t border-r',
  'bottom-0 left-0 border-b border-l',
  'bottom-0 right-0 border-b border-r',
] as const;

export interface PanelTicksProps {
  tone?: Tone;
  className?: string;
}

/** Decorative registration brackets in the four corners of a panel. */
export function PanelTicks({ tone = 'signal', className }: PanelTicksProps) {
  return (
    <span aria-hidden className={cn('pointer-events-none absolute inset-0 z-10', className)}>
      {TICK_CORNERS.map((corner) => (
        <span
          key={corner}
          className={cn('absolute h-2 w-2', corner, {
            'border-line-strong': tone === 'neutral',
            'border-signal': tone === 'signal',
            'border-ok': tone === 'ok',
            'border-warn': tone === 'warn',
            'border-alert': tone === 'alert',
          })}
        />
      ))}
    </span>
  );
}

/* ── Header ─────────────────────────────────────────────────────────────── */

export interface PanelHeaderProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  /** Panel name, rendered in the `heading` type variant. */
  title?: ReactNode;
  /** Short designator shown before the title, e.g. "MOD-02". */
  code?: string;
  /** Convenience status badge on the right. */
  status?: PanelStatus;
  /** Arbitrary right-aligned content (controls, counters, a second pill). */
  accessory?: ReactNode;
  tone?: Tone;
  className?: string;
  children?: ReactNode;
}

export interface PanelStatus {
  label: string;
  tone?: Tone;
  pulse?: boolean;
  dot?: StatusPillProps['dot'];
}

/**
 * Panel header bar.
 *
 * Rendered automatically when `Panel` receives any of `title` / `code` /
 * `status` / `headerAccessory`. Use directly only when composing a header that
 * those props cannot express.
 */
export function PanelHeader({
  title,
  code,
  status,
  accessory,
  tone = 'neutral',
  className,
  children,
  ...rest
}: PanelHeaderProps) {
  return (
    <header
      className={cn(
        'flex min-h-9 items-center justify-between gap-3 border-b px-3 py-2',
        {
          'border-line': tone === 'neutral',
          'border-signal/45': tone === 'signal',
          'border-ok/45': tone === 'ok',
          'border-warn/45': tone === 'warn',
          'border-alert/45': tone === 'alert',
        },
        className,
      )}
      {...rest}
    >
      {children ?? (
        <>
          <span className="flex min-w-0 items-center gap-2">
            {code === undefined ? null : (
              <Text variant="label" as="span" tone="faint" className="shrink-0">
                {code}
              </Text>
            )}
            {title === undefined ? null : (
              <Text
                variant="heading"
                as="h2"
                tone={tone === 'neutral' ? 'ink' : tone}
                truncate
                className="min-w-0"
              >
                {title}
              </Text>
            )}
          </span>
          <span className="flex shrink-0 items-center gap-2">
            {status === undefined ? null : (
              <StatusPill
                label={status.label}
                tone={status.tone ?? 'neutral'}
                pulse={status.pulse ?? false}
                dot={status.dot ?? true}
              />
            )}
            {accessory}
          </span>
        </>
      )}
    </header>
  );
}

/* ── Body / footer ──────────────────────────────────────────────────────── */

export interface PanelBodyProps extends HTMLAttributes<HTMLDivElement> {
  padding?: PanelPadding;
  className?: string;
  children?: ReactNode;
}

export function PanelBody({ padding, className, children, ...rest }: PanelBodyProps) {
  return (
    <div className={cn(bodyVariants({ padding }), className)} {...rest}>
      {children}
    </div>
  );
}

export interface PanelFooterProps extends HTMLAttributes<HTMLElement> {
  className?: string;
  children?: ReactNode;
}

export function PanelFooter({ className, children, ...rest }: PanelFooterProps) {
  return (
    <footer
      className={cn('flex items-center gap-3 border-t border-line px-3 py-2', className)}
      {...rest}
    >
      {children}
    </footer>
  );
}

/* ── Panel ──────────────────────────────────────────────────────────────── */

export interface PanelProps
  extends Omit<HTMLAttributes<HTMLElement>, 'title'>,
    VariantProps<typeof panelVariants> {
  as?: BoxElement;
  tone?: Tone;
  elevation?: PanelElevation;
  /** Body padding. Use `none` when the body is a table or an edge-to-edge canvas. */
  padding?: PanelPadding;

  title?: ReactNode;
  code?: string;
  status?: PanelStatus;
  headerAccessory?: ReactNode;
  footer?: ReactNode;

  /** Registration brackets in the corners. */
  ticks?: boolean;
  /** CRT overlay across the whole frame. */
  scanlines?: boolean;

  className?: string;
  bodyClassName?: string;
  children?: ReactNode;
  ref?: Ref<HTMLElement>;
}

/**
 * The console window frame — the load-bearing visual primitive.
 *
 * Two ways to use it, both supported:
 *
 * 1. Props-driven (preferred, covers most cases):
 *
 *    <Panel code="MOD-02" title="DEPLOYMENTS" tone="signal"
 *           status={{ label: 'LIVE', tone: 'ok', pulse: true }} ticks>
 *      …
 *    </Panel>
 *
 * 2. Composed, when the header needs custom structure — pass `padding="none"`
 *    and supply `<PanelHeader>` / `<PanelBody>` / `<PanelFooter>` as children.
 *    They are also reachable as `Panel.Header`, `Panel.Body`, `Panel.Footer`.
 *    With `padding="none"` the children are rendered directly into the frame
 *    with no wrapper element.
 */
export function Panel({
  as = 'section',
  tone = 'neutral',
  elevation,
  padding = 'md',
  title,
  code,
  status,
  headerAccessory,
  footer,
  ticks = false,
  scanlines = false,
  interactive,
  className,
  bodyClassName,
  children,
  ref,
  ...rest
}: PanelProps) {
  const Component = as as ElementType;
  const hasHeader =
    title !== undefined ||
    code !== undefined ||
    status !== undefined ||
    headerAccessory !== undefined;

  return (
    <Component
      className={cn(panelVariants({ tone, elevation, interactive }), className)}
      ref={ref}
      {...rest}
    >
      {ticks ? <PanelTicks tone={tone} /> : null}
      {scanlines ? <Scanline variant="scanlines" intensity="subtle" rounded /> : null}

      {hasHeader ? (
        <PanelHeader
          title={title}
          code={code}
          status={status}
          accessory={headerAccessory}
          tone={tone}
        />
      ) : null}

      {padding === 'none' && bodyClassName === undefined ? (
        children
      ) : (
        <PanelBody padding={padding} className={bodyClassName}>
          {children}
        </PanelBody>
      )}

      {footer === undefined ? null : <PanelFooter>{footer}</PanelFooter>}
    </Component>
  );
}

Panel.Header = PanelHeader;
Panel.Body = PanelBody;
Panel.Footer = PanelFooter;
Panel.Ticks = PanelTicks;
