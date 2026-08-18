/**
 * Geometry for the deploy history.
 *
 * The module renders every engagement against one shared month axis so that
 * span and overlap are readable at a glance: the two Track24 roles butt up
 * against each other as a progression, and Hiitown runs underneath four
 * consecutive primary releases. All maths is in whole months, matching the
 * precision the CV actually gives.
 */

import type { Deployment, DeploymentKind, DeploymentStatus, MonthStamp } from '@/data';
import { formatDateRange, formatDuration } from '@/lib/format';

export interface TimelineWindow {
  /** Months since year zero at the left edge of the axis (a January). */
  startMonths: number;
  /** Months since year zero at the right edge (a December). */
  endMonths: number;
  totalMonths: number;
}

/**
 * A year-precision stamp denotes a whole year, so it widens outward depending
 * on which edge of a range it sits on — January for a start, December for an
 * end. Inventing a month would be a fabrication.
 */
export function monthsFor({ stamp, edge }: { stamp: MonthStamp; edge: 'start' | 'end' }): number {
  const month = stamp.month ?? (edge === 'start' ? 1 : 12);
  return stamp.year * 12 + (month - 1);
}

function nowMonths({ now }: { now: Date }): number {
  return now.getFullYear() * 12 + now.getMonth();
}

/** Snaps outward to whole calendar years so the year axis ticks land on edges. */
export function computeTimelineWindow({
  deployments,
  now,
}: {
  deployments: Deployment[];
  now: Date;
}): TimelineWindow {
  const current = nowMonths({ now });
  const starts = deployments.map((deployment) => monthsFor({ stamp: deployment.start, edge: 'start' }));
  const ends = deployments.map((deployment) =>
    deployment.end === null ? current : monthsFor({ stamp: deployment.end, edge: 'end' }),
  );

  const startMonths = Math.floor(Math.min(...starts) / 12) * 12;
  const endMonths = Math.floor(Math.max(current, ...ends) / 12) * 12 + 11;

  return { startMonths, endMonths, totalMonths: endMonths - startMonths + 1 };
}

export interface BarGeometry {
  offsetPercent: number;
  widthPercent: number;
}

export function computeBarGeometry({
  deployment,
  timeline,
  now,
}: {
  deployment: Deployment;
  timeline: TimelineWindow;
  now: Date;
}): BarGeometry {
  const start = monthsFor({ stamp: deployment.start, edge: 'start' });
  const end =
    deployment.end === null ? nowMonths({ now }) : monthsFor({ stamp: deployment.end, edge: 'end' });

  const offset = ((start - timeline.startMonths) / timeline.totalMonths) * 100;
  const width = ((end - start + 1) / timeline.totalMonths) * 100;

  return {
    offsetPercent: Math.max(0, Math.min(100, offset)),
    widthPercent: Math.max(1.5, Math.min(100 - offset, width)),
  };
}

export interface TimelineTick {
  year: number;
  offsetPercent: number;
}

export function computeYearTicks({ timeline }: { timeline: TimelineWindow }): TimelineTick[] {
  const firstYear = Math.floor(timeline.startMonths / 12);
  const lastYear = Math.floor(timeline.endMonths / 12);
  const ticks: TimelineTick[] = [];

  for (let year = firstYear; year <= lastYear; year += 1) {
    ticks.push({
      year,
      offsetPercent: ((year * 12 - timeline.startMonths) / timeline.totalMonths) * 100,
    });
  }

  return ticks;
}

/** A single row of the overlap chart, fully resolved on the server. */
export interface DeploymentSpan extends BarGeometry {
  id: string;
  release: string;
  company: string;
  role: string;
  kind: DeploymentKind;
  status: DeploymentStatus;
  /** True for ventures and advisory work — the entries that run concurrently. */
  concurrent: boolean;
  rangeLabel: string;
  durationLabel: string;
}

/**
 * Durations are resolved here, on the server, and passed down as strings. The
 * client never recomputes them, so an open-ended role cannot drift between the
 * server render and hydration.
 */
export function buildDeploymentSpans({
  deployments,
  timeline,
  now,
}: {
  deployments: Deployment[];
  timeline: TimelineWindow;
  now: Date;
}): DeploymentSpan[] {
  return deployments.map((deployment) => ({
    id: deployment.id,
    release: deployment.release,
    company: deployment.company,
    role: deployment.role,
    kind: deployment.kind,
    status: deployment.status,
    concurrent: deployment.kind !== 'primary',
    rangeLabel: formatDateRange({ start: deployment.start, end: deployment.end, uppercase: true }),
    durationLabel: formatDuration({ start: deployment.start, end: deployment.end, now, uppercase: true }),
    ...computeBarGeometry({ deployment, timeline, now }),
  }));
}
