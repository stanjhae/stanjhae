import type { Tone } from '@/components/primitives';
import type { DeploymentKind, DeploymentStatus } from '@/data';

/**
 * Presentation vocabulary for the release ledger.
 *
 * Parallel to the service registry: dense rows a recruiter can scan, then one
 * line brought online. Status is whether the engagement is still running — not
 * an SLA.
 */

export const RELEASE_QUERY_KEY = 'rel';

export const KIND_LABEL: Record<DeploymentKind, string> = {
  primary: 'Job',
  venture: 'Venture',
  advisory: 'Advisory',
};

export const STATUS_LABEL: Record<DeploymentStatus, string> = {
  active: 'Active',
  shipped: 'Concluded',
};

export const STATUS_TONE: Record<DeploymentStatus, Tone> = {
  active: 'signal',
  shipped: 'neutral',
};

/** Parse `?rel=` first, then `#id`, and only accept ids that are on the ledger. */
export function readReleaseId({
  search,
  hash,
  knownIds,
}: {
  search: string;
  hash: string;
  knownIds: ReadonlySet<string>;
}): string | null {
  const query = search.startsWith('?') ? search.slice(1) : search;
  const fromQuery = new URLSearchParams(query).get(RELEASE_QUERY_KEY);
  if (fromQuery !== null && knownIds.has(fromQuery)) return fromQuery;

  const fromHash = hash.replace(/^#/, '');
  if (fromHash !== '' && knownIds.has(fromHash)) return fromHash;

  return null;
}

/** Next `?rel=` search string. Empty string when nothing is live. */
export function nextReleaseSearch({
  id,
  search,
}: {
  id: string | null;
  search: string;
}): string {
  const query = search.startsWith('?') ? search.slice(1) : search;
  const params = new URLSearchParams(query);
  if (id === null) {
    params.delete(RELEASE_QUERY_KEY);
  } else {
    params.set(RELEASE_QUERY_KEY, id);
  }
  const next = params.toString();
  return next === '' ? '' : `?${next}`;
}
