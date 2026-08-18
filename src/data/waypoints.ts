import type { Waypoint, WaypointArc } from './types';

/**
 * Career trajectory, chronological.
 *
 * Coordinates are the cities themselves, for the orthographic globe and its
 * great-circle arcs. Every stop traces to the CV: Covenant University (Nigeria)
 * 2012–2014, University of Debrecen 2016–2019 followed by The IT Solutions in
 * Debrecen to Mar 2021, the QuickMed prototype delivered in Budapest in 2020,
 * and Dubai from the Track24 role in Mar 2021 onward.
 */
export const waypoints: Waypoint[] = [
  {
    id: 'nigeria',
    label: 'OTA / LAGOS',
    country: 'Nigeria',
    lat: 6.6718,
    lon: 3.1583,
    years: '2012 — 2014',
    fromYear: 2012,
    note: 'Covenant University, Computer Engineering',
  },
  {
    id: 'debrecen',
    label: 'DEBRECEN',
    country: 'Hungary',
    lat: 47.5316,
    lon: 21.6273,
    years: '2016 — 2021',
    fromYear: 2016,
    note: 'BSc Computer Science, then The IT Solutions',
  },
  {
    id: 'budapest',
    label: 'BUDAPEST',
    country: 'Hungary',
    lat: 47.4979,
    lon: 19.0402,
    years: '2020',
    fromYear: 2020,
    note: 'QuickMed healthcare prototype, POC lead',
  },
  {
    id: 'dubai',
    label: 'DUBAI',
    country: 'UAE',
    lat: 25.2048,
    lon: 55.2708,
    years: '2021 — Present',
    fromYear: 2021,
    note: 'Track24, Cashew Payments, Voizzit IndiaFirst, OXygean',
  },
];

/** Segments to draw between waypoints, in trajectory order. */
export const trajectoryArcs: WaypointArc[] = [
  { id: 'nigeria-debrecen', from: 'nigeria', to: 'debrecen', order: 0 },
  { id: 'debrecen-budapest', from: 'debrecen', to: 'budapest', order: 1 },
  { id: 'budapest-dubai', from: 'budapest', to: 'dubai', order: 2 },
];

export function getWaypoint({ id }: { id: string }): Waypoint | undefined {
  return waypoints.find((waypoint) => waypoint.id === id);
}

/** Current station — the last waypoint in the trajectory. */
export const currentWaypoint: Waypoint = waypoints[waypoints.length - 1] as Waypoint;

export const WAYPOINT_COUNT = waypoints.length;
