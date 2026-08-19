import { mdiOpenInNew } from '@mdi/js';

import { CvActions } from '@/components/cv/CvActions';
import { Box, HStack, Icon, Panel, StatusPill, Text, VStack } from '@/components/primitives';
import type { ContactChannel, CvAsset } from '@/data';

import { ConsoleLink } from './fields';

/** External destinations get the usual hardening; mail and tel handlers do not need it. */
function isExternal({ href }: { href: string }): boolean {
  return href.startsWith('http');
}

export interface ChannelRowProps {
  channel: ContactChannel;
}

export function ChannelRow({ channel }: ChannelRowProps) {
  const body = (
    <HStack gap="md" className="w-full px-5 py-5">
      <Icon path={channel.iconPath} className="text-ink-faint text-xl" />
      <VStack gap="sm" className="min-w-0 grow">
        <HStack gap="sm" align="center">
          <Text variant="body" as="span" weight="semibold" tone="ink">
            {channel.plainLabel}
          </Text>
        </HStack>
        <Text variant="body" as="span" tone="ink" truncate>
          {channel.value}
        </Text>
      </VStack>
      {channel.href === null ? (
        <StatusPill label="Read only" tone="neutral" dot={false} />
      ) : (
        <Icon path={mdiOpenInNew} className="text-ink-faint text-base" />
      )}
    </HStack>
  );

  if (channel.href === null) {
    return <Box as="li">{body}</Box>;
  }

  return (
    <Box as="li">
      <ConsoleLink
        href={channel.href}
        rel={isExternal({ href: channel.href }) ? 'noreferrer noopener' : undefined}
        target={isExternal({ href: channel.href }) ? '_blank' : undefined}
        className="hover:bg-surface-sunken focus-visible:bg-surface-sunken flex w-full motion-safe:transition-colors"
      >
        {body}
      </ConsoleLink>
    </Box>
  );
}

export interface DirectChannelsProps {
  channels: ContactChannel[];
  cv: CvAsset;
}

/**
 * The channels that work without this site being involved.
 *
 * Listed first and given the reliable framing on purpose — the composer is the
 * styled surface, these are the guarantees.
 */
export function DirectChannels({ channels, cv }: DirectChannelsProps) {
  return (
    <Panel
      code="CH-01"
      title="Direct channels"
      padding="none"
      status={{ label: 'Always open', tone: 'ok', dot: true }}
      footer={
        <HStack gap="md" justify="between" align="center" wrap full>
          <Text variant="body" as="span" tone="muted">
            Curriculum vitae
          </Text>
          <CvActions cv={cv} />
        </HStack>
      }
    >
      <Box as="ul" className="divide-line divide-y">
        {channels.map((channel) => (
          <ChannelRow key={channel.id} channel={channel} />
        ))}
      </Box>
    </Panel>
  );
}
