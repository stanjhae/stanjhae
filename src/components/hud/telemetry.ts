import { ARSENAL_ITEM_COUNT, aiAugmentedEngineering } from '@/data/arsenal';
import { DEPLOYMENT_COUNT } from '@/data/deployments';
import { UPTIME_ORIGIN, identity } from '@/data/identity';
import { MODULE_COUNT } from '@/data/modules';
import { SYSTEM_COUNT, getSystem } from '@/data/systems';
import { WAYPOINT_COUNT } from '@/data/waypoints';
import { formatMonthStamp } from '@/lib/format';

/**
 * TICKER CONTENT — derived, never invented.
 *
 * Everything on the bottom rail traces to `src/data`, and every count is read
 * from the data layer rather than transcribed, so the ticker cannot drift out
 * of sync with what the site actually contains.
 *
 * The one thing this file must never do is fabricate a live metric. Nothing on
 * this site is being monitored, so there is no request rate, no latency and no
 * uptime percentage. What scrolls past is the CV, stated as instrumentation.
 *
 * Computed on the server and handed to the ticker as plain strings, which
 * keeps the whole CV out of the client bundle.
 */

export interface TelemetryFact {
  id: string;
  /** Field name, rendered muted. */
  label: string;
  /** The figure itself, rendered in ink. */
  value: string;
  /** `signal` marks the handful of figures worth reading first. */
  emphasis?: boolean;
}

function metricValue({ systemId, metricId }: { systemId: string; metricId: string }): string {
  const system = getSystem({ id: systemId });
  const metric = system?.metrics.find((candidate) => candidate.id === metricId);
  return metric?.value ?? '—';
}

function headlineValue({ id }: { id: string }): string {
  return identity.headlineStats.find((stat) => stat.id === id)?.display ?? '—';
}

const originStamp = formatMonthStamp({
  stamp: { year: UPTIME_ORIGIN.getUTCFullYear(), month: UPTIME_ORIGIN.getUTCMonth() + 1 },
  uppercase: true,
});

export const telemetryFacts: TelemetryFact[] = [
  { id: 'operator', label: 'OPERATOR', value: identity.name.toUpperCase() },
  { id: 'designation', label: 'DESIGNATION', value: identity.title.toUpperCase() },
  { id: 'station', label: 'STATION', value: identity.location.display.toUpperCase() },
  { id: 'offset', label: 'ZONE', value: identity.location.utcOffset },
  { id: 'origin', label: 'UPTIME ORIGIN', value: `01 ${originStamp}` },
  { id: 'span', label: 'BUILDING SOFTWARE', value: headlineValue({ id: 'years' }), emphasis: true },
  { id: 'deployments', label: 'DEPLOYMENTS', value: `${DEPLOYMENT_COUNT} RELEASES` },
  { id: 'systems', label: 'SYSTEMS', value: `${SYSTEM_COUNT} BUILDS` },
  { id: 'trajectory', label: 'TRAJECTORY', value: `${WAYPOINT_COUNT} WAYPOINTS` },
  { id: 'arsenal', label: 'ARSENAL', value: `${ARSENAL_ITEM_COUNT} CAPABILITIES` },
  { id: 'channels', label: 'CHANNELS', value: `${MODULE_COUNT} MODULES` },
  {
    id: 'mau',
    label: 'PLATFORM MAU',
    value: headlineValue({ id: 'mau' }),
    emphasis: true,
  },
  {
    id: 'devices',
    label: 'ACTIVE DEVICES',
    value: headlineValue({ id: 'devices' }),
    emphasis: true,
  },
  {
    id: 'crash',
    label: 'CRASH RATE',
    value: metricValue({ systemId: 'teachbuddy', metricId: 'crash-rate' }).toUpperCase(),
  },
  {
    id: 'partnerships',
    label: 'PARTNERSHIPS',
    value: metricValue({ systemId: 'oxygean-platform', metricId: 'partnerships' }).toUpperCase(),
  },
  {
    id: 'hiitown',
    label: 'HIITOWN TICKETS',
    value: metricValue({ systemId: 'hiitown-events', metricId: 'tickets' }),
  },
  {
    id: 'cursor',
    label: 'AI DELIVERY',
    value: aiAugmentedEngineering.distinction.replace(/\.$/, '').toUpperCase(),
  },
];
