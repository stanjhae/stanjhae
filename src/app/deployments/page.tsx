import type { Metadata } from 'next';

import {
  CareerSpine,
  DeploymentHistory,
  DeploymentSummary,
  buildDeploymentContext,
  buildDeploymentSpans,
  buildDeploymentSummary,
  computeTimelineWindow,
  type DeploymentHistoryEntry,
} from '@/components/deployments';
import { Divider, HStack, Text, VStack } from '@/components/primitives';
import { allDeployments, deployments, getModule, sortCareerLedger } from '@/data';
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

export default function DeploymentsPage() {
  const now = new Date();
  const timeline = computeTimelineWindow({ deployments: allDeployments, now });
  const spans = buildDeploymentSpans({ deployments: allDeployments, timeline, now });
  const summary = buildDeploymentSummary({ deployments: allDeployments });

  const spanById = new Map(spans.map((span) => [span.id, span]));
  const entries: DeploymentHistoryEntry[] = sortCareerLedger({ deployments: allDeployments }).map(
    (deployment) => ({
      deployment,
      span: spanById.get(deployment.id)!,
      context: buildDeploymentContext({ deployment, primaryDeployments: deployments, now }),
    }),
  );

  return (
    <VStack gap="2xl" as="section" full aria-labelledby="career-title">
      <VStack gap="lg" as="header">
        <HStack gap="md" wrap>
          <Text variant="label" as="span" tone="signal" numeric>
            {`CH ${moduleRoute.channel} / ${moduleRoute.code}`}
          </Text>
          <Divider className="hidden max-w-24 sm:block" />
          <Text variant="label" as="span" tone="faint">
            {moduleRoute.plainLabel}
          </Text>
        </HStack>

        <Text variant="display" as="h1" id="career-title">
          {moduleRoute.plainLabel}
        </Text>

        <Text variant="lead" tone="muted" balance className="max-w-2xl">
          {moduleRoute.description}
        </Text>
      </VStack>

      <DeploymentSummary stats={summary.stats} windowLabel={summary.windowLabel} />

      <DeploymentHistory entries={entries} />

      <CareerSpine deployments={allDeployments} now={now} />
    </VStack>
  );
}
