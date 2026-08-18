import { mdiSchoolOutline } from '@mdi/js';

import { Box, HStack, Icon, Panel, Text, VStack } from '@/components/primitives';
import type { EducationEntry } from '@/data';
import { formatDateRange } from '@/lib/format';

export interface EducationPanelProps {
  entries: EducationEntry[];
}

/** Education, reverse-chronological. The CV gives years only, so years is what shows. */
export function EducationPanel({ entries }: EducationPanelProps) {
  return (
    <Panel code="ED" title="Education" padding="none" className="h-full">
      <Box as="ul" className="divide-line divide-y">
        {entries.map((entry) => (
          <HStack as="li" key={entry.id} gap="md" align="start" className="px-4 py-4">
            <Icon path={mdiSchoolOutline} className="text-ink-faint mt-0.5 text-lg" />
            <VStack gap="xs" className="min-w-0">
              <Text variant="heading" as="h3" tone="ink">
                {entry.credential}
              </Text>
              <Text variant="body" as="p" tone="muted">
                {entry.institution}
              </Text>
              <HStack gap="md" wrap>
                <Text variant="label" as="span" tone="faint">
                  {entry.location}
                </Text>
                <Text variant="label" as="span" tone="faint" numeric>
                  {formatDateRange({ start: entry.start, end: entry.end })}
                </Text>
              </HStack>
            </VStack>
          </HStack>
        ))}
      </Box>
    </Panel>
  );
}
