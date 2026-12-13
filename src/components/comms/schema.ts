import { z } from 'zod';

import { getContactChannel, identity } from '@/data/identity';

/**
 * The transmission contract.
 *
 * Shared verbatim by the client composer and the server action, so a packet
 * that passes in the browser passes on the server for exactly the same reasons.
 * Kept out of the `'use server'` module because that file may only export async
 * functions.
 */

export const CALLSIGN_MAX = 80;
export const CHANNEL_MAX = 160;
export const MESSAGE_MIN = 20;
export const MESSAGE_MAX = 2000;

/** C0 controls plus DEL. CR/LF survive `encodeURIComponent` and become real breaks. */
// oxlint-disable-next-line no-control-regex -- deliberately reject mail header control characters
const C0_AND_DEL = /[\u0000-\u001F\u007F]/g;
// oxlint-disable-next-line no-control-regex -- deliberately reject mail header control characters
const C0_EXCEPT_TAB_LF = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

/**
 * Strip control characters that `mailto:` will decode back into header breaks.
 * Callsign and channel reject every C0; the body may keep tab and newline.
 */
export function stripControlCharacters({
  value,
  allowLineBreaks = false,
}: {
  value: string;
  allowLineBreaks?: boolean;
}): string {
  if (allowLineBreaks) {
    return value.replace(/\r\n?/g, '\n').replace(C0_EXCEPT_TAB_LF, '');
  }
  return value.replace(C0_AND_DEL, '');
}

export const transmissionSchema = z.object({
  callsign: z
    .string()
    .transform((value) => stripControlCharacters({ value }))
    .pipe(
      z
        .string()
        .trim()
        .min(2, 'Name needs at least two characters.')
        .max(CALLSIGN_MAX, `Name is capped at ${CALLSIGN_MAX} characters.`),
    ),
  channel: z
    .string()
    .transform((value) => stripControlCharacters({ value }))
    .pipe(
      z
        .string()
        .trim()
        .min(1, 'An email is required — that is how I reply.')
        .max(CHANNEL_MAX, `Email is capped at ${CHANNEL_MAX} characters.`)
        .pipe(z.email('That does not look like an email address.')),
    ),
  message: z
    .string()
    .transform((value) => stripControlCharacters({ value, allowLineBreaks: true }))
    .pipe(
      z
        .string()
        .trim()
        .min(
          MESSAGE_MIN,
          `Give it at least ${MESSAGE_MIN} characters so there is something to read.`,
        )
        .max(MESSAGE_MAX, `Messages are capped at ${MESSAGE_MAX} characters.`),
    ),
});

export type TransmissionInput = z.infer<typeof transmissionSchema>;

export type TransmissionField = keyof TransmissionInput;

/**
 * What the server can honestly promise.
 *
 * `relay: 'none'` is a constant, not a placeholder. There is no mail provider
 * wired to this console, so the action validates and hands back a pre-composed
 * `mailto:` target — it never claims delivery.
 */
export interface TransmissionReceipt {
  outcome: 'validated' | 'rejected' | 'failed';
  relay: 'none';
  /** Per-field messages, empty when the packet validated. */
  fieldErrors: Partial<Record<TransmissionField, string>>;
  /** Short reference the operator can quote back. Null when rejected. */
  packetId: string | null;
  /** UTF-8 size of the validated packet. Null when rejected. */
  byteLength: number | null;
  /** The reliable path: a fully composed message in the operator's own mail client. */
  mailtoHref: string | null;
  /** Operator-facing copy when the action threw rather than returning a Zod result. */
  notice?: string;
}

/** Flatten a Zod failure into one message per field, first issue wins. */
export function toFieldErrors({
  error,
}: {
  error: z.ZodError<TransmissionInput>;
}): Partial<Record<TransmissionField, string>> {
  const errors: Partial<Record<TransmissionField, string>> = {};

  error.issues.forEach((issue) => {
    const field = issue.path[0];
    if (typeof field !== 'string') return;
    const key = field as TransmissionField;
    if (errors[key] !== undefined) return;
    errors[key] = issue.message;
  });

  return errors;
}

/** UTF-8 byte size of the packet as it would go on the wire. */
export function measurePacket({ input }: { input: TransmissionInput }): number {
  return new TextEncoder().encode(`${input.callsign}\n${input.channel}\n${input.message}`).length;
}

/**
 * The honest send path.
 *
 * Everything the operator typed, pre-composed into their own mail client. This
 * is the link that actually delivers; the composer above it is a validated,
 * styled surface onto the same message.
 */
export function composeMailtoHref({ input }: { input: TransmissionInput }): string {
  const address = getContactChannel({ id: 'email' })?.value ?? '';
  const callsign = stripControlCharacters({ value: input.callsign });
  const channel = stripControlCharacters({ value: input.channel });
  const message = stripControlCharacters({ value: input.message, allowLineBreaks: true });
  const subject = `Message from ${callsign}`;
  const body = `${message}\n\n— ${callsign}\nReply to: ${channel}\nSent via ${identity.callSign.toLowerCase()}.com`;

  return `mailto:${address}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export function failedTransmission({
  notice = 'The relay threw before a receipt could be written.',
}: {
  notice?: string;
} = {}): TransmissionReceipt {
  return {
    outcome: 'failed',
    relay: 'none',
    fieldErrors: {},
    packetId: null,
    byteLength: null,
    mailtoHref: null,
    notice,
  };
}
