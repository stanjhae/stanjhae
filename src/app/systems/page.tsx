import type { Metadata } from 'next';

import { Divider, HStack, Text, VStack } from '@/components/primitives';
import { ScaleField } from '@/components/systems/ScaleField';
import { ServiceRack } from '@/components/systems/ServiceRack';
import { ServiceRegistry } from '@/components/systems/ServiceRegistry';
import { getModule, systems } from '@/data';
import { moduleMetadata } from '@/lib/module-metadata';

const moduleRoute = getModule({ id: 'systems' });

export const metadata: Metadata = moduleMetadata({ id: 'systems' });

export default function SystemsPage() {
  return (
    <VStack as="section" gap="3xl" aria-labelledby="systems-title">
      <VStack gap="lg">
        <HStack gap="md" wrap>
          <Text variant="label" as="span" tone="faint" numeric>
            {`CH ${moduleRoute.channel} / ${moduleRoute.code}`}
          </Text>
          <Divider className="hidden max-w-24 sm:block" />
          <Text variant="label" as="span" tone="faint">
            {moduleRoute.plainLabel}
          </Text>
        </HStack>

        <Text variant="display" as="h1" id="systems-title" tone="ink">
          {moduleRoute.plainLabel}
        </Text>

        <Text variant="lead" as="p" tone="muted" balance className="max-w-2xl">
          {moduleRoute.description}
        </Text>
      </VStack>

      <ServiceRack knownIds={systems.map((system) => system.id)}>
        <VStack gap="3xl">
          <ScaleField systems={systems} />
          <ServiceRegistry systems={systems} />
        </VStack>
      </ServiceRack>
    </VStack>
  );
}
