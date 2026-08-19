import { Chip, HStack, Text, VStack } from '@/components/primitives';
import { CvActions } from '@/components/cv/CvActions';
import { identity } from '@/data/identity';
import { modules } from '@/data/modules';

/**
 * In-page doors off the first screen.
 *
 * The module rail is chrome — a 3-letter code on the left edge. These links
 * sit in the reading flow and name the same four destinations in plain words,
 * plus the CV, without pushing the headline figures off the first scroll.
 */
export function ContinueOn() {
  const destinations = modules.filter((module) => module.id !== 'overview');

  return (
    <VStack as="nav" gap="md" aria-label="Open a section">
      <Text variant="name" as="h2">
        Continue
      </Text>

      <HStack gap="sm" align="center" wrap>
        {destinations.map((module) => (
          <Chip
            key={module.id}
            as="a"
            href={module.href}
            tone="signal"
            variant="outline"
            size="md"
            iconPath={module.iconPath}
            label={module.plainLabel}
            className="focus-visible:outline-signal focus-visible:outline-2 focus-visible:outline-offset-2"
          />
        ))}
        <CvActions cv={identity.cv} />
      </HStack>
    </VStack>
  );
}
