import { Chip, HStack, StatusPill, Text, VStack } from '@/components/primitives';
import type { Deployment } from '@/data';
import { splitProse } from '@/lib/prose';

import { KIND_LABEL, STATUS_LABEL, STATUS_TONE } from './release';
import type { DeploymentSpan } from './timeline-scale';

export interface ReleaseGlanceProps {
  deployment: Deployment;
  span: DeploymentSpan;
}

/**
 * One role, read top to bottom: company, title, one line — then dates.
 *
 * Colour that depends on bring-up state is expressed through `group-data-[live]`
 * so this file can stay a server component. The bay owns the attribute; this
 * row just names the tokens that light up when a release comes online.
 */
export function ReleaseGlance({ deployment, span }: ReleaseGlanceProps) {
  const isActive = deployment.status === 'active';
  const metaTone = isActive ? 'muted' : 'faint';
  const summaryLine =
    deployment.summary === null ? null : (splitProse({ text: deployment.summary })[0] ?? null);
  const line = summaryLine ?? deployment.highlights[0] ?? null;

  return (
    <HStack gap="xl" align="start" justify="between" wrap full className="min-w-0 grow">
      <VStack gap="md" className="min-w-0 grow basis-56">
        <HStack gap="sm" align="center" wrap>
          <Text
            variant="name"
            as="h3"
            tone="ink"
            id={`release-label-${deployment.id}`}
            className="min-w-0 group-data-[live=true]:text-signal"
          >
            {deployment.company}
          </Text>
          <Chip label={KIND_LABEL[deployment.kind]} tone="neutral" size="sm" />
        </HStack>
        <Text variant="body" as="p" tone={isActive ? 'ink' : 'muted'}>
          {deployment.role}
        </Text>
        {line === null ? null : (
          <Text variant="body" as="p" tone="muted" className="min-w-0 max-w-[62ch]">
            {line}
          </Text>
        )}
      </VStack>

      <VStack gap="sm" className="min-w-[9.5rem] shrink-0">
        <Text variant="meta" as="span" tone={metaTone} numeric>
          {span.rangeLabel}
        </Text>
        <Text variant="meta" as="span" tone="faint" numeric>
          {span.durationLabel}
        </Text>
        <StatusPill
          label={STATUS_LABEL[deployment.status]}
          tone={STATUS_TONE[deployment.status]}
          pulse={isActive}
        />
      </VStack>
    </HStack>
  );
}
