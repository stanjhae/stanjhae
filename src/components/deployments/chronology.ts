/**
 * Chronology facts that only exist in the relationships between entries.
 *
 * Two things the CV states implicitly and the module should state plainly:
 * the two Track24 rows are one continuous engagement across two releases, and
 * the ventures ran alongside salaried work rather than in gaps between it.
 * Both are derived from the dates — nothing here is asserted.
 */

import type { Deployment } from '@/data';
import { getSystem } from '@/data';

import { monthsFor } from './timeline-scale';

export interface DeploymentContext {
  /** The earlier release at the same company, when the dates are contiguous. */
  continuesFrom: { release: string; role: string } | null;
  /** Companies this engagement overlapped, for concurrent entries only. */
  concurrentCompanies: string[];
  /** Resolved names of the systems built here. */
  systemNames: string[];
}

function rangeOf({ deployment, now }: { deployment: Deployment; now: Date }): [number, number] {
  const start = monthsFor({ stamp: deployment.start, edge: 'start' });
  const end =
    deployment.end === null
      ? now.getFullYear() * 12 + now.getMonth()
      : monthsFor({ stamp: deployment.end, edge: 'end' });
  return [start, end];
}

export function buildDeploymentContext({
  deployment,
  primaryDeployments,
  now,
}: {
  deployment: Deployment;
  primaryDeployments: Deployment[];
  now: Date;
}): DeploymentContext {
  const [start, end] = rangeOf({ deployment, now });

  const continuesFrom =
    deployment.kind !== 'primary'
      ? null
      : (primaryDeployments
          .filter((other) => other.id !== deployment.id && other.company === deployment.company)
          .map((other) => ({ other, range: rangeOf({ deployment: other, now }) }))
          .filter(({ range }) => range[1] <= start + 1 && range[0] < start)
          .sort((a, b) => b.range[0] - a.range[0])
          .map(({ other }) => ({ release: other.release, role: other.role }))[0] ?? null);

  const concurrentCompanies =
    deployment.kind === 'primary'
      ? []
      : primaryDeployments
          .filter((other) => {
            const [otherStart, otherEnd] = rangeOf({ deployment: other, now });
            return start <= otherEnd && otherStart <= end;
          })
          .map((other) => other.company)
          .sort();

  const systemNames = deployment.systemIds
    .map((id) => getSystem({ id })?.name)
    .filter((name): name is string => name !== undefined);

  return { continuesFrom, concurrentCompanies, systemNames };
}
