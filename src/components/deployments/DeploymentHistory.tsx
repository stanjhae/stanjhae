import { Box, Panel, VStack } from '@/components/primitives';
import type { Deployment } from '@/data';

import type { DeploymentContext } from './chronology';
import { DeploymentRecord } from './DeploymentRecord';
import { ReleaseBay, ReleaseLine, ReleaseLineLog, ReleaseLineTrigger } from './ReleaseBay';
import { ReleaseGlance } from './ReleaseGlance';
import type { DeploymentSpan } from './timeline-scale';

export interface DeploymentHistoryEntry {
  deployment: Deployment;
  span: DeploymentSpan;
  context: DeploymentContext;
}

export interface DeploymentHistoryProps {
  /** Active primary first, then newest start date. */
  entries: DeploymentHistoryEntry[];
}

/**
 * The role ledger as cards on a commit graph.
 *
 * Primary experience sits on the trunk. Ventures and advisory work hang off it
 * on a dashed branch stub, so a scan distinguishes what was salaried from what
 * ran alongside it. Bringing a line up unfolds the rest of the record in place.
 */
export function DeploymentHistory({ entries }: DeploymentHistoryProps) {
  return (
    <Panel code="DPL-02" title="Roles" padding="none" ticks>
      <ReleaseBay knownIds={entries.map((entry) => entry.deployment.id)}>
        <VStack as="ol" gap="xl" className="relative list-none px-4 py-8 sm:gap-10">
          <Box
            as="span"
            aria-hidden
            className="bg-line absolute inset-y-6 left-[0.4375rem] w-px"
          />

          {entries.map(({ deployment, span, context }) => (
            <ReleaseLine
              key={deployment.id}
              id={deployment.id}
              concurrent={span.concurrent}
              status={deployment.status}
            >
              <ReleaseLineTrigger>
                <ReleaseGlance deployment={deployment} span={span} />
              </ReleaseLineTrigger>
              <ReleaseLineLog>
                <DeploymentRecord deployment={deployment} span={span} context={context} />
              </ReleaseLineLog>
            </ReleaseLine>
          ))}
        </VStack>
      </ReleaseBay>
    </Panel>
  );
}
