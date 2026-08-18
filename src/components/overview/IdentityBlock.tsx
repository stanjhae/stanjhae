import { mdiArrowTopRight, mdiCircleSmall } from '@mdi/js';

import { Box, Chip, HStack, Icon, StatusPill, Text, VStack } from '@/components/primitives';
import type { ContactChannel, Identity, ModuleRoute } from '@/data/types';
import { cn } from '@/lib/cn';

export interface IdentityBlockProps {
  identity: Identity;
  module: ModuleRoute;
  /** Primary reply-to channel, surfaced as the one affordance in the block. */
  channel: ContactChannel | undefined;
  className?: string;
}

/**
 * The title card.
 *
 * Not a hero section: no centred stack, no call-to-action pair, no gradient.
 * The typography carries it — a mono chrome line for the channel designation, a
 * condensed Archivo slab for the name at a size that only works *because* the
 * width axis is real, and the three-part title set as a slash-delimited chrome
 * row so it reads as a spec rather than a job description.
 *
 * The vertical hairline down the left is the one piece of decoration, and it is
 * there to make the block read as a labelled field on an instrument.
 */
export function IdentityBlock({ identity, module, channel, className }: IdentityBlockProps) {
  return (
    <VStack as="header" gap="xl" className={cn('relative min-w-0', className)}>
      <HStack gap="md" align="center" wrap>
        <Text variant="label" tone="signal">
          CH {module.channel} / {module.label}
        </Text>
        <Box aria-hidden className="h-px w-8 bg-line-strong sm:w-16" />
        <Text variant="label" tone="faint">
          {identity.callSign}
        </Text>
        <StatusPill label="CHANNEL OPEN" tone="ok" pulse />
      </HStack>

      <VStack gap="lg" className="min-w-0 border-l border-line-strong pl-4 sm:pl-6">
        <VStack gap="md" className="min-w-0">
          <Text variant="label" tone="muted">
            {identity.discipline}
          </Text>
          <Text
            variant="display"
            as="h1"
            balance
            className="font-stretch-condensed text-5xl leading-[0.86] sm:text-6xl lg:text-7xl"
          >
            {identity.name}
          </Text>
        </VStack>

        <HStack as="ul" gap="sm" align="center" wrap className="min-w-0">
          {identity.titleParts.map((part, index) => (
            <HStack key={part} as="li" gap="sm" align="center" inline>
              {index === 0 ? null : (
                <Icon path={mdiCircleSmall} className="text-base text-signal" />
              )}
              <Text variant="heading" as="span" tone="ink">
                {part}
              </Text>
            </HStack>
          ))}
        </HStack>

        <Text variant="lead" tone="muted" balance className="max-w-[62ch]">
          {identity.positioning}
        </Text>

        <HStack gap="sm" align="center" wrap>
          <Chip label={identity.location.display} tone="signal" uppercase />
          <Chip label={identity.location.utcOffset} uppercase />
          {channel === undefined ? null : (
            <Chip
              as="a"
              href={channel.href ?? '#'}
              tone="signal"
              variant="solid"
              size="md"
              iconPath={channel.iconPath}
              className="group focus-visible:outline-signal gap-2 focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              <Text variant="label" as="span" tone="inherit">
                {channel.label} / {channel.value}
              </Text>
              <Icon
                path={mdiArrowTopRight}
                className="ml-2 text-sm motion-safe:transition-transform motion-safe:group-hover:-translate-y-px"
              />
            </Chip>
          )}
        </HStack>
      </VStack>
    </VStack>
  );
}
