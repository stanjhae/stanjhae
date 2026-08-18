import { Box, Divider, HStack, Text, VStack } from '@/components/primitives';
import { padNumber } from '@/lib/format';

export interface DeploymentSummaryStat {
  id: string;
  label: string;
  value: string;
  /** Only the figure that deserves to be read first. */
  emphasis?: boolean;
}

export interface DeploymentSummaryProps {
  stats: DeploymentSummaryStat[];
  /** e.g. "JUN 2019 — PRESENT". */
  windowLabel: string;
}

/** Counter row above the history: everything here is derived, nothing asserted. */
export function DeploymentSummary({ stats, windowLabel }: DeploymentSummaryProps) {
  return (
    <VStack gap="md" full>
      <Box as="ul" className="grid list-none grid-cols-2 gap-4 sm:grid-cols-4">
        {stats.map((stat) => (
          <VStack as="li" gap="xs" key={stat.id}>
            <Text variant="label" as="span" tone="faint">
              {stat.label}
            </Text>
            <Text variant="readout" as="span" tone={stat.emphasis === true ? 'signal' : 'ink'} numeric>
              {stat.value}
            </Text>
          </VStack>
        ))}
      </Box>

      <Divider />

      <HStack gap="sm" justify="between" wrap full>
        <Text variant="label" tone="faint" as="span">
          TRACKED WINDOW
        </Text>
        <Text variant="label" tone="muted" as="span" numeric>
          {windowLabel}
        </Text>
      </HStack>
    </VStack>
  );
}

/** Zero-padded counter string, e.g. `08`. */
export function formatCount({ value }: { value: number }): string {
  return padNumber({ value });
}
