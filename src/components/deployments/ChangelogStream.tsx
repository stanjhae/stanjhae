'use client';

import { mdiPlus } from '@mdi/js';

import { HStack, Icon, Text, VStack } from '@/components/primitives';
import { cn } from '@/lib/cn';
import { padNumber } from '@/lib/format';

import { useSequentialReveal } from './use-sequential-reveal';

export interface ChangelogStreamProps {
  /** The CV bullets for one engagement, in order. */
  lines: string[];
  /** Section caption above the stream. */
  label?: string;
}

/**
 * The changelog for a release, arriving line by line like a build log.
 *
 * The only client island in the deployments module. Every line is in the
 * server-rendered markup — the reveal is a class toggle, so assistive
 * technology and no-JS clients read the full list regardless.
 */
export function ChangelogStream({ lines, label = 'CHANGELOG' }: ChangelogStreamProps) {
  const { ref, isRevealed, pending } = useSequentialReveal({ count: lines.length });

  return (
    <VStack gap="sm" ref={ref}>
      <HStack gap="sm" justify="between">
        <Text variant="label" tone="faint" as="span">
          {label}
        </Text>
        <Text variant="label" tone="faint" as="span" numeric>
          {padNumber({ value: lines.length })} {lines.length === 1 ? 'ENTRY' : 'ENTRIES'}
        </Text>
      </HStack>

      <VStack as="ul" gap="sm" className="list-none">
        {lines.map((item, index) => (
          <HStack
            as="li"
            key={item}
            gap="sm"
            align="start"
            className={cn('motion-safe:transition-all motion-safe:duration-500 motion-safe:ease-out', {
              'opacity-0 motion-safe:translate-y-1': !isRevealed({ index }),
            })}
          >
            <HStack gap="xs" align="center" className="shrink-0 pt-[0.15rem]">
              <Text variant="caption" tone="faint" as="span" numeric>
                {padNumber({ value: index + 1 })}
              </Text>
              <Icon path={mdiPlus} className="text-xs text-ink-faint" />
            </HStack>
            <Text variant="body" tone="muted">
              {item}
            </Text>
          </HStack>
        ))}
      </VStack>

      {pending ? (
        <Text variant="caption" tone="faint" as="span" aria-hidden>
          <Text as="span" variant="caption" tone="signal" className="motion-safe:animate-pulse">
            ▌
          </Text>{' '}
          streaming…
        </Text>
      ) : null}
    </VStack>
  );
}
