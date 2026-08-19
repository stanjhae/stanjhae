'use client';

import { mdiArrowTopRight } from '@mdi/js';
import type { MouseEvent } from 'react';

import { Box, HStack, Icon, StatusPill, Text, VStack } from '@/components/primitives';
import { cn } from '@/lib/cn';

import { useServiceLock } from './ServiceRack';
import { STATUS_LABEL, STATUS_TONE } from './service';
import { formatAudienceUnit, formatScaleReadout, type ScaleContact, type ScaleField } from './scale-field';

function isModifiedClick({
  event,
}: {
  event: Pick<MouseEvent, 'button' | 'metaKey' | 'ctrlKey' | 'shiftKey' | 'altKey'>;
}): boolean {
  return event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;
}

export interface ScaleFieldInstrumentProps {
  field: ScaleField;
}

/**
 * Three audience rows. Selecting one writes `?svc=` so the matching product
 * opens in the list below.
 */
export function ScaleFieldInstrument({ field }: ScaleFieldInstrumentProps) {
  const { isOpen, ensureOpen } = useServiceLock();

  return (
    <VStack as="ul" gap="none" className="divide-line divide-y">
      {field.headline.map((contact) => {
        const live = isOpen({ id: contact.id });
        return (
          <Box as="li" key={contact.id}>
            <AudienceRow
              contact={contact}
              live={live}
              onOpen={({ id }) => {
                ensureOpen({ id });
              }}
            />
          </Box>
        );
      })}
    </VStack>
  );
}

function AudienceRow({
  contact,
  live,
  onOpen,
}: {
  contact: ScaleContact;
  live: boolean;
  onOpen: ({ id }: { id: string }) => void;
}) {
  const metric = contact.metric;

  return (
    <HStack
      as="a"
      href={`#${contact.id}`}
      gap="lg"
      align="center"
      justify="between"
      wrap
      full
      aria-expanded={live}
      onClick={(event) => {
        if (isModifiedClick({ event })) return;
        event.preventDefault();
        onOpen({ id: contact.id });
      }}
      className={cn(
        'px-5 py-6 no-underline md:px-6',
        'hover:bg-surface-sunken focus-visible:bg-surface-sunken',
        'focus-visible:outline-signal cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px]',
        'motion-safe:transition-colors',
        { 'bg-surface-sunken': live },
      )}
    >
      <VStack gap="sm" className="min-w-0 grow basis-40">
        <Text
          variant="name"
          as="span"
          tone="ink"
          className={cn('min-w-0', { 'text-signal': live })}
        >
          {contact.name}
        </Text>
        <HStack gap="sm" align="center" wrap>
          <Text variant="body" as="span" tone="muted">
            {metric === null ? 'No figure' : formatAudienceUnit({ metric })}
          </Text>
          <StatusPill label={STATUS_LABEL[contact.status]} tone={STATUS_TONE[contact.status]} />
        </HStack>
      </VStack>

      <HStack gap="md" align="center" className="shrink-0">
        <Text
          variant="readout"
          as="span"
          tone={live ? 'signal' : 'ink'}
          numeric
          aria-label={formatScaleReadout({ contact })}
        >
          {metric?.value ?? '—'}
        </Text>
        <Icon path={mdiArrowTopRight} className="text-signal text-xl" />
      </HStack>
    </HStack>
  );
}
