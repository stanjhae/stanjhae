/**
 * The trajectory globe.
 *
 * Feature code imports `GlobeMount` — it carries the dynamic import and the
 * pre-reserved loading box. `TrajectoryGlobe` is exported for anything that wants
 * to own mounting itself.
 *
 * The barrel deliberately stops at components. `./geo` is pure, DOM-free
 * geometry that server components use for the trajectory distances, and it is
 * imported directly so a server render never pulls the client island in behind
 * it. `./scene` is never imported statically by anything.
 */

export { GlobeMount } from './GlobeMount';
export { GlobeSkeleton, type GlobeSkeletonProps } from './GlobeSkeleton';
export { TrajectoryGlobe, type TrajectoryGlobeProps } from './TrajectoryGlobe';
