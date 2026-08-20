import {
  mdiArrowUpBoldOutline,
  mdiBriefcaseOutline,
  mdiCalendarBlankOutline,
  mdiMapMarkerOutline,
  mdiSourceBranch,
  mdiTimerSandComplete,
} from '@mdi/js';

import { Box, Chip, Divider, HStack, Icon, Scanline, Text, VStack } from '@/components/primitives';
import { Prose } from '@/components/prose/Prose';
import type { Deployment } from '@/data';
import { cn } from '@/lib/cn';
import { splitProse } from '@/lib/prose';

import type { DeploymentContext } from './chronology';
import type { DeploymentSpan } from './timeline-scale';

export interface DeploymentRecordProps {
  deployment: Deployment;
  /** Pre-resolved geometry and date strings from the shared timeline scale. */
  span: DeploymentSpan;
  /** Relationships to the other releases, derived from the dates. */
  context: DeploymentContext;
}

/**
 * The deploy log that comes up when a ledger row is brought online.
 *
 * Same facts as the old full card — window, highlights, stack, systems —
 * framed as a release coming onto the trunk rather than a second copy of the
 * same panel. Glance already has company, role, kind and status.
 */
export function DeploymentRecord({ deployment, span, context }: DeploymentRecordProps) {
  const isActive = deployment.status === 'active';

  return (
    <Box className="relative">
      <Scanline variant="scanlines" intensity="subtle" />

      <VStack gap="lg" className="px-4 py-4 md:px-5">
        <HStack gap="md" justify="between" wrap>
          <Text variant="label" as="span" tone="faint">
            {deployment.release}
          </Text>
        </HStack>

        <HStack gap="md" wrap>
          <HStack gap="xs">
            <Icon path={mdiCalendarBlankOutline} className="text-xs text-ink-faint" />
            <Text variant="meta" as="span" tone="muted" numeric>
              {span.rangeLabel}
            </Text>
          </HStack>
          <HStack gap="xs">
            <Icon path={mdiTimerSandComplete} className="text-xs text-ink-faint" />
            <Text variant="meta" as="span" tone="muted" numeric>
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
        </HStack>

        <Box
          className="relative h-1.5 w-full overflow-hidden rounded-panel bg-surface"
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

        {context.continuesFrom === null ? null : (
          <HStack gap="sm" align="start" className="border-line border-l-2 pl-3">
            <Icon path={mdiArrowUpBoldOutline} className="mt-[0.15rem] text-sm text-ink-faint" />
            <Text variant="caption" tone="muted">
              {`Follows ${context.continuesFrom.role}.`}
            </Text>
          </HStack>
        )}

        {context.concurrentCompanies.length === 0 ? null : (
          <HStack gap="sm" align="start" className="border-line border-l-2 border-dashed pl-3">
            <Icon path={mdiSourceBranch} className="mt-[0.15rem] text-sm text-ink-faint" />
            <Text variant="caption" tone="muted">
              {`During ${context.concurrentCompanies.join(', ')}.`}
            </Text>
          </HStack>
        )}

        {deployment.summary === null ? null : (
          <Prose paragraphs={splitProse({ text: deployment.summary })} leadTone="ink" />
        )}

        <Divider />

        <VStack gap="sm">
          <HStack gap="sm" justify="between">
            <Text variant="label" tone="faint" as="span">
              Highlights
            </Text>
            <Text variant="label" tone="faint" as="span" numeric>
              {deployment.highlights.length}
            </Text>
          </HStack>
          <VStack as="ul" gap="sm" className="list-none">
            {deployment.highlights.map((item) => (
              <Text variant="body" as="li" tone="muted" key={item}>
                {item}
              </Text>
            ))}
          </VStack>
        </VStack>

        {deployment.stack.length === 0 ? null : (
          <VStack gap="sm">
            <Text variant="label" tone="faint" as="span">
              Stack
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
              Systems delivered
            </Text>
            <HStack as="ul" gap="xs" wrap className="list-none">
              {context.systemNames.map((name) => (
                <Chip as="li" key={name} label={name} tone="neutral" variant="solid" />
              ))}
            </HStack>
          </VStack>
        )}
      </VStack>
    </Box>
  );
}
