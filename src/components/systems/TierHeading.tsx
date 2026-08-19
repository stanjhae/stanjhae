import { HStack, Text } from '@/components/primitives';
import type { SystemTier } from '@/data';

import { TIER_META } from './service';

export interface TierHeadingProps {
  tier: SystemTier;
  count: number;
}

/** Section rule for a registry tier: English name and count. */
export function TierHeading({ tier, count }: TierHeadingProps) {
  const meta = TIER_META[tier];

  return (
    <HStack gap="md" justify="between" wrap>
      <Text variant="heading" as="h2" tone="ink" className="text-base">
        {meta.label}
      </Text>
      <Text variant="label" as="span" tone="faint" numeric>
        {`${count}`}
      </Text>
    </HStack>
  );
}
