/**
 * Spherical geometry for the trajectory globe.
 *
 * Deliberately independent of d3-geo. d3's orthographic projection folds the
 * far hemisphere back onto the visible disc when called point-by-point (its
 * clipping lives in the stream API, not in `projection(point)`), and the globe
 * needs an exact front/back test for every dot, arc sample and marker on every
 * frame. Working in unit vectors gives that test for free and costs one
 * sin/cos pair per frame instead of per point.
 *
 * Camera convention: the viewer sits on +y looking towards the origin. Screen
 * x is +x, screen up is +z, and `depth` is the +y component — positive means
 * the point faces the camera. d3-geo is still used, but only once, to rasterise
 * the land mask.
 *
 * Pure and DOM-free so the server components can share the distance maths with
 * the canvas island.
 */

import type { Waypoint, WaypointArc } from '@/data/types';

export const EARTH_RADIUS_KM = 6371;

const DEGREES_TO_RADIANS = Math.PI / 180;

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface LonLat {
  lon: number;
  lat: number;
}

export function toRadians({ degrees }: { degrees: number }): number {
  return degrees * DEGREES_TO_RADIANS;
}

/** Unit vector for a geographic coordinate, before any camera rotation. */
export function toCartesian({ lon, lat, radius = 1 }: LonLat & { radius?: number }): Vec3 {
  const lonRad = toRadians({ degrees: lon });
  const latRad = toRadians({ degrees: lat });
  const cosLat = Math.cos(latRad);

  return {
    x: radius * cosLat * Math.cos(lonRad),
    y: radius * cosLat * Math.sin(lonRad),
    z: radius * Math.sin(latRad),
  };
}

/** Central angle between two coordinates, in radians. */
export function centralAngle({ from, to }: { from: LonLat; to: LonLat }): number {
  const fromLat = toRadians({ degrees: from.lat });
  const toLat = toRadians({ degrees: to.lat });
  const deltaLat = toLat - fromLat;
  const deltaLon = toRadians({ degrees: to.lon - from.lon });

  const haversine =
    Math.sin(deltaLat / 2) ** 2 +
    Math.cos(fromLat) * Math.cos(toLat) * Math.sin(deltaLon / 2) ** 2;

  return 2 * Math.asin(Math.min(1, Math.sqrt(haversine)));
}

/** Great-circle distance in kilometres. */
export function greatCircleDistanceKm({ from, to }: { from: LonLat; to: LonLat }): number {
  return centralAngle({ from, to }) * EARTH_RADIUS_KM;
}

/**
 * Spherical linear interpolation between two unit vectors.
 *
 * Falls back to the linear blend for near-coincident endpoints, where the
 * `sin(omega)` denominator collapses — Debrecen and Budapest are 190 km apart
 * and hit exactly that case.
 */
export function slerp({ from, to, t }: { from: Vec3; to: Vec3; t: number }): Vec3 {
  const dot = Math.min(1, Math.max(-1, from.x * to.x + from.y * to.y + from.z * to.z));
  const omega = Math.acos(dot);
  const sinOmega = Math.sin(omega);

  if (sinOmega < 1e-6) {
    return {
      x: from.x + (to.x - from.x) * t,
      y: from.y + (to.y - from.y) * t,
      z: from.z + (to.z - from.z) * t,
    };
  }

  const a = Math.sin((1 - t) * omega) / sinOmega;
  const b = Math.sin(t * omega) / sinOmega;

  return {
    x: from.x * a + to.x * b,
    y: from.y * a + to.y * b,
    z: from.z * a + to.z * b,
  };
}

/**
 * Great-circle path between two coordinates, sampled as unit-sphere vectors and
 * lifted off the surface so the arc reads as a flight path rather than a line
 * painted on the ground.
 *
 * The lift is a sine bump scaled by the span, so a short hop (Debrecen to
 * Budapest) stays low and a long one (Lagos to Debrecen) arches.
 */
export function sampleGreatCircle({
  from,
  to,
  steps,
  maxLift = 0.14,
}: {
  from: LonLat;
  to: LonLat;
  steps: number;
  maxLift?: number;
}): Float32Array {
  const start = toCartesian({ lon: from.lon, lat: from.lat });
  const end = toCartesian({ lon: to.lon, lat: to.lat });
  const span = centralAngle({ from, to });
  const lift = maxLift * Math.min(1, span / (Math.PI / 3));
  const points = new Float32Array(steps * 3);

  for (let index = 0; index < steps; index += 1) {
    const t = steps === 1 ? 0 : index / (steps - 1);
    const point = slerp({ from: start, to: end, t });
    const radius = 1 + lift * Math.sin(Math.PI * t);
    points[index * 3] = point.x * radius;
    points[index * 3 + 1] = point.y * radius;
    points[index * 3 + 2] = point.z * radius;
  }

  return points;
}

/* ── Trajectory metrics ─────────────────────────────────────────────────── */

export interface TrajectoryLeg {
  id: string;
  from: Waypoint;
  to: Waypoint;
  distanceKm: number;
}

/**
 * Resolve the arc manifest into legs with their great-circle distances.
 *
 * The distances are derived from the coordinates already in `waypoints.ts`, not
 * transcribed from anywhere — the only figures on the site that are computed
 * rather than quoted.
 */
export function resolveTrajectoryLegs({
  waypoints,
  arcs,
}: {
  waypoints: Waypoint[];
  arcs: WaypointArc[];
}): TrajectoryLeg[] {
  const byId = new Map(waypoints.map((waypoint) => [waypoint.id, waypoint]));

  return arcs
    .slice()
    .sort((left, right) => left.order - right.order)
    .flatMap((arc) => {
      const from = byId.get(arc.from);
      const to = byId.get(arc.to);
      if (from === undefined || to === undefined) return [];

      return [
        {
          id: arc.id,
          from,
          to,
          distanceKm: greatCircleDistanceKm({ from, to }),
        },
      ];
    });
}

/** Total path length along the trajectory, in kilometres. */
export function trajectoryLengthKm({
  waypoints,
  arcs,
}: {
  waypoints: Waypoint[];
  arcs: WaypointArc[];
}): number {
  return resolveTrajectoryLegs({ waypoints, arcs }).reduce(
    (total, leg) => total + leg.distanceKm,
    0,
  );
}

/** "6°40′N 3°09′E" — coordinates in the notation an instrument would print. */
export function formatCoordinates({ lat, lon }: { lat: number; lon: number }): string {
  const format = ({ value, positive, negative }: { value: number; positive: string; negative: string }) => {
    const magnitude = Math.abs(value);
    const degrees = Math.floor(magnitude);
    const minutes = Math.round((magnitude - degrees) * 60);
    const carry = minutes === 60;
    const hemisphere = value >= 0 ? positive : negative;
    return `${degrees + (carry ? 1 : 0)}°${String(carry ? 0 : minutes).padStart(2, '0')}′${hemisphere}`;
  };

  return `${format({ value: lat, positive: 'N', negative: 'S' })} ${format({ value: lon, positive: 'E', negative: 'W' })}`;
}
