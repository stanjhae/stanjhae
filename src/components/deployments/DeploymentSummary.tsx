import { Box, Divider, HStack, Text, VStack } from '@/components/primitives';
import type { Deployment } from '@/data';
import { identity } from '@/data/identity';
import { formatDateRange } from '@/lib/format';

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
    <VStack gap="lg" full>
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
          Career window
        </Text>
        <Text variant="label" tone="muted" as="span" numeric>
          {windowLabel}
        </Text>
      </HStack>
    </VStack>
  );
}

/** Plain counter string. The label already names the unit. */
export function formatCount({ value }: { value: number }): string {
  return String(value);
}

/** Strip a trailing unit the label already carries, e.g. `12+ YRS` → `12+`. */
export function formatYearsFigure({ display }: { display: string }): string {
  return display.replace(/\s*YRS$/i, '');
}

function earliestStart({ deployments }: { deployments: readonly Deployment[] }): Deployment['start'] {
  return deployments.reduce((earliest, deployment) => {
    const left = earliest.year * 12 + ((earliest.month ?? 1) - 1);
    const right = deployment.start.year * 12 + ((deployment.start.month ?? 1) - 1);
    return right < left ? deployment.start : earliest;
  }, deployments[0]!.start);
}

/** Derived counters for the career header. Nothing here is asserted. */
export function buildDeploymentSummary({
  deployments,
}: {
  deployments: readonly Deployment[];
}): DeploymentSummaryProps {
  const yearsDisplay = identity.headlineStats.find((stat) => stat.id === 'years')?.display ?? '12+';
  const years = formatYearsFigure({ display: yearsDisplay });
  const concurrent = deployments.filter((deployment) => deployment.kind !== 'primary').length;
  const active = deployments.filter((deployment) => deployment.status === 'active').length;
  const start = earliestStart({ deployments });

  return {
    stats: [
      { id: 'roles', label: 'Roles', value: formatCount({ value: deployments.length }) },
      { id: 'years', label: 'Years', value: years, emphasis: true },
      { id: 'concurrent', label: 'Concurrent', value: formatCount({ value: concurrent }) },
      { id: 'active', label: 'Active now', value: formatCount({ value: active }) },
    ],
    windowLabel: formatDateRange({ start, end: null, uppercase: true }),
  };
}
