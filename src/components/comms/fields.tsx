import type {
  AnchorHTMLAttributes,
  ButtonHTMLAttributes,
  FormEventHandler,
  InputHTMLAttributes,
  ReactNode,
  Ref,
  TextareaHTMLAttributes,
} from 'react';

import { HStack, Icon, Text, VStack } from '@/components/primitives';
import { cn } from '@/lib/cn';
import type { Tone } from '@/components/primitives';

/**
 * Console form controls.
 *
 * `src/components/primitives` is read-only to this module and has no input,
 * textarea or button, so these live here as a local extension in the same
 * idiom: token colours, `cn` object notation, named parameters. They are the
 * only place in the comms module that touches a raw element, which is the
 * point — everything above them composes primitives.
 */

const CONTROL_CLASS = cn(
  'w-full rounded-panel border border-line bg-surface-sunken px-3 py-2.5',
  'font-mono text-sm text-ink placeholder:text-ink-faint',
  'motion-safe:transition-colors hover:border-line-strong',
  'focus-visible:border-signal aria-[invalid=true]:border-alert',
  'disabled:cursor-not-allowed disabled:opacity-60',
);

export interface ConsoleInputProps extends InputHTMLAttributes<HTMLInputElement> {
  ref?: Ref<HTMLInputElement>;
}

export function ConsoleInput({ className, ...rest }: ConsoleInputProps) {
  return <input className={cn(CONTROL_CLASS, className)} {...rest} />;
}

export interface ConsoleTextAreaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  ref?: Ref<HTMLTextAreaElement>;
}

export function ConsoleTextArea({ className, ...rest }: ConsoleTextAreaProps) {
  return <textarea className={cn(CONTROL_CLASS, 'resize-y leading-relaxed', className)} {...rest} />;
}

export interface ConsoleLinkProps {
  href: string;
  children: ReactNode;
  className?: string;
  rel?: AnchorHTMLAttributes<HTMLAnchorElement>['rel'];
  target?: AnchorHTMLAttributes<HTMLAnchorElement>['target'];
  label?: string;
}

/** Bare anchor with class passthrough, for rows that are themselves the link. */
export function ConsoleLink({ href, children, className, rel, target, label }: ConsoleLinkProps) {
  return (
    <a href={href} className={className} rel={rel} target={target} aria-label={label}>
      {children}
    </a>
  );
}

export interface ConsoleFormProps {
  onSubmit: FormEventHandler<HTMLFormElement>;
  children: ReactNode;
  className?: string;
  /** Ties the form to its visible heading. */
  labelledBy?: string;
  ref?: Ref<HTMLFormElement>;
}

/** Native form with browser validation off — the schema is the only gate. */
export function ConsoleForm({
  onSubmit,
  children,
  className,
  labelledBy,
  ref,
}: ConsoleFormProps) {
  return (
    <form noValidate onSubmit={onSubmit} className={className} aria-labelledby={labelledBy} ref={ref}>
      {children}
    </form>
  );
}

/* ── Field ──────────────────────────────────────────────────────────────── */

export interface FieldRenderArgs {
  id: string;
  invalid: boolean;
  /** Ids of the hint and, when present, the error — wire to `aria-describedby`. */
  describedBy: string;
}

export interface FieldProps {
  /** Form field name; also the id stem for the control, hint and error. */
  name: string;
  label: string;
  hint?: string;
  error?: string;
  /** Right-aligned readout beside the label, e.g. a character count. */
  meter?: ReactNode;
  children: (args: FieldRenderArgs) => ReactNode;
}

/**
 * Label, control and message, wired together.
 *
 * The control is a render prop so the ids can only ever be attached once and
 * `aria-describedby` cannot drift out of sync with what is actually rendered.
 */
export function Field({ name, label, hint, error, meter, children }: FieldProps) {
  const id = `tx-${name}`;
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const invalid = error !== undefined;

  const describedBy = cn(hint === undefined ? undefined : hintId, invalid ? errorId : undefined);

  return (
    <VStack gap="sm">
      <HStack gap="md" justify="between">
        <Text
          as="label"
          variant="label"
          htmlFor={id}
          tone={invalid ? 'alert' : 'muted'}
          className="min-w-0"
        >
          {label}
        </Text>
        {meter}
      </HStack>

      {children({ id, invalid, describedBy })}

      {hint === undefined ? null : (
        <Text id={hintId} variant="caption" as="p" tone="faint">
          {hint}
        </Text>
      )}

      {invalid ? (
        <Text id={errorId} variant="caption" as="p" tone="alert" role="alert">
          {error}
        </Text>
      ) : null}
    </VStack>
  );
}

/* ── Action ─────────────────────────────────────────────────────────────── */

const ACTION_BASE = cn(
  'inline-flex items-center justify-center gap-2 rounded-panel border px-4 py-2.5',
  'font-mono text-xs tracking-chrome uppercase',
  'motion-safe:transition-colors disabled:cursor-not-allowed disabled:opacity-50',
);

export interface ConsoleActionProps {
  label: string;
  iconPath?: string;
  tone?: Extract<Tone, 'neutral' | 'signal'>;
  /** Renders an anchor instead of a button. */
  href?: string;
  type?: ButtonHTMLAttributes<HTMLButtonElement>['type'];
  disabled?: boolean;
  onClick?: () => void;
  className?: string;
  rel?: AnchorHTMLAttributes<HTMLAnchorElement>['rel'];
  target?: AnchorHTMLAttributes<HTMLAnchorElement>['target'];
}

/** Console button. Becomes an anchor when `href` is supplied, which `mailto:` needs. */
export function ConsoleAction({
  label,
  iconPath,
  tone = 'neutral',
  href,
  type = 'button',
  disabled = false,
  onClick,
  className,
  rel,
  target,
}: ConsoleActionProps) {
  const classes = cn(
    ACTION_BASE,
    {
      'border-line bg-surface-sunken text-ink hover:border-line-strong': tone === 'neutral',
      'border-signal bg-signal text-on-signal hover:bg-signal/90': tone === 'signal',
    },
    className,
  );

  const content = (
    <>
      {iconPath === undefined ? null : <Icon path={iconPath} className="text-base" />}
      {label}
    </>
  );

  if (href !== undefined) {
    return (
      <a className={classes} href={href} rel={rel} target={target}>
        {content}
      </a>
    );
  }

  return (
    <button className={classes} type={type} disabled={disabled} onClick={onClick}>
      {content}
    </button>
  );
}
