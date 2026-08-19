import { Chip, HStack, Text, VStack } from '@/components/primitives';
import { getModule } from '@/data/modules';

/**
 * In-console 404. A bad URL should say so and offer a way back — not a
 * blank Next default.
 *
 * Next injects `noindex` for the 404 status. `metadata` is not part of the
 * `not-found.js` contract and would be ignored here.
 */
export default function NotFound() {
  const overview = getModule({ id: 'overview' });
  const comms = getModule({ id: 'comms' });

  return (
    <VStack gap="xl" className="min-w-0 py-8">
      <VStack gap="lg">
        <Text variant="label" as="p" tone="signal">
          404
        </Text>
        <Text variant="display" as="h1">
          This page is not on the console
        </Text>
        <Text variant="lead" as="p" tone="muted" className="max-w-[62ch]">
          That address is not a route here. Go back to About, or write to me.
        </Text>
      </VStack>

      <HStack gap="sm" wrap>
        <Chip
          as="a"
          href={overview.href}
          tone="signal"
          variant="solid"
          size="md"
          label={overview.plainLabel}
          className="focus-visible:outline-signal focus-visible:outline-2 focus-visible:outline-offset-2"
        />
        <Chip
          as="a"
          href={comms.href}
          tone="signal"
          variant="outline"
          size="md"
          label={comms.plainLabel}
          className="focus-visible:outline-signal focus-visible:outline-2 focus-visible:outline-offset-2"
        />
      </HStack>
    </VStack>
  );
}
