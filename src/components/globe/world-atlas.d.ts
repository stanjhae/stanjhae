/**
 * Types for the pre-built Natural Earth TopoJSON shipped by `world-atlas`.
 *
 * Declared ambiently rather than leaning on `resolveJsonModule`: letting
 * TypeScript infer a type from the 108 KB atlas literal is both slow and
 * useless, since the shape is already described by `topojson-specification`.
 */
declare module 'world-atlas/countries-110m.json' {
  import type { Topology } from 'topojson-specification';

  const topology: Topology;
  export default topology;
}
