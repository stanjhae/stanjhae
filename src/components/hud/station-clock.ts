import { identity } from '@/data/identity';
import { computeUptime, formatUptime, formatUptimeCompact } from '@/lib/uptime';
import { UPTIME_ORIGIN } from '@/data/identity';

/**
 * Station time formatting for the status bar.
 *
 * The clock is the operator's local time in Dubai, not the visitor's — this is
 * a station readout, so it shows where the station is. The offset is printed
 * alongside it so a visitor elsewhere can read it without guessing.
 *
 * Every placeholder below is exactly as wide as the value it stands in for, so
 * the chrome does not reflow on the first tick after hydration.
 */

const STATION_ZONE = identity.location.timeZone;

const timeFormatter = new Intl.DateTimeFormat('en-GB', {
  timeZone: STATION_ZONE,
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
});

const dateFormatter = new Intl.DateTimeFormat('en-GB', {
  timeZone: STATION_ZONE,
  weekday: 'short',
  day: '2-digit',
  month: 'short',
});

/** "14:22:07", or the dashed placeholder before the clock goes live. */
export const STATION_TIME_PLACEHOLDER = '--:--:--';

/** "TUE 18 AUG". */
export const STATION_DATE_PLACEHOLDER = '--- -- ---';

/** "12 YRS 04 MO 18 D 06:41:22". */
export const UPTIME_PLACEHOLDER = '-- YRS -- MO -- D --:--:--';

/** "12 YRS 04 MO". */
export const UPTIME_COMPACT_PLACEHOLDER = '-- YRS -- MO';

export function formatStationTime({ now }: { now: Date | null }): string {
  return now === null ? STATION_TIME_PLACEHOLDER : timeFormatter.format(now);
}

export function formatStationDate({ now }: { now: Date | null }): string {
  if (now === null) return STATION_DATE_PLACEHOLDER;
  return dateFormatter.format(now).replace(/,/g, '').toUpperCase();
}

export function formatStationUptime({
  now,
  compact = false,
}: {
  now: Date | null;
  compact?: boolean;
}): string {
  if (now === null) return compact ? UPTIME_COMPACT_PLACEHOLDER : UPTIME_PLACEHOLDER;

  const breakdown = computeUptime({ since: UPTIME_ORIGIN, now });
  return compact ? formatUptimeCompact({ breakdown }) : formatUptime({ breakdown });
}

/** ISO string for the `datetime` attribute on the clock's `<time>` element. */
export function stationDateTimeAttribute({ now }: { now: Date | null }): string | undefined {
  return now === null ? undefined : now.toISOString();
}
