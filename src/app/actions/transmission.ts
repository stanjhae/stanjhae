'use server';

import {
  composeMailtoHref,
  measurePacket,
  toFieldErrors,
  transmissionSchema,
  type TransmissionReceipt,
} from '@/components/comms/schema';

/**
 * Validate a transmission packet on the server.
 *
 * This action deliberately does not send anything. No mail provider is
 * configured for this console, so pretending a message was delivered would be
 * the one dishonest thing on an otherwise fully sourced site. Instead it does
 * the two things it genuinely can:
 *
 *   1. Re-validates the packet server-side against the same schema the browser
 *      used, so client-side validation is a convenience rather than the only
 *      gate.
 *   2. Returns a fully composed `mailto:` target, which is the path that
 *      actually reaches the operator.
 *
 * Nothing is persisted and nothing is logged — there is no store to put it in,
 * and echoing a stranger's message into server output would be worse than
 * useless.
 */
export async function transmit({ payload }: { payload: unknown }): Promise<TransmissionReceipt> {
  const parsed = transmissionSchema.safeParse(payload);

  if (!parsed.success) {
    return {
      outcome: 'rejected',
      relay: 'none',
      fieldErrors: toFieldErrors({ error: parsed.error }),
      packetId: null,
      byteLength: null,
      mailtoHref: null,
    };
  }

  const input = parsed.data;

  return {
    outcome: 'validated',
    relay: 'none',
    fieldErrors: {},
    packetId: `TX-${Date.now().toString(36).toUpperCase()}`,
    byteLength: measurePacket({ input }),
    mailtoHref: composeMailtoHref({ input }),
  };
}
