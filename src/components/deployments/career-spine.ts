/**
 * Geometry for the career spine.
 *
 * Salaried roles sit on a trunk, newest at the top. Ventures and advisory
 * work hang off the primary they overlapped when they started — the same
 * "alongside, not instead" fact the ledger states in words. Node size is
 * duration in whole months. There is no impact score.
 */

import type { Deployment, DeploymentKind, DeploymentStatus } from '@/data';
import { computeDuration, formatDateRange, formatDuration } from '@/lib/format';

import { KIND_LABEL, STATUS_LABEL } from './release';
import { monthsFor } from './timeline-scale';

export const SPINE_VIEW = { width: 720, height: 520 } as const;
export const SPINE_TRUNK_X = 276;
export const SPINE_SATELLITE_X = 508;
export const SPINE_PAD_Y = 58;
export const SPINE_SNAP_DISTANCE = 32;
export const SPINE_MARKER_MIN = 10;
export const SPINE_MARKER_SPAN = 12;

export interface SpineNode {
  id: string;
  company: string;
  role: string;
  release: string;
  kind: DeploymentKind;
  status: DeploymentStatus;
  kindLabel: string;
  statusLabel: string;
  rangeLabel: string;
  durationLabel: string;
  startYear: number;
  totalMonths: number;
  concurrent: boolean;
  /** Primary this satellite branched from. Null on the trunk. */
  hostId: string | null;
  hostCompany: string | null;
}

export interface PlacedSpineNode extends SpineNode {
  x: number;
  y: number;
  markerRadius: number;
}

export interface CareerSpine {
  nodes: SpineNode[];
  trunkIds: string[];
  satelliteIds: string[];
  primaryNodeId: string | null;
  windowLabel: string;
  trunkCount: number;
  satelliteCount: number;
  activeCount: number;
  maxMonths: number;
}

function nowMonths({ now }: { now: Date }): number {
  return now.getFullYear() * 12 + now.getMonth();
}

function rangeOf({ deployment, now }: { deployment: Deployment; now: Date }): [number, number] {
  const start = monthsFor({ stamp: deployment.start, edge: 'start' });
  const end =
    deployment.end === null ? nowMonths({ now }) : monthsFor({ stamp: deployment.end, edge: 'end' });
  return [start, end];
}

function startKey({ deployment }: { deployment: Deployment }): number {
  return monthsFor({ stamp: deployment.start, edge: 'start' });
}

function rangesOverlap({
  left,
  right,
}: {
  left: [number, number];
  right: [number, number];
}): boolean {
  return left[0] <= right[1] && right[0] <= left[1];
}

export function roundCoord({ value }: { value: number }): number {
  return Number(value.toFixed(2));
}

export function markerRadius({
  totalMonths,
  maxMonths,
}: {
  totalMonths: number;
  maxMonths: number;
}): number {
  if (maxMonths <= 0) return SPINE_MARKER_MIN;
  const t = Math.sqrt(totalMonths / maxMonths);
  return roundCoord({ value: SPINE_MARKER_MIN + t * SPINE_MARKER_SPAN });
}

/**
 * The salaried role that was already running when the side work began.
 * Derived from dates only — the release tag is display, not the source.
 */
export function resolveHostId({
  concurrent,
  primaries,
  now,
}: {
  concurrent: Deployment;
  primaries: readonly Deployment[];
  now: Date;
}): string | null {
  if (primaries.length === 0) return null;

  const concurrentRange = rangeOf({ deployment: concurrent, now });
  const overlapping = primaries.filter((primary) =>
    rangesOverlap({ left: concurrentRange, right: rangeOf({ deployment: primary, now }) }),
  );
  const pool = overlapping.length > 0 ? overlapping : [...primaries];
  const concurrentStart = concurrentRange[0];

  const alreadyRunning = pool
    .filter((primary) => startKey({ deployment: primary }) <= concurrentStart)
    .sort((left, right) => startKey({ deployment: right }) - startKey({ deployment: left }));

  return (alreadyRunning[0] ?? pool.sort((left, right) => startKey({ deployment: left }) - startKey({ deployment: right }))[0])
    ?.id ?? null;
}

function toNode({
  deployment,
  now,
  hostId,
  hostCompany,
}: {
  deployment: Deployment;
  now: Date;
  hostId: string | null;
  hostCompany: string | null;
}): SpineNode {
  return {
    id: deployment.id,
    company: deployment.company,
    role: deployment.role,
    release: deployment.release,
    kind: deployment.kind,
    status: deployment.status,
    kindLabel: KIND_LABEL[deployment.kind],
    statusLabel: STATUS_LABEL[deployment.status],
    rangeLabel: formatDateRange({ start: deployment.start, end: deployment.end }),
    durationLabel: formatDuration({ start: deployment.start, end: deployment.end, now }),
    startYear: deployment.start.year,
    totalMonths: computeDuration({ start: deployment.start, end: deployment.end, now }).totalMonths,
    concurrent: deployment.kind !== 'primary',
    hostId,
    hostCompany,
  };
}

export function buildCareerSpine({
  deployments,
  now,
}: {
  deployments: readonly Deployment[];
  now: Date;
}): CareerSpine {
  const primaries = deployments
    .filter((deployment) => deployment.kind === 'primary')
    .sort((left, right) => startKey({ deployment: right }) - startKey({ deployment: left }));
  const concurrents = deployments.filter((deployment) => deployment.kind !== 'primary');

  const hostById = new Map<string, Deployment>();
  primaries.forEach((primary) => {
    hostById.set(primary.id, primary);
  });

  const trunk = primaries.map((deployment) =>
    toNode({ deployment, now, hostId: null, hostCompany: null }),
  );
  const satellites = concurrents.map((deployment) => {
    const hostId = resolveHostId({ concurrent: deployment, primaries, now });
    return toNode({
      deployment,
      now,
      hostId,
      hostCompany: hostId === null ? null : (hostById.get(hostId)?.company ?? null),
    });
  });

  const nodes = [...trunk, ...satellites];
  const maxMonths = nodes.reduce((max, node) => Math.max(max, node.totalMonths), 0);
  const earliest = deployments.reduce(
    (min, deployment) => (deployment.start.year < min ? deployment.start.year : min),
    deployments[0]?.start.year ?? now.getFullYear(),
  );
  const activePrimary = trunk.find((node) => node.status === 'active');

  return {
    nodes,
    trunkIds: trunk.map((node) => node.id),
    satelliteIds: satellites.map((node) => node.id),
    primaryNodeId: activePrimary?.id ?? trunk[0]?.id ?? null,
    windowLabel: formatDateRange({
      start: { year: earliest },
      end: null,
    }),
    trunkCount: trunk.length,
    satelliteCount: satellites.length,
    activeCount: nodes.filter((node) => node.status === 'active').length,
    maxMonths,
  };
}

export function placeSpineNodes({ spine }: { spine: CareerSpine }): PlacedSpineNode[] {
  const trunk = spine.nodes.filter((node) => !node.concurrent);
  const satellites = spine.nodes.filter((node) => node.concurrent);
  const usable = SPINE_VIEW.height - SPINE_PAD_Y * 2;
  const step = trunk.length <= 1 ? 0 : usable / (trunk.length - 1);

  const placedTrunk: PlacedSpineNode[] = trunk.map((node, index) => ({
    ...node,
    x: SPINE_TRUNK_X,
    y: roundCoord({ value: SPINE_PAD_Y + index * step }),
    markerRadius: markerRadius({ totalMonths: node.totalMonths, maxMonths: spine.maxMonths }),
  }));

  const trunkById = new Map(placedTrunk.map((node) => [node.id, node]));
  const satellitesByHost = new Map<string, SpineNode[]>();
  satellites.forEach((node) => {
    const hostId = node.hostId ?? placedTrunk[0]?.id ?? node.id;
    const group = satellitesByHost.get(hostId) ?? [];
    group.push(node);
    satellitesByHost.set(hostId, group);
  });

  const placedSatellites: PlacedSpineNode[] = [];
  satellitesByHost.forEach((group, hostId) => {
    const host = trunkById.get(hostId) ?? placedTrunk[0];
    const hostY = host?.y ?? SPINE_PAD_Y;
    group.forEach((node, index) => {
      const offset = (index - (group.length - 1) / 2) * 36;
      placedSatellites.push({
        ...node,
        x: SPINE_SATELLITE_X,
        y: roundCoord({ value: hostY + offset }),
        markerRadius: markerRadius({ totalMonths: node.totalMonths, maxMonths: spine.maxMonths }),
      });
    });
  });

  return [...placedTrunk, ...placedSatellites].sort((left, right) =>
    left.y === right.y ? left.x - right.x : left.y - right.y,
  );
}

export function findNodeById({
  placed,
  id,
}: {
  placed: PlacedSpineNode[];
  id: string | null;
}): PlacedSpineNode | null {
  if (id === null) return null;
  return placed.find((node) => node.id === id) ?? null;
}

export function findNearestNode({
  placed,
  x,
  y,
  maxDistance = SPINE_SNAP_DISTANCE,
}: {
  placed: PlacedSpineNode[];
  x: number;
  y: number;
  maxDistance?: number;
}): PlacedSpineNode | null {
  let nearest: PlacedSpineNode | null = null;
  let best = maxDistance;

  placed.forEach((node) => {
    const distance = Math.hypot(node.x - x, node.y - y);
    if (distance <= best) {
      best = distance;
      nearest = node;
    }
  });

  return nearest;
}

export function stepNodeId({
  placed,
  currentId,
  delta,
}: {
  placed: PlacedSpineNode[];
  currentId: string | null;
  delta: number;
}): string | null {
  if (placed.length === 0) return null;
  const currentIndex = placed.findIndex((node) => node.id === currentId);
  const from = currentIndex === -1 ? 0 : currentIndex;
  const next = (from + delta + placed.length * 8) % placed.length;
  return placed[next]?.id ?? null;
}
