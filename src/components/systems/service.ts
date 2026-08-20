import type { Tone } from '@/components/primitives';
import { getDeployment } from '@/data';
import type { SystemBuild, SystemMetric, SystemStatus, SystemTier } from '@/data';
import { formatDateRange, formatMonthStamp } from '@/lib/format';

/**
 * Presentation vocabulary for the service registry.
 *
 * `status` describes whether the thing is still running, which is what the CV
 * supports. It is deliberately not an SLA, so nothing here pulses, counts down
 * or otherwise implies a health check is happening.
 */

export const STATUS_LABEL: Record<SystemStatus, string> = {
  operational: 'Live',
  shipped: 'Shipped',
  prototype: 'Prototype',
};

export const STATUS_TONE: Record<SystemStatus, Tone> = {
  operational: 'ok',
  shipped: 'neutral',
  prototype: 'warn',
};

export interface TierMeta {
  label: string;
}

export const TIER_META: Record<SystemTier, TierMeta> = {
  flagship: {
    label: 'Platforms',
  },
  selected: {
    label: 'Selected',
  },
  earlier: {
    label: 'Earlier',
  },
};

const HIITOWN_ORIGIN = 'hiitown-founding-engineer';

const HIITOWN_SURFACE: Record<string, string> = {
  'hiitown-events': 'Events',
  'hiitown-logistics': 'Logistics',
  'hiitown-platform': 'Multi-tenant',
};

/** Glance title: Hiitown surfaces stay one venture, named as such. */
export function formatServiceName({ system }: { system: SystemBuild }): string {
  if (system.originId !== HIITOWN_ORIGIN) return system.name;
  const surface = HIITOWN_SURFACE[system.id];
  return surface === undefined ? system.name : `Hiitown · ${surface}`;
}

/** "Mar 2024 — Nov 2025", "Jun 2025", or "—" when the CV gives no date. */
export function formatSystemWindow({ system }: { system: SystemBuild }): string {
  if (system.period !== null) {
    return formatDateRange({ start: system.period.start, end: system.period.end });
  }
  if (system.date !== null) {
    return formatMonthStamp({ stamp: system.date });
  }
  return '—';
}

/** `svc/teachbuddy` — the registry handle shown on each service. */
export function formatServiceHandle({ system }: { system: SystemBuild }): string {
  return `svc/${system.id}`;
}

/** Sentence-case a stored ALL-CAPS category without changing its words. */
export function formatCategory({ category }: { category: string }): string {
  return category.replace(/[A-Za-z0-9]+/g, (word) => {
    if (word.length <= 2) return word.toUpperCase();
    return `${word.charAt(0).toUpperCase()}${word.slice(1).toLowerCase()}`;
  });
}

/** Quiet glance line: category and window, one phrase. */
export function formatGlanceLine({ system }: { system: SystemBuild }): string {
  return `${formatCategory({ category: system.category })} · ${formatSystemWindow({ system })}`;
}

/** "v4.0.0 — Voizzit IndiaFirst", or null where the build stands alone. */
export function resolveOriginLabel({ originId }: { originId: string | null }): string | null {
  if (originId === null) return null;
  const deployment = getDeployment({ id: originId });
  if (deployment === undefined) return null;
  return `${deployment.release} — ${deployment.company}`;
}

/** The one or two figures a recruiter should see before locking the row. */
export function getGlanceMetrics({ system }: { system: SystemBuild }): SystemMetric[] {
  return system.metrics.slice(0, 2);
}

export interface GlanceStack {
  items: string[];
  overflow: number;
}

/** First few stack tokens for the glance row; the rest live in the drawer. */
export function getGlanceStack({
  system,
  limit = 3,
}: {
  system: SystemBuild;
  limit?: number;
}): GlanceStack {
  return {
    items: system.stack.slice(0, limit),
    overflow: Math.max(0, system.stack.length - limit),
  };
}

export const TIER_ORDER: readonly SystemTier[] = ['flagship', 'selected', 'earlier'];

export const SERVICE_QUERY_KEY = 'svc';

/** Scale products a recruiter should see open without a click. */
export const DEFAULT_OPEN_SERVICE_IDS: readonly string[] = [
  'oxygean-platform',
  'teachbuddy',
  'hiitown-events',
];

/** Parse `?svc=` first, then `#id`, and only accept ids that are on the rack. */
export function readServiceId({
  search,
  hash,
  knownIds,
}: {
  search: string;
  hash: string;
  knownIds: ReadonlySet<string>;
}): string | null {
  const query = search.startsWith('?') ? search.slice(1) : search;
  const fromQuery = new URLSearchParams(query).get(SERVICE_QUERY_KEY);
  if (fromQuery !== null && knownIds.has(fromQuery)) return fromQuery;

  const fromHash = hash.replace(/^#/, '');
  if (fromHash !== '' && knownIds.has(fromHash)) return fromHash;

  return null;
}

/** Next `?svc=` search string. Empty string when nothing is locked. */
export function nextServiceSearch({
  id,
  search,
}: {
  id: string | null;
  search: string;
}): string {
  const query = search.startsWith('?') ? search.slice(1) : search;
  const params = new URLSearchParams(query);
  if (id === null) {
    params.delete(SERVICE_QUERY_KEY);
  } else {
    params.set(SERVICE_QUERY_KEY, id);
  }
  const next = params.toString();
  return next === '' ? '' : `?${next}`;
}
