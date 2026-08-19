import { mdiArrowTopRight, mdiCircleSmall, mdiHandshakeOutline } from '@mdi/js';

import { CvActions } from '@/components/cv/CvActions';
import { Chip, HStack, Icon, Text, VStack } from '@/components/primitives';
import { getModule } from '@/data/modules';
import type { Identity } from '@/data/types';
import { cn } from '@/lib/cn';

export interface IdentityBlockProps {
  identity: Identity;
  className?: string;
}

/**
 * The title card.
 *
 * Not a hero section: no centred stack, no gradient. The name, the
 * slash-delimited title and the hiring invitation carry it. Channel codes
 * stay off the first line so a stranger reads the CV, not the console.
 */
export function IdentityBlock({ identity, className }: IdentityBlockProps) {
  const email = identity.contact.find((channel) => channel.id === 'email');
  const phone = identity.contact.find((channel) => channel.id === 'phone');
  const linkedin = identity.contact.find((channel) => channel.id === 'linkedin');
  const github = identity.contact.find((channel) => channel.id === 'github');
  const comms = getModule({ id: 'comms' });

  return (
    <VStack as="header" gap="xl" className={cn('relative min-w-0', className)}>
      <VStack gap="lg" className="min-w-0 border-l border-line-strong pl-4 sm:pl-6">
        <VStack gap="md" className="min-w-0">
          <Text variant="label" tone="muted">
            {identity.discipline}
          </Text>
          <Text
            variant="display"
            as="h1"
            balance
            className="font-stretch-condensed text-5xl leading-[0.95] sm:text-6xl lg:text-7xl"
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
              <Text variant="name" as="span" tone="ink">
                {part}
              </Text>
            </HStack>
          ))}
        </HStack>

        <Text variant="lead" tone="muted" balance className="max-w-[62ch]">
          {identity.positioning}
        </Text>

        <Text variant="body" tone="ink" balance className="max-w-[62ch]">
          {identity.invitation}
        </Text>

        <HStack gap="sm" align="center" wrap>
          <Chip label={identity.currentAssignment} tone="signal" />
          <Chip label={identity.location.display} />
          <Chip label={identity.location.utcOffset} />
        </HStack>

        <VStack gap="sm" className="min-w-0">
          <HStack gap="sm" align="center" wrap>
            {email === undefined || email.href === null ? null : (
              <Chip
                as="a"
                href={email.href}
                tone="signal"
                variant="solid"
                size="md"
                iconPath={email.iconPath}
                className="group focus-visible:outline-signal gap-2 focus-visible:outline-2 focus-visible:outline-offset-2"
              >
                <Text variant="body" as="span" tone="inherit" className="sm:hidden">
                  {email.plainLabel}
                </Text>
                <Text variant="body" as="span" tone="inherit" className="hidden sm:inline">
                  {email.plainLabel} / {email.value}
                </Text>
                <Icon
                  path={mdiArrowTopRight}
                  className="ml-2 text-sm motion-safe:transition-transform motion-safe:group-hover:-translate-y-px"
                />
              </Chip>
            )}
          </HStack>

          <HStack gap="sm" align="center" wrap>
            {phone === undefined || phone.href === null ? null : (
              <ContactChip
                href={phone.href}
                iconPath={phone.iconPath}
                label={phone.plainLabel}
              />
            )}

            {github === undefined || github.href === null ? null : (
              <ContactChip
                href={github.href}
                iconPath={github.iconPath}
                label={github.plainLabel}
                external
              />
            )}

            {linkedin === undefined || linkedin.href === null ? null : (
              <ContactChip
                href={linkedin.href}
                iconPath={linkedin.iconPath}
                label={linkedin.plainLabel}
                external
              />
            )}

            <Chip
              as="a"
              href={comms.href}
              tone="signal"
              variant="outline"
              size="md"
              iconPath={mdiHandshakeOutline}
              uppercase
              className="group focus-visible:outline-signal gap-2 focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              <Text variant="body" as="span" tone="inherit">
                Work with me
              </Text>
              <Icon
                path={mdiArrowTopRight}
                className="ml-2 text-sm motion-safe:transition-transform motion-safe:group-hover:-translate-y-px"
              />
            </Chip>

            <CvActions cv={identity.cv} />
          </HStack>
        </VStack>
      </VStack>
    </VStack>
  );
}

function ContactChip({
  href,
  iconPath,
  label,
  external = false,
}: {
  href: string;
  iconPath: string;
  label: string;
  external?: boolean;
}) {
  return (
    <Chip
      as="a"
      href={href}
      tone="signal"
      variant="outline"
      size="md"
      iconPath={iconPath}
      target={external ? '_blank' : undefined}
      rel={external ? 'noreferrer noopener' : undefined}
      className="group focus-visible:outline-signal gap-2 focus-visible:outline-2 focus-visible:outline-offset-2"
    >
      <Text variant="body" as="span" tone="inherit">
        {label}
      </Text>
      <Icon
        path={mdiArrowTopRight}
        className="ml-2 text-sm motion-safe:transition-transform motion-safe:group-hover:-translate-y-px"
      />
    </Chip>
  );
}
