import type { SystemBuild, SystemStatus, SystemTier } from '@/data';
import { formatDateRange, formatMonthStamp } from '@/lib/format';
import type { Tone } from '@/components/primitives';

/**
 * Presentation vocabulary for the service registry.
 *
 * `status` describes whether the thing is still running, which is what the CV
 * supports. It is deliberately not an SLA, so nothing here pulses, counts down
 * or otherwise implies a health check is happening.
 */

export const STATUS_LABEL: Record<SystemStatus, string> = {
  operational: 'Operational',
  shipped: 'Shipped',
  prototype: 'Prototype',
};

export const STATUS_TONE: Record<SystemStatus, Tone> = {
  operational: 'ok',
  shipped: 'neutral',
  prototype: 'warn',
};

export interface TierMeta {
  code: string;
  label: string;
  blurb: string;
}

export const TIER_META: Record<SystemTier, TierMeta> = {
  flagship: {
    code: 'T1',
    label: 'Platforms',
    blurb: 'Production systems delivered inside a role. These carry the scale figures.',
  },
  selected: {
    code: 'T2',
    label: 'Selected builds',
    blurb: 'Independent builds from the CV’s selected work.',
  },
  earlier: {
    code: 'T3',
    label: 'Earlier builds',
    blurb: 'Prototypes and early production work, kept in the record for chronology.',
  },
};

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
