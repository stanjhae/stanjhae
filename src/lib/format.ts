/**
 * Display formatting for the data layer.
 *
 * The data layer never stores display strings — it stores structured values and
 * these helpers derive the text. That keeps "Mar 2024 — Nov 2025" and
 * "1 yr 9 mo" consistent everywhere and localisable later.
 */

/**
 * A point on the calendar with optional month and day precision.
 *
 * `month` is 1-indexed (1 = January) and optional: the CV states some periods
 * at year precision only (Hiitown, "2022 - Present"), and inventing a month
 * would be a fabrication. Formatters render year-only stamps as "2022";
 * duration maths widens a year-only stamp to the full year it denotes.
 */
export interface MonthStamp {
  year: number;
  month?: number;
  day?: number;
}

const MONTH_LABELS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const;

/** Text used wherever an open-ended period needs a terminator. */
export const PRESENT_LABEL = 'Present';

/** "Mar 2024", or "2022" when the stamp carries year precision only. */
export function formatMonthStamp({
  stamp,
  uppercase = false,
}: {
  stamp: MonthStamp;
  uppercase?: boolean;
}): string {
  const monthLabel = stamp.month === undefined ? undefined : MONTH_LABELS[stamp.month - 1];
  const monthAndYear = monthLabel === undefined ? `${stamp.year}` : `${monthLabel} ${stamp.year}`;
  const text = stamp.day && monthLabel ? `${stamp.day} ${monthAndYear}` : monthAndYear;
  return uppercase ? text.toUpperCase() : text;
}

/** "Mar 2024 — Nov 2025" / "Dec 2025 — Present". */
export function formatDateRange({
  start,
  end,
  separator = ' — ',
  uppercase = false,
  presentLabel = PRESENT_LABEL,
}: {
  start: MonthStamp;
  end: MonthStamp | null;
  separator?: string;
  uppercase?: boolean;
  presentLabel?: string;
}): string {
  const startText = formatMonthStamp({ stamp: start, uppercase });
  const endText =
    end === null
      ? uppercase
        ? presentLabel.toUpperCase()
        : presentLabel
      : formatMonthStamp({ stamp: end, uppercase });
  return `${startText}${separator}${endText}`;
}

export interface Duration {
  years: number;
  months: number;
  totalMonths: number;
}

/**
 * Inclusive month count between two stamps.
 *
 * Year-precision stamps widen to the period they actually denote: a year-only
 * start means January, a year-only end means December. An open end (`null`)
 * measures to `now`.
 */
export function computeDuration({
  start,
  end,
  now = new Date(),
}: {
  start: MonthStamp;
  end: MonthStamp | null;
  now?: Date;
}): Duration {
  const startMonths = start.year * 12 + ((start.month ?? 1) - 1);
  const endMonths =
    end === null
      ? now.getFullYear() * 12 + now.getMonth()
      : end.year * 12 + ((end.month ?? 12) - 1);

  const totalMonths = Math.max(1, endMonths - startMonths + 1);
  return {
    years: Math.floor(totalMonths / 12),
    months: totalMonths % 12,
    totalMonths,
  };
}

/** "1 yr 9 mo" / "11 mo" / "2 yrs". */
export function formatDuration({
  start,
  end,
  now = new Date(),
  uppercase = false,
}: {
  start: MonthStamp;
  end: MonthStamp | null;
  now?: Date;
  uppercase?: boolean;
}): string {
  const { years, months } = computeDuration({ start, end, now });
  const parts: string[] = [];
  if (years > 0) parts.push(`${years} ${years === 1 ? 'yr' : 'yrs'}`);
  if (months > 0) parts.push(`${months} mo`);
  const text = parts.length > 0 ? parts.join(' ') : '1 mo';
  return uppercase ? text.toUpperCase() : text;
}

/** Locale-grouped integer, e.g. 400000 -> "400,000". */
export function formatNumber({
  value,
  locale = 'en-US',
  fractionDigits = 0,
}: {
  value: number;
  locale?: string;
  fractionDigits?: number;
}): string {
  return new Intl.NumberFormat(locale, {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(value);
}

/** Odometer-friendly short form, e.g. 400000 -> "400K", 1500000 -> "1.5M". */
export function formatCompactNumber({
  value,
  locale = 'en-US',
}: {
  value: number;
  locale?: string;
}): string {
  return new Intl.NumberFormat(locale, {
    notation: 'compact',
    maximumFractionDigits: 1,
  })
    .format(value)
    .toUpperCase();
}

/** Clamped percentage of a value against a maximum, e.g. Gauge fills. */
export function toPercent({
  value,
  max = 100,
  min = 0,
}: {
  value: number;
  max?: number;
  min?: number;
}): number {
  if (max === min) return 0;
  const ratio = (value - min) / (max - min);
  return Math.min(100, Math.max(0, ratio * 100));
}

/** "07" — fixed-width numerics for clock and counter readouts. */
export function padNumber({ value, length = 2 }: { value: number; length?: number }): string {
  return Math.abs(Math.trunc(value)).toString().padStart(length, '0');
}

/** "v5.0.0" -> "5.0.0"; leaves already-bare tags untouched. */
export function stripReleasePrefix({ release }: { release: string }): string {
  return release.startsWith('v') ? release.slice(1) : release;
}
