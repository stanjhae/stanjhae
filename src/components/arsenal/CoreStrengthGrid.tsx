import { Box, Icon, Panel, Text, VStack } from '@/components/primitives';
import type { CoreStrength } from '@/data';

export interface CoreStrengthGridProps {
  strengths: CoreStrength[];
}

/** The four FDE themes, taken from the CV's forward-deployed delivery line. */
export function CoreStrengthGrid({ strengths }: CoreStrengthGridProps) {
  return (
    <Box as="ul" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {strengths.map((strength) => (
        <Panel as="li" key={strength.id} padding="lg" className="h-full" ticks>
          <VStack gap="md">
            <Icon path={strength.iconPath} className="text-ink-faint text-2xl" />
            <Text variant="heading" as="h3" tone="ink">
              {strength.label}
            </Text>
            <Text variant="caption" as="p" tone="muted">
              {strength.description}
            </Text>
          </VStack>
        </Panel>
      ))}
    </Box>
  );
}
