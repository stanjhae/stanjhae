import type { Metadata } from 'next';

import {
  DeploymentGantt,
  DeploymentHistory,
  DeploymentSummary,
  buildDeploymentContext,
  buildDeploymentSpans,
  computeTimelineWindow,
  computeYearTicks,
  formatCount,
  type DeploymentHistoryEntry,
  type DeploymentSummaryStat,
} from '@/components/deployments';
import { Box, Divider, HStack, Panel, Text, VStack } from '@/components/primitives';
import { DEPLOYMENT_COUNT, allDeployments, deployments, getModule, ventures } from '@/data';
import { cn } from '@/lib/cn';
import { formatDateRange } from '@/lib/format';
import { moduleMetadata } from '@/lib/module-metadata';

const moduleRoute = getModule({ id: 'deployments' });

export const metadata: Metadata = moduleMetadata({ id: 'deployments' });

/**
 * Open-ended roles (OXygean, Hiitown) measure duration against `now`. This
 * route is statically prerendered, so without a revalidate window those
 * strings freeze at last deploy. Daily ISR keeps them as server-computed
 * strings — no client `now` that would disagree with hydration.
 *
 * Cache Components is off; the previous-model segment config still applies.
 */
export const revalidate = 86400;

const LEGEND: { id: string; label: string; className: string }[] = [
  { id: 'active', label: 'ACTIVE', className: 'bg-signal' },
  { id: 'shipped', label: 'SHIPPED', className: 'bg-ink-faint' },
  {
    id: 'branch',
    label: 'CONCURRENT BRANCH',
    className: 'border border-dashed border-line-strong bg-ink-faint/20',
  },
];

export default function DeploymentsPage() {
  const now = new Date();
  const timeline = computeTimelineWindow({ deployments: allDeployments, now });
  const spans = buildDeploymentSpans({ deployments: allDeployments, timeline, now });
  const ticks = computeYearTicks({ timeline });

  const spanById = new Map(spans.map((span) => [span.id, span]));
  const entries: DeploymentHistoryEntry[] = allDeployments.map((deployment) => ({
    deployment,
    span: spanById.get(deployment.id)!,
    context: buildDeploymentContext({ deployment, primaryDeployments: deployments, now }),
  }));

  const earliestStart = allDeployments.reduce(
    (earliest, deployment) => (deployment.start.year < earliest.year ? deployment.start : earliest),
    allDeployments[0].start,
  );
  const activeCount = allDeployments.filter((deployment) => deployment.status === 'active').length;

  const stats: DeploymentSummaryStat[] = [
    { id: 'releases', label: 'RELEASES', value: formatCount({ value: DEPLOYMENT_COUNT }) },
    { id: 'primary', label: 'PRIMARY', value: formatCount({ value: deployments.length }) },
    { id: 'concurrent', label: 'CONCURRENT', value: formatCount({ value: ventures.length }) },
    { id: 'active', label: 'ACTIVE NOW', value: formatCount({ value: activeCount }), emphasis: true },
  ];

  return (
    <VStack gap="2xl" as="section" full>
      <VStack gap="md" as="header">
        <HStack gap="sm">
          <Text variant="label" tone="signal" as="span" numeric>
            CH {moduleRoute.channel}
          </Text>
          <Text variant="label" tone="faint" as="span">
            {moduleRoute.code} · DEPLOY HISTORY
          </Text>
        </HStack>

        <Text variant="display" as="h1">
          {moduleRoute.label}
        </Text>

        <Text variant="lead" tone="muted" balance className="max-w-2xl">
          {moduleRoute.description}
        </Text>
      </VStack>

      <Panel code="DPL-00" title="RELEASE LEDGER" padding="lg">
        <DeploymentSummary
          stats={stats}
          windowLabel={formatDateRange({ start: earliestStart, end: null, uppercase: true })}
        />
      </Panel>

      <Panel
        code="DPL-01"
        title="OVERLAP CHART"
        padding="lg"
        footer={
          <HStack gap="lg" wrap full>
            {LEGEND.map((item) => (
              <HStack gap="xs" key={item.id}>
                <Box
                  as="span"
                  aria-hidden
                  className={cn('h-2 w-5 shrink-0 rounded-panel', item.className)}
                />
                <Text variant="label" tone="faint" as="span">
                  {item.label}
                </Text>
              </HStack>
            ))}
          </HStack>
        }
      >
        <DeploymentGantt spans={[...spans].reverse()} ticks={ticks} />
      </Panel>

      <VStack gap="lg" as="section">
        <Divider label="RELEASE HISTORY · NEWEST FIRST" labelAs="h2" />
        <DeploymentHistory entries={entries} />
      </VStack>
    </VStack>
  );
}
