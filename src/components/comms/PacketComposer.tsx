'use client';

import { mdiCheckCircleOutline, mdiEmailFastOutline, mdiShieldAlertOutline } from '@mdi/js';
import { useEffect, useRef, useState, useTransition } from 'react';
import { useForm, useWatch, type FieldErrors, type Resolver } from 'react-hook-form';

import { transmit } from '@/app/actions/transmission';
import {
  Box,
  Divider,
  HStack,
  Icon,
  Panel,
  StatusPill,
  Text,
  VStack,
} from '@/components/primitives';
import { cn } from '@/lib/cn';

import { ConsoleAction, ConsoleForm, ConsoleInput, ConsoleTextArea, Field } from './fields';
import {
  CALLSIGN_MAX,
  MESSAGE_MAX,
  MESSAGE_MIN,
  failedTransmission,
  toFieldErrors,
  transmissionSchema,
  type TransmissionField,
  type TransmissionInput,
  type TransmissionReceipt,
} from './schema';

/**
 * Zod behind react-hook-form without `@hookform/resolvers`.
 *
 * The resolver callback's shape is dictated by react-hook-form, so it is
 * positional by necessity; the factory around it is not.
 */
function createTransmissionResolver(): Resolver<TransmissionInput> {
  return async (values) => {
    const parsed = transmissionSchema.safeParse(values);
    if (parsed.success) {
      return { values: parsed.data, errors: {} };
    }

    const messages = toFieldErrors({ error: parsed.error });
    const errors: FieldErrors<TransmissionInput> = {};

    (Object.keys(messages) as TransmissionField[]).forEach((field) => {
      const message = messages[field];
      if (message === undefined) return;
      errors[field] = { type: 'schema', message };
    });

    return { values: {}, errors };
  };
}

const EMPTY_PACKET: TransmissionInput = { callsign: '', channel: '', message: '' };

const resolver = createTransmissionResolver();

/**
 * The transmission composer.
 *
 * Validation runs twice on purpose — once here for immediate feedback, once in
 * the server action against the same schema. What it never does is claim
 * delivery: there is no mail provider behind this console, so a validated
 * packet is handed to the operator's own mail client, and the UI says so before
 * you type a character rather than after you press send.
 */
export function PacketComposer() {
  const [receipt, setReceipt] = useState<TransmissionReceipt | null>(null);
  const [pending, startTransition] = useTransition();
  const receiptRef = useRef<HTMLElement>(null);

  const {
    register,
    handleSubmit,
    setError,
    control,
    formState: { errors, isSubmitted },
  } = useForm<TransmissionInput>({
    resolver,
    defaultValues: EMPTY_PACKET,
    mode: 'onSubmit',
    reValidateMode: 'onBlur',
  });

  const callsign = useWatch({ control, name: 'callsign' });
  const channel = useWatch({ control, name: 'channel' });
  const message = useWatch({ control, name: 'message' });

  useEffect(() => {
    if (receipt === null) return;
    receiptRef.current?.focus();
  }, [receipt]);

  const onSubmit = handleSubmit((values) => {
    setReceipt(null);
    startTransition(async () => {
      try {
        const next = await transmit({ payload: values });

        if (next.outcome === 'rejected') {
          (Object.keys(next.fieldErrors) as TransmissionField[]).forEach((field) => {
            const serverMessage = next.fieldErrors[field];
            if (serverMessage === undefined) return;
            setError(field, { type: 'server', message: serverMessage });
          });
        }

        setReceipt(next);
      } catch {
        setReceipt(failedTransmission());
      }
    });
  });

  const state = pending
    ? 'Validating'
    : receipt === null
      ? isSubmitted
        ? 'Held'
        : 'Draft'
      : receipt.outcome === 'validated'
        ? 'Validated'
        : receipt.outcome === 'failed'
          ? 'Failed'
          : 'Rejected';

  const headers: { label: string; value: string }[] = [
    { label: 'From', value: callsign.trim() === '' ? '—' : callsign.trim() },
    { label: 'Reply-to', value: channel.trim() === '' ? '—' : channel.trim() },
    { label: 'Length', value: `${message.length}` },
    { label: 'State', value: state },
  ];

  return (
    <Panel
      code="TX-01"
      title="Packet composer"
      padding="none"
      ticks
      status={{
        label: 'Relay: none',
        tone: 'warn',
        dot: true,
      }}
    >
      <Box
        as="ul"
        className="border-line bg-line grid grid-cols-2 gap-px border-b lg:grid-cols-4"
      >
        {headers.map((header) => (
          <VStack as="li" key={header.label} gap="xs" className="bg-surface-sunken px-3 py-2">
            <Text variant="label" as="span" tone="faint">
              {header.label}
            </Text>
            <Text
              variant="caption"
              as="span"
              tone={header.label === 'State' ? 'ink' : 'muted'}
              truncate
              numeric
            >
              {header.value}
            </Text>
          </VStack>
        ))}
      </Box>

      <Panel.Body padding="lg">
        <ConsoleForm onSubmit={onSubmit}>
          <VStack gap="xl">
            <Field
              name="callsign"
              label="Callsign"
              hint="Your name, however you want it to arrive."
              error={errors.callsign?.message}
              meter={
                <Text variant="label" as="span" tone="faint" numeric>
                  {`${callsign.length}/${CALLSIGN_MAX}`}
                </Text>
              }
            >
              {({ id, invalid, describedBy }) => (
                <ConsoleInput
                  id={id}
                  type="text"
                  autoComplete="name"
                  placeholder="Ada Lovelace"
                  aria-invalid={invalid}
                  aria-describedby={describedBy}
                  {...register('callsign')}
                />
              )}
            </Field>

            <Field
              name="channel"
              label="Return channel"
              hint="Where the reply goes."
              error={errors.channel?.message}
            >
              {({ id, invalid, describedBy }) => (
                <ConsoleInput
                  id={id}
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  aria-invalid={invalid}
                  aria-describedby={describedBy}
                  {...register('channel')}
                />
              )}
            </Field>

            <Field
              name="message"
              label="Payload"
              hint={`Minimum ${MESSAGE_MIN} characters.`}
              error={errors.message?.message}
              meter={
                <Text
                  variant="label"
                  as="span"
                  numeric
                  tone={message.length > MESSAGE_MAX ? 'alert' : 'faint'}
                >
                  {`${message.length}/${MESSAGE_MAX}`}
                </Text>
              }
            >
              {({ id, invalid, describedBy }) => (
                <ConsoleTextArea
                  id={id}
                  rows={7}
                  placeholder="What are you building, and where does it need to go?"
                  aria-invalid={invalid}
                  aria-describedby={describedBy}
                  {...register('message')}
                />
              )}
            </Field>

            <Divider />

            <HStack gap="sm" align="start">
              <Icon path={mdiShieldAlertOutline} className="text-warn mt-0.5 text-base" />
              <Text variant="caption" as="p" tone="muted">
                This console has no mail provider behind it. Submitting validates your packet on the
                server, stores nothing, and hands the composed message to your own mail client —
                which is the step that actually delivers it.
              </Text>
            </HStack>

            <HStack gap="md" wrap>
              <ConsoleAction
                label={pending ? 'Validating…' : 'Validate packet'}
                type="submit"
                tone="neutral"
                disabled={pending}
                iconPath={mdiCheckCircleOutline}
              />
            </HStack>
          </VStack>
        </ConsoleForm>

        <Box
          ref={receiptRef}
          tabIndex={-1}
          role="status"
          aria-live="polite"
          className={cn('mt-6 outline-none', { 'sr-only': receipt === null })}
        >
          {receipt === null ? (
            <Text variant="caption" as="p" tone="faint">
              No packet submitted.
            </Text>
          ) : (
            <Panel
              elevation="sunken"
              padding="lg"
              tone={receipt.outcome === 'validated' ? 'neutral' : 'alert'}
            >
              <VStack gap="md">
                <HStack gap="sm" wrap>
                  <StatusPill
                    label={
                      receipt.outcome === 'validated'
                        ? 'Validated'
                        : receipt.outcome === 'failed'
                          ? 'Failed'
                          : 'Rejected'
                    }
                    tone={receipt.outcome === 'validated' ? 'ok' : 'alert'}
                    size="md"
                  />
                  <StatusPill label="Not transmitted" tone="warn" size="md" />
                  {receipt.packetId === null ? null : (
                    <Text variant="label" as="span" tone="faint" numeric>
                      {receipt.packetId}
                    </Text>
                  )}
                  {receipt.byteLength === null ? null : (
                    <Text variant="label" as="span" tone="faint" numeric>
                      {`${receipt.byteLength} bytes`}
                    </Text>
                  )}
                </HStack>

                {receipt.outcome === 'validated' ? (
                  <>
                    <Text variant="body" as="p" tone="muted">
                      The packet passed server-side validation and was then discarded — nothing was
                      sent and nothing was stored. One more step actually delivers it.
                    </Text>
                    {receipt.mailtoHref === null ? null : (
                      <HStack gap="md" wrap>
                        <ConsoleAction
                          label="Open in mail client"
                          href={receipt.mailtoHref}
                          tone="signal"
                          iconPath={mdiEmailFastOutline}
                        />
                      </HStack>
                    )}
                  </>
                ) : (
                  <Text variant="body" as="p" tone="muted">
                    {receipt.outcome === 'failed'
                      ? (receipt.notice ??
                        'The relay threw before a receipt could be written. Nothing was sent or stored.')
                      : 'The server rejected the packet. The fields above carry the specifics.'}
                  </Text>
                )}
              </VStack>
            </Panel>
          )}
        </Box>
      </Panel.Body>
    </Panel>
  );
}
