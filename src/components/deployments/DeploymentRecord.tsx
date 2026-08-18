import {
  mdiArrowUpBoldOutline,
  mdiBriefcaseOutline,
  mdiCalendarBlankOutline,
  mdiMapMarkerOutline,
  mdiSourceBranch,
  mdiTimerSandComplete,
} from '@mdi/js';

import { Box, Chip, Divider, HStack, Icon, Panel, Text, VStack } from '@/components/primitives';
import type { Deployment, DeploymentKind } from '@/data';
import { cn } from '@/lib/cn';

import { ChangelogStream } from './ChangelogStream';
import type { DeploymentContext } from './chronology';
import type { DeploymentSpan } from './timeline-scale';

const CONCURRENT_LABEL: Record<DeploymentKind, string | null> = {
  primary: null,
  venture: 'VENTURE · CONCURRENT',
  advisory: 'ADVISORY · CONCURRENT',
};

export interface DeploymentRecordProps {
  deployment: Deployment;
  /** Pre-resolved geometry and date strings from the shared timeline scale. */
  span: DeploymentSpan;
  /** Relationships to the other releases, derived from the dates. */
  context: DeploymentContext;
}

/**
 * One release in the deploy history.
 *
 * Active engagements carry the signal border and a pulsing pill; everything
 * else is neutral. Ventures and advisory work are visibly off the trunk — a
 * dashed span bar and a BRANCH marker — because they ran alongside salaried
 * roles rather than instead of them.
 */
export function DeploymentRecord({ deployment, span, context }: DeploymentRecordProps) {
  const isActive = deployment.status === 'active';
  const concurrentLabel = CONCURRENT_LABEL[deployment.kind];

  return (
    <Panel
      as="article"
      tone={isActive ? 'signal' : 'neutral'}
      code={deployment.release}
      title={deployment.company}
      status={{
        label: isActive ? 'ACTIVE' : 'SHIPPED',
        tone: isActive ? 'signal' : 'neutral',
        pulse: isActive,
      }}
      headerAccessory={
        concurrentLabel === null ? undefined : (
          <Chip label="BRANCH" iconPath={mdiSourceBranch} tone="neutral" variant="ghost" uppercase />
        )
      }
      ticks={isActive}
    >
      <VStack gap="lg">
        <VStack gap="sm">
          <Text variant="title" as="h3">
            {deployment.role}
          </Text>

          <HStack gap="md" wrap>
            <HStack gap="xs">
              <Icon path={mdiCalendarBlankOutline} className="text-xs text-ink-faint" />
              <Text variant="label" as="span" tone="muted" numeric>
                {span.rangeLabel}
              </Text>
            </HStack>
            <HStack gap="xs">
              <Icon path={mdiTimerSandComplete} className="text-xs text-ink-faint" />
              <Text variant="label" as="span" tone="muted" numeric>
                {span.durationLabel}
              </Text>
            </HStack>
            <HStack gap="xs">
              <Icon path={mdiMapMarkerOutline} className="text-xs text-ink-faint" />
              <Text variant="label" as="span" tone="muted">
                {deployment.location}
              </Text>
            </HStack>
            {deployment.employmentType === null ? null : (
              <HStack gap="xs">
                <Icon path={mdiBriefcaseOutline} className="text-xs text-ink-faint" />
                <Text variant="label" as="span" tone="muted">
                  {deployment.employmentType}
                </Text>
              </HStack>
            )}
            {concurrentLabel === null ? null : (
              <Text variant="label" as="span" tone="faint">
                {concurrentLabel}
              </Text>
            )}
          </HStack>
        </VStack>

        <VStack gap="xs">
          <Box
            className="relative h-1.5 w-full overflow-hidden rounded-panel bg-surface-sunken"
            aria-hidden
          >
            <Box
              as="span"
              className={cn('absolute inset-y-0 rounded-panel', {
                'bg-signal': isActive && !span.concurrent,
                'bg-ink-faint': !isActive && !span.concurrent,
                'border border-dashed border-signal/70 bg-signal/20': isActive && span.concurrent,
                'border border-dashed border-line-strong bg-ink-faint/20':
                  !isActive && span.concurrent,
              })}
              style={{ left: `${span.offsetPercent}%`, width: `${span.widthPercent}%` }}
            />
          </Box>
          <Text variant="caption" tone="faint">
            Span within the tracked deploy window.
          </Text>
        </VStack>

        {context.continuesFrom === null ? null : (
          <HStack gap="sm" align="start" className="border-l-2 border-line pl-3">
            <Icon path={mdiArrowUpBoldOutline} className="mt-[0.15rem] text-sm text-ink-faint" />
            <Text variant="caption" tone="muted">
              {`Follows ${context.continuesFrom.release} — ${context.continuesFrom.role} at the same company. Contiguous dates, one progression across two releases.`}
            </Text>
          </HStack>
        )}

        {context.concurrentReleases.length === 0 ? null : (
          <HStack gap="sm" align="start" className="border-l-2 border-dashed border-line pl-3">
            <Icon path={mdiSourceBranch} className="mt-[0.15rem] text-sm text-ink-faint" />
            <Text variant="caption" tone="muted">
              {`Ran alongside ${context.concurrentReleases.join(', ')} — concurrent with salaried work, not a gap in it.`}
            </Text>
          </HStack>
        )}

        {deployment.summary === null ? null : (
          <Text variant="body" tone="ink" balance>
            {deployment.summary}
          </Text>
        )}

        <Divider />

        <ChangelogStream lines={deployment.highlights} />

        {deployment.stack.length === 0 ? null : (
          <VStack gap="sm">
            <Text variant="label" tone="faint" as="span">
              STACK
            </Text>
            <HStack as="ul" gap="xs" wrap className="list-none">
              {deployment.stack.map((item) => (
                <Chip as="li" key={item} label={item} tone="neutral" variant="outline" />
              ))}
            </HStack>
          </VStack>
        )}

        {context.systemNames.length === 0 ? null : (
          <VStack gap="sm">
            <Text variant="label" tone="faint" as="span">
              SYSTEMS DELIVERED
            </Text>
            <HStack as="ul" gap="xs" wrap className="list-none">
              {context.systemNames.map((name) => (
                <Chip as="li" key={name} label={name} tone="neutral" variant="solid" />
              ))}
            </HStack>
          </VStack>
        )}
      </VStack>
    </Panel>
  );
}
