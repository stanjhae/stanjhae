import { mdiTrophyVariantOutline } from '@mdi/js';

import { Chip, Divider, HStack, Icon, Panel, Text, VStack } from '@/components/primitives';
import { Prose } from '@/components/prose/Prose';
import type { AiAugmentationBlock } from '@/data';
import { splitProse } from '@/lib/prose';

export interface AiAugmentationPanelProps {
  block: AiAugmentationBlock;
}

/**
 * The AI-augmented engineering block.
 *
 * This is the one place on the page that takes the signal colour, because the
 * Cursor standing is the single verifiable distinction in the section and
 * everything else here is an unranked list. The claim is printed verbatim
 * underneath the readout so the headline cannot drift from the source.
 */
export function AiAugmentationPanel({ block }: AiAugmentationPanelProps) {
  return (
    <Panel
      code="AE"
      title={block.label}
      tone="signal"
      padding="lg"
      ticks
      scanlines
      status={{ label: 'In daily use', tone: 'signal', dot: true }}
    >
      <VStack gap="lg">
        <HStack gap="lg" align="center" wrap>
          <Icon path={mdiTrophyVariantOutline} className="text-signal text-3xl" />
          <VStack gap="xs" className="min-w-0">
            <Text variant="display" as="p" tone="signal" numeric>
              Top 2%
            </Text>
            <Text variant="label" as="span" tone="muted">
              {block.distinction}
            </Text>
          </VStack>
        </HStack>

        <Divider tone="signal" />

        <Prose paragraphs={splitProse({ text: block.summary })} leadTone="ink" />

        <HStack as="ul" gap="sm" wrap>
          {block.tools.map((tool) => (
            <Chip key={tool} as="li" label={tool} tone="signal" size="md" />
          ))}
        </HStack>
      </VStack>
    </Panel>
  );
}
