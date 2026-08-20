'use client';

import { useEffect, useRef, useState, type ComponentType } from 'react';

import { Box } from '@/components/primitives';
import type { Waypoint, WaypointArc } from '@/data/types';
import { cn } from '@/lib/cn';

import { GlobeSkeleton } from './GlobeSkeleton';

export interface GlobeMountProps {
  waypoints: Waypoint[];
  arcs: WaypointArc[];
  currentWaypointId: string;
  className?: string;
}

/**
 * Client-side entry point for the globe.
 *
 * The atlas chunk is requested only after the reserved box intersects the
 * viewport, so homepage LCP does not compete with it. A module-level
 * `next/dynamic` still prefetches on hydrate, which is why the import lives
 * inside the observer callback.
 */
export function GlobeMount({
  waypoints,
  arcs,
  currentWaypointId,
  className,
}: GlobeMountProps) {
  const rootRef = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(false);
  const [TrajectoryGlobe, setTrajectoryGlobe] = useState<ComponentType<{
    waypoints: Waypoint[];
    arcs: WaypointArc[];
    currentWaypointId: string;
    className?: string;
  }> | null>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (root === null) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry === undefined || !entry.isIntersecting) return;
        setInView(true);
        observer.disconnect();
      },
      { rootMargin: '160px' },
    );

    observer.observe(root);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!inView) return;

    let cancelled = false;
    void import(/* webpackPrefetch: false */ './TrajectoryGlobe').then((module) => {
      if (!cancelled) setTrajectoryGlobe(() => module.TrajectoryGlobe);
    });

    return () => {
      cancelled = true;
    };
  }, [inView]);

  return (
    <Box ref={rootRef} className={cn('relative w-full', className)}>
      {TrajectoryGlobe === null ? (
        <GlobeSkeleton className="absolute inset-0" />
      ) : (
        <TrajectoryGlobe
          waypoints={waypoints}
          arcs={arcs}
          currentWaypointId={currentWaypointId}
          className="absolute inset-0"
        />
      )}
    </Box>
  );
}
