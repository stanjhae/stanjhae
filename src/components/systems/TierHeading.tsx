import { HStack, Text, VStack } from '@/components/primitives';
import type { SystemTier } from '@/data';

import { TIER_META } from './service';

export interface TierHeadingProps {
  tier: SystemTier;
  count: number;
}

/** Section rule for a registry tier: designator, name, count and one line of why. */
export function TierHeading({ tier, count }: TierHeadingProps) {
  const meta = TIER_META[tier];

  return (
    <VStack gap="xs">
      <HStack gap="md" justify="between" wrap>
        <Text variant="heading" as="h2" tone="ink">
          {`${meta.code} · ${meta.label}`}
        </Text>
        <Text variant="label" as="span" tone="faint" numeric>
          {`${count} ${count === 1 ? 'service' : 'services'}`}
        </Text>
      </HStack>
      <Text variant="caption" as="p" tone="faint">
        {meta.blurb}
      </Text>
    </VStack>
  );
}
