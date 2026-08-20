import { mdiChevronRight } from '@mdi/js';

import { Box, HStack, Icon, Panel, Text } from '@/components/primitives';
import type { CapabilityBlock } from '@/data';

export interface LeadershipPanelProps {
  block: CapabilityBlock;
}

/**
 * Leadership and delivery.
 *
 * Rendered as a flat list on purpose: the CV states these as a single
 * slash-separated line with no ordering, and imposing one would be editorial.
 */
export function LeadershipPanel({ block }: LeadershipPanelProps) {
  return (
    <Panel code="FD" title={block.label} padding="none" className="h-full">
      <Box as="ul" className="divide-line divide-y">
        {block.items.map((item) => (
          <HStack as="li" key={item} gap="sm" className="px-4 py-3">
            <Icon path={mdiChevronRight} className="text-ink-faint text-sm" />
            <Text variant="body" as="span" tone="ink">
              {item}
            </Text>
          </HStack>
        ))}
      </Box>
    </Panel>
  );
}
