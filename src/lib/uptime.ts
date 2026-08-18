/**
 * Live uptime maths for the HUD counter.
 *
 * Pure and React-free: the HUD drives it from an interval and re-renders with
 * whatever cadence it wants. Calendar-accurate — years and months step on the
 * anniversary rather than being approximated from a day count.
 */
import { padNumber } from './format';

export interface UptimeBreakdown {
  years: number;
  months: number;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  /** Whole days elapsed in total, for odometers that want one big number. */
  totalDays: number;
  totalSeconds: number;
}

const MS_PER_SECOND = 1000;
const MS_PER_MINUTE = 60 * MS_PER_SECOND;
const MS_PER_HOUR = 60 * MS_PER_MINUTE;
const MS_PER_DAY = 24 * MS_PER_HOUR;

/** Days in the month preceding `year`/`month` (month is 0-indexed). */
function daysInPreviousMonth({ year, month }: { year: number; month: number }): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

/**
 * Break the interval between `since` and `now` into calendar components.
 *
 * Computed in UTC so that server and client agree regardless of where either
 * is running — the HUD would otherwise flicker on hydration.
 */
export function computeUptime({
  since,
  now = new Date(),
}: {
  since: Date;
  now?: Date;
}): UptimeBreakdown {
  const elapsedMs = Math.max(0, now.getTime() - since.getTime());

  let years = now.getUTCFullYear() - since.getUTCFullYear();
  let months = now.getUTCMonth() - since.getUTCMonth();
  let days = now.getUTCDate() - since.getUTCDate();

  let hours = now.getUTCHours() - since.getUTCHours();
  let minutes = now.getUTCMinutes() - since.getUTCMinutes();
  let seconds = now.getUTCSeconds() - since.getUTCSeconds();

  if (seconds < 0) {
    seconds += 60;
    minutes -= 1;
  }
  if (minutes < 0) {
    minutes += 60;
    hours -= 1;
  }
  if (hours < 0) {
    hours += 24;
    days -= 1;
  }
  if (days < 0) {
    days += daysInPreviousMonth({ year: now.getUTCFullYear(), month: now.getUTCMonth() });
    months -= 1;
  }
  if (months < 0) {
    months += 12;
    years -= 1;
  }

  return {
    years: Math.max(0, years),
    months: Math.max(0, months),
    days: Math.max(0, days),
    hours,
    minutes,
    seconds,
    totalDays: Math.floor(elapsedMs / MS_PER_DAY),
    totalSeconds: Math.floor(elapsedMs / MS_PER_SECOND),
  };
}

/**
 * "12 YRS 04 MO 18 D 06:41:22" — the status-bar readout.
 *
 * Zero-padded so the string never changes width and the HUD does not jitter.
 */
export function formatUptime({
  since,
  now = new Date(),
  breakdown,
}: {
  since?: Date;
  now?: Date;
  /** Pass a precomputed breakdown to avoid recomputing inside a render loop. */
  breakdown?: UptimeBreakdown;
}): string {
  const parts =
    breakdown ??
    computeUptime({ since: since ?? new Date(0), now });

  const clock = [parts.hours, parts.minutes, parts.seconds]
    .map((value) => padNumber({ value }))
    .join(':');

  return `${padNumber({ value: parts.years })} YRS ${padNumber({ value: parts.months })} MO ${padNumber({ value: parts.days })} D ${clock}`;
}

/** Coarse form for tight spaces: "12 YRS 04 MO". */
export function formatUptimeCompact({
  since,
  now = new Date(),
  breakdown,
}: {
  since?: Date;
  now?: Date;
  breakdown?: UptimeBreakdown;
}): string {
  const parts = breakdown ?? computeUptime({ since: since ?? new Date(0), now });
  return `${padNumber({ value: parts.years })} YRS ${padNumber({ value: parts.months })} MO`;
}
