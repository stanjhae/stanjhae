'use client';

import dynamic from 'next/dynamic';

import { Box } from '@/components/primitives';
import { cn } from '@/lib/cn';

import { GlobeSkeleton } from './GlobeSkeleton';
import type { TrajectoryGlobeProps } from './TrajectoryGlobe';

/**
 * Client-side entry point for the globe.
 *
 * `ssr: false` is only legal inside a client module, so this thin wrapper exists
 * to hold it: it keeps the canvas, the animation loop and the 108 KB atlas out of
 * the server render and out of the initial JavaScript payload.
 *
 * The sizing box lives here rather than inside either child, so the skeleton and
 * the canvas occupy an identical, already-reserved area and the swap costs no
 * layout shift.
 */
const TrajectoryGlobe = dynamic(
  () => import('./TrajectoryGlobe').then((module) => module.TrajectoryGlobe),
  {
    ssr: false,
    loading: () => <GlobeSkeleton className="absolute inset-0" />,
  },
);

export function GlobeMount({
  waypoints,
  arcs,
  currentWaypointId,
  className,
}: TrajectoryGlobeProps) {
  return (
    <Box className={cn('relative w-full', className)}>
      <TrajectoryGlobe
        waypoints={waypoints}
        arcs={arcs}
        currentWaypointId={currentWaypointId}
        className="absolute inset-0"
      />
    </Box>
  );
}
