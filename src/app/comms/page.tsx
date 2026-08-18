import { mdiClockOutline, mdiMapMarkerOutline } from '@mdi/js';
import type { Metadata } from 'next';

import { DirectChannels } from '@/components/comms/DirectChannels';
import { OperatorTerminal } from '@/components/comms/OperatorTerminal';
import { PacketComposer } from '@/components/comms/PacketComposer';
import { Box, Divider, HStack, Icon, Panel, Text, VStack } from '@/components/primitives';
import { getModule, identity } from '@/data';
import { moduleMetadata } from '@/lib/module-metadata';

const moduleRoute = getModule({ id: 'comms' });

export const metadata: Metadata = moduleMetadata({ id: 'comms' });

export default function CommsPage() {
  return (
    <VStack as="section" gap="2xl" aria-labelledby="comms-title">
      <VStack gap="lg">
        <HStack gap="md" wrap>
          <Text variant="label" as="span" tone="faint" numeric>
            {`CH ${moduleRoute.channel} / ${moduleRoute.code}`}
          </Text>
          <Divider className="hidden max-w-24 sm:block" />
          <Text variant="label" as="span" tone="faint">
            Transmission console
          </Text>
        </HStack>

        <Text variant="display" as="h1" id="comms-title" tone="ink">
          Open a channel
        </Text>

        <Text variant="lead" as="p" tone="muted" balance className="max-w-2xl">
          {moduleRoute.description}
        </Text>

        <HStack gap="lg" wrap>
          <HStack gap="sm">
            <Icon path={mdiMapMarkerOutline} className="text-ink-faint text-base" />
            <Text variant="label" as="span" tone="muted">
              {identity.location.display}
            </Text>
          </HStack>
          <HStack gap="sm">
            <Icon path={mdiClockOutline} className="text-ink-faint text-base" />
            <Text variant="label" as="span" tone="muted" numeric>
              {identity.location.utcOffset}
            </Text>
          </HStack>
        </HStack>
      </VStack>

      <Box className="grid grid-cols-1 items-start gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
        <VStack gap="lg">
          <DirectChannels channels={identity.contact} />

          <Panel code="CH-02" title="What to expect" padding="lg" elevation="sunken">
            <VStack gap="md">
              <Text variant="body" as="p" tone="muted">
                Email is the fastest route and the one that always works. The composer beside this
                panel validates a message and hands it to your own mail client — it is a nicer way
                to write the same email, not a different delivery mechanism.
              </Text>
              <Divider />
              <Text variant="caption" as="p" tone="faint">
                No form on this site sends mail, stores a message, or sets a cookie on your behalf.
              </Text>
            </VStack>
          </Panel>

          <OperatorTerminal />
        </VStack>

        <PacketComposer />
      </Box>
    </VStack>
  );
}
