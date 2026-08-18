import { Box } from '@/components/primitives';
import type { Deployment } from '@/data';
import { cn } from '@/lib/cn';

import type { DeploymentContext } from './chronology';
import { DeploymentRecord } from './DeploymentRecord';
import type { DeploymentSpan } from './timeline-scale';

export interface DeploymentHistoryEntry {
  deployment: Deployment;
  span: DeploymentSpan;
  context: DeploymentContext;
}

export interface DeploymentHistoryProps {
  /** Reverse-chronological, newest release first. */
  entries: DeploymentHistoryEntry[];
}

/**
 * The release history as a commit graph.
 *
 * Primary experience sits on the trunk. Ventures and advisory work hang off it
 * on a dashed branch stub and step in from the left edge, so a glance
 * distinguishes what was salaried from what ran alongside it.
 */
export function DeploymentHistory({ entries }: DeploymentHistoryProps) {
  return (
    <Box as="ol" className="relative flex list-none flex-col gap-6">
      <Box as="span" aria-hidden className="absolute inset-y-4 left-[0.3125rem] w-px bg-line" />

      {entries.map(({ deployment, span, context }) => (
        <Box
          as="li"
          key={deployment.id}
          className={cn('relative pl-6 sm:pl-10', { 'sm:pl-16': span.concurrent })}
        >
          <Box
            as="span"
            aria-hidden
            className={cn('absolute top-3.5 h-2.5 w-2.5 rounded-pill border', {
              'left-0': !span.concurrent,
              'left-0 sm:left-8': span.concurrent,
              'border-signal bg-signal': deployment.status === 'active',
              'border-line-strong bg-surface': deployment.status === 'shipped',
              'border-dashed bg-surface': span.concurrent,
            })}
          />

          {span.concurrent ? (
            <Box
              as="span"
              aria-hidden
              className="absolute top-[1.1875rem] left-1.5 hidden w-6.5 border-t border-dashed border-line sm:block"
            />
          ) : null}

          <DeploymentRecord deployment={deployment} span={span} context={context} />
        </Box>
      ))}
    </Box>
  );
}
