/**
 * The globe renderer.
 *
 * Reached only through `await import('./scene')` from inside the client island,
 * which is what keeps d3-geo, topojson-client and the 108 KB Natural Earth atlas
 * out of the initial bundle.
 *
 * ── How the dot matrix is built ──────────────────────────────────────────────
 *
 * Testing 25,000 candidate points against ~180 country polygons with
 * `geoContains` is far too slow to redo on every resize. Instead the land
 * geometry is rasterised **once** into an offscreen equirectangular bitmap, and
 * that bitmap becomes an O(1) land lookup: any (lon, lat) maps straight to a
 * pixel. It is the only thing d3-geo is used for.
 *
 * Candidates come from latitude rings — a fixed angular step in latitude, with
 * the number of longitude samples per ring scaled by `cos(lat)` so spacing on
 * the sphere stays even instead of bunching towards the poles, and alternate
 * rings offset by half a step for hexagonal packing. Rings rather than a
 * Fibonacci spiral is a deliberate choice: they give the horizontal scanline
 * structure that reads as a dot-matrix display once the globe turns.
 *
 * Each surviving dot is stored as a unit vector, so a frame costs one sin/cos
 * pair plus a handful of multiplies per dot — no projection objects, no
 * per-frame allocation. Dots are then bucketed by depth, and the bucket index
 * sets both alpha and size, so the whole matrix draws in 16 state changes rather
 * than 8,000.
 */

import type { GeometryCollection } from 'topojson-specification';

import type { Waypoint, WaypointArc } from '@/data/types';

import { sampleGreatCircle, toCartesian, toRadians, type Vec3 } from './geo';
import { mixColors, relativeLuminance, rgba, type GlobePalette } from './palette';

/* ── Tuning ─────────────────────────────────────────────────────────────── */

/** Equirectangular land-mask resolution — 0.25° per pixel. */
const MASK_WIDTH = 1440;
const MASK_HEIGHT = 720;

/** Target on-screen spacing between adjacent land dots, in CSS pixels. */
const TARGET_DOT_SPACING = 5.4;
const MIN_STEP_DEGREES = 1.05;
const MAX_STEP_DEGREES = 3.2;
/** Without the atlas every candidate survives, so the sphere is sampled coarsely. */
const DEGRADED_STEP_DEGREES = 4.5;

/** Rings stop short of the poles, where they degenerate to a single point. */
const MAX_SAMPLED_LATITUDE = 88;

const DEPTH_BUCKETS = 8;

const ARC_SAMPLES = 128;
const LEG_SECONDS = 2.7;
const HOLD_SECONDS = 2.6;
const COMET_TAIL = 0.2;
const COMET_SEGMENTS = 18;

const GRATICULE_MERIDIAN_STEP = 30;
const GRATICULE_PARALLELS = [-60, -30, 0, 30, 60];

/**
 * Stroke weights in CSS pixels.
 *
 * Deliberately absolute rather than derived from the device ratio: a
 * one-device-pixel line is right for the graticule, which should sit under the
 * dot matrix, and far too faint for the arcs, which are the point of the whole
 * component.
 */
const ARC_GUIDE_WIDTH = 1;
const ARC_TRACE_WIDTH = 2.2;
const COMET_MAX_WIDTH = 3.6;
const MARKER_STROKE_WIDTH = 1.4;
const LABEL_HALO_WIDTH = 3;

/**
 * Fraction of the shorter canvas edge taken by the sphere.
 *
 * The tick ring reaches `TICK_RING_EXTENT` × the radius, and the two multiplied
 * together have to stay under 0.5 or the ring clips against the canvas edge.
 * They are as close to that ceiling as the arithmetic allows: on a wide, short
 * panel the sphere is bounded by the height, and every point of slack left here
 * reads as dead letterboxing either side of it.
 */
const RADIUS_RATIO = 0.455;
const TICK_RING_RADIUS = 1.045;
const TICK_RING_EXTENT = 1.09;

function globeRadius({ width, height }: { width: number; height: number }): number {
  return Math.min(width, height) * RADIUS_RATIO;
}

/**
 * Which way round the theme is, asked of the palette rather than of next-themes.
 *
 * The dot matrix is dark-on-light in DAYLIGHT OPS and light-on-dark in DARK OPS,
 * and those two are not each other's mirror image: ink on paper carries its own
 * contrast, whereas grey dots on near-black need real help before the sphere
 * reads as an instrument rather than a smudge.
 */
function isDarkField({ palette }: { palette: GlobePalette }): boolean {
  return relativeLuminance({ color: palette.surface }) < relativeLuminance({ color: palette.ink });
}

/* ── Land mask ──────────────────────────────────────────────────────────── */

interface LandMask {
  data: Uint8Array;
  width: number;
  height: number;
}

/**
 * Rasterise the atlas into a land/water bitmap.
 *
 * Countries are filled *and* hairline-stroked: the stroke preserves small
 * islands and narrow peninsulas that would otherwise fall between sample rows.
 */
async function loadLandMask(): Promise<LandMask | null> {
  try {
    const [{ geoEquirectangular, geoPath }, { feature }, atlas] = await Promise.all([
      import('d3-geo'),
      import('topojson-client'),
      import('world-atlas/countries-110m.json'),
    ]);

    const topology = atlas.default;
    const collection = feature(topology, topology.objects.countries as GeometryCollection);

    const canvas = document.createElement('canvas');
    canvas.width = MASK_WIDTH;
    canvas.height = MASK_HEIGHT;
    const context = canvas.getContext('2d', { willReadFrequently: true });
    if (context === null) return null;

    const projection = geoEquirectangular()
      .precision(0.1)
      .scale(MASK_WIDTH / (2 * Math.PI))
      .translate([MASK_WIDTH / 2, MASK_HEIGHT / 2]);

    context.fillStyle = '#ffffff';
    context.strokeStyle = '#ffffff';
    context.lineWidth = 0.8;

    const path = geoPath(projection, context);
    context.beginPath();
    path(collection);
    context.fill();
    context.stroke();

    const { data } = context.getImageData(0, 0, MASK_WIDTH, MASK_HEIGHT);
    const mask = new Uint8Array(MASK_WIDTH * MASK_HEIGHT);
    for (let index = 0; index < mask.length; index += 1) {
      mask[index] = data[index * 4 + 3] > 96 ? 1 : 0;
    }

    return { data: mask, width: MASK_WIDTH, height: MASK_HEIGHT };
  } catch {
    return null;
  }
}

function isLand({ mask, lon, lat }: { mask: LandMask; lon: number; lat: number }): boolean {
  const x = Math.min(mask.width - 1, Math.max(0, Math.floor(((lon + 180) / 360) * mask.width)));
  const y = Math.min(mask.height - 1, Math.max(0, Math.floor(((90 - lat) / 180) * mask.height)));
  return mask.data[y * mask.width + x] === 1;
}

/* ── Dot grid ───────────────────────────────────────────────────────────── */

interface DotGrid {
  stepDegrees: number;
  /** Packed unit vectors, three floats per dot. */
  positions: Float32Array;
  /** 1 where the dot borders water — coastlines are drawn a shade brighter. */
  coastal: Uint8Array;
  count: number;
}

function quantiseStep({ radius, degraded }: { radius: number; degraded: boolean }): number {
  if (degraded) return DEGRADED_STEP_DEGREES;
  const raw = (TARGET_DOT_SPACING / Math.max(1, radius)) * (180 / Math.PI);
  const clamped = Math.min(MAX_STEP_DEGREES, Math.max(MIN_STEP_DEGREES, raw));
  return Math.round(clamped * 20) / 20;
}

function buildDotGrid({
  mask,
  stepDegrees,
}: {
  mask: LandMask | null;
  stepDegrees: number;
}): DotGrid {
  const positions: number[] = [];
  const coastal: number[] = [];
  const ringCount = Math.floor((MAX_SAMPLED_LATITUDE * 2) / stepDegrees);

  for (let ring = 0; ring <= ringCount; ring += 1) {
    const lat = -MAX_SAMPLED_LATITUDE + ring * stepDegrees;
    const latRad = toRadians({ degrees: lat });
    const cosLat = Math.cos(latRad);
    const sinLat = Math.sin(latRad);
    const samples = Math.max(1, Math.round((360 / stepDegrees) * cosLat));
    const lonStep = 360 / samples;
    const lonOffset = ring % 2 === 0 ? 0 : lonStep / 2;

    for (let sample = 0; sample < samples; sample += 1) {
      const lon = -180 + sample * lonStep + lonOffset;
      if (mask !== null && !isLand({ mask, lon, lat })) continue;

      const bordersWater =
        mask !== null &&
        (!isLand({ mask, lon: lon + stepDegrees, lat }) ||
          !isLand({ mask, lon: lon - stepDegrees, lat }) ||
          !isLand({ mask, lon, lat: lat + stepDegrees }) ||
          !isLand({ mask, lon, lat: lat - stepDegrees }));

      const lonRad = toRadians({ degrees: lon });
      positions.push(cosLat * Math.cos(lonRad), cosLat * Math.sin(lonRad), sinLat);
      coastal.push(bordersWater ? 1 : 0);
    }
  }

  return {
    stepDegrees,
    positions: new Float32Array(positions),
    coastal: new Uint8Array(coastal),
    count: coastal.length,
  };
}

/* ── Static scaffolding ─────────────────────────────────────────────────── */

function buildGraticule(): Float32Array[] {
  const lines: Float32Array[] = [];

  for (let lon = -180; lon < 180; lon += GRATICULE_MERIDIAN_STEP) {
    const points: number[] = [];
    for (let lat = -MAX_SAMPLED_LATITUDE; lat <= MAX_SAMPLED_LATITUDE; lat += 2) {
      const vector = toCartesian({ lon, lat });
      points.push(vector.x, vector.y, vector.z);
    }
    lines.push(new Float32Array(points));
  }

  for (const lat of GRATICULE_PARALLELS) {
    const points: number[] = [];
    for (let lon = -180; lon <= 180; lon += 3) {
      const vector = toCartesian({ lon, lat });
      points.push(vector.x, vector.y, vector.z);
    }
    lines.push(new Float32Array(points));
  }

  return lines;
}

interface SceneArc {
  id: string;
  order: number;
  points: Float32Array;
}

interface SceneMarker {
  waypoint: Waypoint;
  position: Vec3;
  current: boolean;
}

/* ── Camera ─────────────────────────────────────────────────────────────── */

interface Camera {
  cosYaw: number;
  sinYaw: number;
  cosTilt: number;
  sinTilt: number;
  radius: number;
  centreX: number;
  centreY: number;
}

interface Projected {
  x: number;
  y: number;
  /** +1 dead centre, 0 at the limb, negative on the far side. */
  depth: number;
  /** Distance from the view axis in sphere radii — used for occlusion. */
  offAxis: number;
}

/**
 * Rotate a unit vector into camera space and flatten it orthographically.
 *
 * Writes into a caller-owned scratch object so the hot loops never allocate.
 */
function project({
  x,
  y,
  z,
  camera,
  into,
}: {
  x: number;
  y: number;
  z: number;
  camera: Camera;
  into: Projected;
}): Projected {
  const spunX = x * camera.cosYaw - y * camera.sinYaw;
  const spunY = x * camera.sinYaw + y * camera.cosYaw;

  const tiltedY = spunY * camera.cosTilt + z * camera.sinTilt;
  const tiltedZ = z * camera.cosTilt - spunY * camera.sinTilt;

  into.x = camera.centreX + spunX * camera.radius;
  into.y = camera.centreY - tiltedZ * camera.radius;
  into.depth = tiltedY;
  into.offAxis = Math.sqrt(spunX * spunX + tiltedZ * tiltedZ);
  return into;
}

/**
 * A point lifted above the surface is hidden when it is behind the view's
 * equatorial plane *and* inside the silhouette — which is exactly what makes an
 * arc dive behind the globe and re-emerge on the other side.
 */
function isOccluded({ depth, offAxis }: Projected): boolean {
  return depth < 0 && offAxis < 1;
}

function smoothstep({
  edge0,
  edge1,
  value,
}: {
  edge0: number;
  edge1: number;
  value: number;
}): number {
  const t = Math.min(1, Math.max(0, (value - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/* ── Public surface ─────────────────────────────────────────────────────── */

export interface GlobeDrawOptions {
  context: CanvasRenderingContext2D;
  /** CSS pixels — the context transform already carries the device ratio. */
  width: number;
  height: number;
  devicePixelRatio: number;
  yawDegrees: number;
  tiltDegrees: number;
  elapsedSeconds: number;
  palette: GlobePalette;
  /** Resolved from the canvas so labels inherit the console mono. */
  fontFamily: string;
  reducedMotion: boolean;
  /** Scales marker and label chrome down on narrow viewports. */
  compact: boolean;
}

export interface GlobeScene {
  /** True when the atlas failed to load and the wireframe fallback is in play. */
  readonly degraded: boolean;
  readonly dotCount: number;
  /** Rebuilds the dot grid when the rendered box warrants a different density. */
  setViewport({ width, height }: { width: number; height: number }): void;
  draw(options: GlobeDrawOptions): void;
}

export interface CreateGlobeSceneOptions {
  waypoints: Waypoint[];
  arcs: WaypointArc[];
  currentWaypointId: string;
  /** Initial canvas box in CSS pixels, used to pick the starting dot density. */
  width: number;
  height: number;
}

export async function createGlobeScene({
  waypoints,
  arcs,
  currentWaypointId,
  width: initialWidth,
  height: initialHeight,
}: CreateGlobeSceneOptions): Promise<GlobeScene> {
  const mask = await loadLandMask();
  const degraded = mask === null;

  const byId = new Map(waypoints.map((waypoint) => [waypoint.id, waypoint]));
  const graticule = buildGraticule();

  const sceneArcs: SceneArc[] = arcs
    .slice()
    .sort((left, right) => left.order - right.order)
    .flatMap((arc) => {
      const from = byId.get(arc.from);
      const to = byId.get(arc.to);
      if (from === undefined || to === undefined) return [];
      return [{ id: arc.id, order: arc.order, points: sampleGreatCircle({ from, to, steps: ARC_SAMPLES }) }];
    });

  const markers: SceneMarker[] = waypoints.map((waypoint) => ({
    waypoint,
    position: toCartesian({ lon: waypoint.lon, lat: waypoint.lat }),
    current: waypoint.id === currentWaypointId,
  }));

  let grid = buildDotGrid({
    mask,
    stepDegrees: quantiseStep({
      radius: globeRadius({ width: initialWidth, height: initialHeight }),
      degraded,
    }),
  });

  /* Reused across frames so a 60 fps loop allocates nothing. */
  let bucketX: Float32Array[] = [];
  let bucketY: Float32Array[] = [];
  let bucketCounts = new Uint32Array(DEPTH_BUCKETS * 2);
  const scratch: Projected = { x: 0, y: 0, depth: 0, offAxis: 0 };
  const scratchB: Projected = { x: 0, y: 0, depth: 0, offAxis: 0 };

  function allocateBuckets() {
    bucketX = Array.from({ length: DEPTH_BUCKETS * 2 }, () => new Float32Array(grid.count));
    bucketY = Array.from({ length: DEPTH_BUCKETS * 2 }, () => new Float32Array(grid.count));
    bucketCounts = new Uint32Array(DEPTH_BUCKETS * 2);
  }

  allocateBuckets();

  function drawBody({
    context,
    camera,
    palette,
  }: {
    context: CanvasRenderingContext2D;
    camera: Camera;
    palette: GlobePalette;
  }) {
    const body = context.createRadialGradient(
      camera.centreX - camera.radius * 0.28,
      camera.centreY - camera.radius * 0.32,
      camera.radius * 0.08,
      camera.centreX,
      camera.centreY,
      camera.radius,
    );
    body.addColorStop(
      0,
      rgba({
        color: mixColors({ from: palette.surfaceSunken, to: palette.surfaceRaised, amount: 0.7 }),
        alpha: 1,
      }),
    );
    body.addColorStop(1, rgba({ color: palette.surfaceSunken, alpha: 1 }));

    context.fillStyle = body;
    context.beginPath();
    context.arc(camera.centreX, camera.centreY, camera.radius, 0, Math.PI * 2);
    context.fill();
  }

  function drawDotMatrix({
    context,
    camera,
    palette,
    devicePixelRatio: ratio,
  }: {
    context: CanvasRenderingContext2D;
    camera: Camera;
    palette: GlobePalette;
    devicePixelRatio: number;
  }) {
    bucketCounts.fill(0);

    const { positions, coastal, count } = grid;
    const snap = (value: number) => Math.round(value * ratio) / ratio;

    for (let index = 0; index < count; index += 1) {
      const base = index * 3;
      project({
        x: positions[base],
        y: positions[base + 1],
        z: positions[base + 2],
        camera,
        into: scratch,
      });

      if (scratch.depth <= 0.015) continue;

      const depthBucket = Math.min(DEPTH_BUCKETS - 1, Math.floor(scratch.depth * DEPTH_BUCKETS));
      const bucket = depthBucket + (coastal[index] === 1 ? DEPTH_BUCKETS : 0);
      const slot = bucketCounts[bucket];
      bucketX[bucket][slot] = snap(scratch.x);
      bucketY[bucket][slot] = snap(scratch.y);
      bucketCounts[bucket] = slot + 1;
    }

    const spacing = (grid.stepDegrees * Math.PI * camera.radius) / 180;
    const baseSize = Math.min(2.8, Math.max(1, spacing * 0.5));

    /* On a dark field the interior is lifted towards `ink` and the depth falloff
       given a higher floor. Against near-black, the same numbers that read as a
       gentle terminator on paper read as half the sphere simply missing. */
    const dark = isDarkField({ palette });
    const interior = dark
      ? mixColors({ from: palette.inkMuted, to: palette.ink, amount: 0.3 })
      : mixColors({ from: palette.inkMuted, to: palette.surface, amount: 0.14 });
    const falloffFloor = dark ? 0.34 : 0.2;

    for (let group = 0; group < 2; group += 1) {
      context.fillStyle = rgba({ color: group === 0 ? interior : palette.ink, alpha: 1 });
      const alphaScale = group === 0 ? (dark ? 0.74 : 0.6) : 0.95;

      for (let depthBucket = 0; depthBucket < DEPTH_BUCKETS; depthBucket += 1) {
        const bucket = depthBucket + group * DEPTH_BUCKETS;
        const total = bucketCounts[bucket];
        if (total === 0) continue;

        const depth = (depthBucket + 0.5) / DEPTH_BUCKETS;
        context.globalAlpha = alphaScale * (falloffFloor + (1 - falloffFloor) * depth ** 0.85);
        const size = snap(baseSize * (0.58 + 0.42 * depth));
        const offset = size / 2;

        const xs = bucketX[bucket];
        const ys = bucketY[bucket];
        for (let index = 0; index < total; index += 1) {
          context.fillRect(xs[index] - offset, ys[index] - offset, size, size);
        }
      }
    }

    context.globalAlpha = 1;
  }

  function drawGraticule({
    context,
    camera,
    palette,
    hairline,
  }: {
    context: CanvasRenderingContext2D;
    camera: Camera;
    palette: GlobePalette;
    hairline: number;
  }) {
    const dark = isDarkField({ palette });
    const stroke = dark ? palette.lineStrong : palette.line;
    const floor = dark ? 0.38 : 0.2;

    context.lineWidth = hairline;
    context.lineCap = 'butt';

    for (const line of graticule) {
      const total = line.length / 3;
      let open = false;
      let depthSum = 0;
      let depthCount = 0;

      const flush = () => {
        if (!open) return;
        const mean = depthCount === 0 ? 0 : depthSum / depthCount;
        // `lineStrong` rather than `line` on a dark field: against the sphere
        // body the plain line token is only ~0.11 lightness away, which reads as
        // nothing. Depth still governs the alpha, so the far side of the
        // graticule stays subordinate to the near side.
        context.strokeStyle = rgba({ color: stroke, alpha: floor + 0.55 * mean });
        context.stroke();
        open = false;
        depthSum = 0;
        depthCount = 0;
      };

      for (let index = 0; index < total; index += 1) {
        const base = index * 3;
        project({ x: line[base], y: line[base + 1], z: line[base + 2], camera, into: scratch });

        if (scratch.depth <= 0.01) {
          flush();
          continue;
        }

        if (open) {
          context.lineTo(scratch.x, scratch.y);
        } else {
          context.beginPath();
          context.moveTo(scratch.x, scratch.y);
          open = true;
        }
        depthSum += scratch.depth;
        depthCount += 1;
      }

      flush();
    }
  }

  function drawInstrumentRing({
    context,
    camera,
    palette,
    hairline,
  }: {
    context: CanvasRenderingContext2D;
    camera: Camera;
    palette: GlobePalette;
    hairline: number;
  }) {
    const { centreX, centreY, radius: r } = camera;
    const dark = isDarkField({ palette });

    /* The limb is the whole reason the disc reads as a sphere and not as a
       scattering of dots. A hairline is enough on paper; on a dark field the
       sphere body and the panel behind it are close enough in value that the
       edge has to be drawn deliberately. */
    context.lineWidth = dark ? Math.max(1, hairline * 1.6) : hairline;
    context.strokeStyle = rgba({ color: palette.lineStrong, alpha: dark ? 0.95 : 0.85 });
    context.beginPath();
    context.arc(centreX, centreY, r, 0, Math.PI * 2);
    context.stroke();

    context.lineWidth = hairline;
    const ringRadius = r * TICK_RING_RADIUS;
    const cardinalLength = r * (TICK_RING_EXTENT - TICK_RING_RADIUS);
    context.strokeStyle = rgba({ color: palette.lineStrong, alpha: 0.7 });
    context.beginPath();
    for (let degrees = 0; degrees < 360; degrees += 5) {
      const cardinal = degrees % 45 === 0;
      const length = cardinal ? cardinalLength : cardinalLength * 0.44;
      const angle = toRadians({ degrees });
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      context.moveTo(centreX + cos * ringRadius, centreY + sin * ringRadius);
      context.lineTo(centreX + cos * (ringRadius + length), centreY + sin * (ringRadius + length));
    }
    context.stroke();
  }

  function strokeArcPath({
    context,
    arc,
    camera,
    upTo,
  }: {
    context: CanvasRenderingContext2D;
    arc: SceneArc;
    camera: Camera;
    upTo: number;
  }) {
    let open = false;

    for (let index = 0; index <= upTo; index += 1) {
      const base = index * 3;
      const point = project({
        x: arc.points[base],
        y: arc.points[base + 1],
        z: arc.points[base + 2],
        camera,
        into: scratch,
      });

      if (isOccluded(point)) {
        if (open) context.stroke();
        open = false;
        continue;
      }

      if (open) {
        context.lineTo(point.x, point.y);
      } else {
        context.beginPath();
        context.moveTo(point.x, point.y);
        open = true;
      }
    }

    if (open) context.stroke();
  }

  function drawArcs({
    context,
    camera,
    palette,
    elapsedSeconds,
    reducedMotion,
  }: {
    context: CanvasRenderingContext2D;
    camera: Camera;
    palette: GlobePalette;
    elapsedSeconds: number;
    reducedMotion: boolean;
  }) {
    const cycle = sceneArcs.length * LEG_SECONDS + HOLD_SECONDS;
    const cycleTime = elapsedSeconds % cycle;
    const fadeOut = reducedMotion
      ? 1
      : 1 - smoothstep({ edge0: cycle - 0.7, edge1: cycle, value: cycleTime });

    context.lineCap = 'round';
    context.lineJoin = 'round';

    for (const arc of sceneArcs) {
      const total = arc.points.length / 3;
      const localTime = (cycleTime - arc.order * LEG_SECONDS) / LEG_SECONDS;
      const traced = reducedMotion ? 1 : Math.min(1, Math.max(0, localTime));

      /* Dim guide path, always present so the route reads before the trace
         reaches it. */
      context.lineWidth = ARC_GUIDE_WIDTH;
      context.strokeStyle = rgba({ color: palette.signalMuted, alpha: 0.55 });
      strokeArcPath({ context, arc, camera, upTo: total - 1 });

      if (traced > 0) {
        const upTo = Math.floor(traced * (total - 1));

        /* Two passes stand in for a glow: a wide, faint stroke under a crisp one.
           `shadowBlur` would look the same and cost an offscreen composite on
           every segment of every arc, every frame. */
        context.lineWidth = ARC_TRACE_WIDTH * 3;
        context.strokeStyle = rgba({ color: palette.signal, alpha: 0.14 * fadeOut });
        strokeArcPath({ context, arc, camera, upTo });

        context.lineWidth = ARC_TRACE_WIDTH;
        context.strokeStyle = rgba({
          color: palette.signal,
          alpha: (reducedMotion ? 0.95 : 0.9) * fadeOut,
        });
        strokeArcPath({ context, arc, camera, upTo });
      }

      if (reducedMotion || localTime <= 0 || localTime >= 1) continue;

      /* Travelling head: a tapered tail plus a bright tip with a soft halo. */
      for (let segment = 0; segment < COMET_SEGMENTS; segment += 1) {
        const tailStart = localTime - COMET_TAIL * ((segment + 1) / COMET_SEGMENTS);
        const tailEnd = localTime - COMET_TAIL * (segment / COMET_SEGMENTS);
        if (tailEnd <= 0) break;

        const fromIndex = Math.max(0, Math.round(tailStart * (total - 1)));
        const toIndex = Math.max(0, Math.round(tailEnd * (total - 1)));
        if (fromIndex === toIndex) continue;

        const fromBase = fromIndex * 3;
        const from = project({
          x: arc.points[fromBase],
          y: arc.points[fromBase + 1],
          z: arc.points[fromBase + 2],
          camera,
          into: scratch,
        });
        if (isOccluded(from)) continue;

        const toBase = toIndex * 3;
        const to = project({
          x: arc.points[toBase],
          y: arc.points[toBase + 1],
          z: arc.points[toBase + 2],
          camera,
          into: scratchB,
        });
        if (isOccluded(to)) continue;

        const taper = 1 - segment / COMET_SEGMENTS;
        context.lineWidth = ARC_TRACE_WIDTH * 0.55 + COMET_MAX_WIDTH * 0.45 * taper;
        context.strokeStyle = rgba({ color: palette.signal, alpha: 0.95 * taper ** 1.4 });
        context.beginPath();
        context.moveTo(from.x, from.y);
        context.lineTo(to.x, to.y);
        context.stroke();
      }

      const headBase = Math.round(localTime * (total - 1)) * 3;
      const tip = project({
        x: arc.points[headBase],
        y: arc.points[headBase + 1],
        z: arc.points[headBase + 2],
        camera,
        into: scratch,
      });
      if (isOccluded(tip)) continue;

      context.fillStyle = rgba({ color: palette.signal, alpha: 0.18 });
      context.beginPath();
      context.arc(tip.x, tip.y, COMET_MAX_WIDTH * 2.6, 0, Math.PI * 2);
      context.fill();
      context.fillStyle = rgba({ color: palette.signal, alpha: 1 });
      context.beginPath();
      context.arc(tip.x, tip.y, COMET_MAX_WIDTH * 0.75, 0, Math.PI * 2);
      context.fill();
    }
  }

  interface LabelPlacement {
    marker: SceneMarker;
    anchorX: number;
    anchorY: number;
    direction: 1 | -1;
    labelY: number;
    alpha: number;
  }

  function drawMarkers({
    context,
    camera,
    palette,
    elapsedSeconds,
    reducedMotion,
    fontFamily,
    compact,
  }: {
    context: CanvasRenderingContext2D;
    camera: Camera;
    palette: GlobePalette;
    elapsedSeconds: number;
    reducedMotion: boolean;
    fontFamily: string;
    compact: boolean;
  }) {
    const placements: LabelPlacement[] = [];
    const markerRadius = compact ? 3.4 : 4.4;
    const leader = compact ? 12 : 18;

    for (const marker of markers) {
      const point = project({
        x: marker.position.x,
        y: marker.position.y,
        z: marker.position.z,
        camera,
        into: scratch,
      });
      if (point.depth <= 0.02) continue;

      const fade = smoothstep({ edge0: 0.02, edge1: 0.3, value: point.depth });
      const colour = marker.current ? palette.signal : palette.ink;

      /* The live station gets an expanding ping; under reduced motion it holds
         at a fixed radius so the marker still reads as the active one. */
      if (marker.current) {
        const ping = reducedMotion ? 0.4 : (elapsedSeconds % 2.4) / 2.4;
        context.strokeStyle = rgba({
          color: palette.signal,
          alpha: (reducedMotion ? 0.45 : 0.6 * (1 - ping)) * fade,
        });
        context.lineWidth = MARKER_STROKE_WIDTH;
        context.beginPath();
        context.arc(point.x, point.y, markerRadius * (1.5 + ping * 3.2), 0, Math.PI * 2);
        context.stroke();
      }

      context.strokeStyle = rgba({ color: colour, alpha: 0.85 * fade });
      context.lineWidth = MARKER_STROKE_WIDTH;
      context.beginPath();
      context.arc(point.x, point.y, markerRadius, 0, Math.PI * 2);
      context.stroke();

      const core = markerRadius * 0.72;
      context.fillStyle = rgba({ color: colour, alpha: fade });
      context.fillRect(point.x - core / 2, point.y - core / 2, core, core);

      if (point.depth > 0.16) {
        placements.push({
          marker,
          anchorX: point.x,
          anchorY: point.y,
          direction: point.x > camera.centreX ? 1 : -1,
          labelY: point.y,
          alpha: fade,
        });
      }
    }

    /* Debrecen and Budapest are 190 km apart — about four pixels at this scale —
       so labels are de-collided vertically within each side and joined back to
       their marker by a leader line rather than allowed to overprint. */
    const lineHeight = compact ? 11 : 13;
    const titleSize = compact ? 9 : 10.5;
    const metaSize = compact ? 8 : 9;

    /* Not overlapping is not the same as reading as two separate labels. The
       block a placement occupies is its title cap-height plus the meta line
       below it; the clear air on top of that is what stops a pair like
       Budapest/Debrecen looking like one four-line caption that wrapped. */
    const clearAir = compact ? 10 : 14;
    const blockHeight = titleSize + lineHeight + clearAir;

    for (const direction of [1, -1] as const) {
      const column = placements
        .filter((placement) => placement.direction === direction)
        .sort((left, right) => left.labelY - right.labelY);

      for (let index = 1; index < column.length; index += 1) {
        const previous = column[index - 1];
        const current = column[index];
        if (current.labelY - previous.labelY < blockHeight) {
          current.labelY = previous.labelY + blockHeight;
        }
      }
    }

    for (const { marker, anchorX, anchorY, direction, labelY, alpha } of placements) {
      const colour = marker.current ? palette.signal : palette.ink;
      const textX = anchorX + direction * (markerRadius + leader);

      context.strokeStyle = rgba({ color: colour, alpha: 0.45 * alpha });
      context.lineWidth = 1;
      context.beginPath();
      context.moveTo(anchorX + direction * (markerRadius + 2), anchorY);
      context.lineTo(anchorX + direction * (markerRadius + leader * 0.55), labelY);
      context.lineTo(textX - direction * 2, labelY);
      context.stroke();

      context.textAlign = direction === 1 ? 'left' : 'right';
      context.textBaseline = 'alphabetic';

      /* Labels sit on top of the dot matrix, so each one is stroked in the body
         colour first — the standard cartographic halo. Without it the text
         competes with the dots underneath and neither wins. */
      const halo = rgba({ color: palette.surfaceSunken, alpha: 0.92 * alpha });
      context.lineWidth = LABEL_HALO_WIDTH;
      context.lineJoin = 'round';
      context.miterLimit = 2;

      const title = marker.waypoint.label;
      const meta = marker.waypoint.years.toUpperCase();
      const titleY = labelY - 1;
      const metaY = labelY + lineHeight - 1;

      context.font = `600 ${titleSize}px ${fontFamily}`;
      context.strokeStyle = halo;
      context.strokeText(title, textX, titleY);
      context.fillStyle = rgba({ color: colour, alpha: 0.95 * alpha });
      context.fillText(title, textX, titleY);

      context.font = `400 ${metaSize}px ${fontFamily}`;
      context.strokeStyle = halo;
      context.strokeText(meta, textX, metaY);
      context.fillStyle = rgba({ color: palette.inkMuted, alpha: 0.95 * alpha });
      context.fillText(meta, textX, metaY);
    }

    context.textAlign = 'start';
  }

  return {
    degraded,

    get dotCount() {
      return grid.count;
    },

    setViewport({ width, height }) {
      const stepDegrees = quantiseStep({ radius: globeRadius({ width, height }), degraded });
      if (stepDegrees === grid.stepDegrees) return;
      grid = buildDotGrid({ mask, stepDegrees });
      allocateBuckets();
    },

    draw({
      context,
      width,
      height,
      devicePixelRatio: ratio,
      yawDegrees,
      tiltDegrees,
      elapsedSeconds,
      palette,
      fontFamily,
      reducedMotion,
      compact,
    }) {
      const camera: Camera = {
        cosYaw: Math.cos(toRadians({ degrees: yawDegrees })),
        sinYaw: Math.sin(toRadians({ degrees: yawDegrees })),
        cosTilt: Math.cos(toRadians({ degrees: tiltDegrees })),
        sinTilt: Math.sin(toRadians({ degrees: tiltDegrees })),
        radius: globeRadius({ width, height }),
        centreX: width / 2,
        centreY: height / 2,
      };
      const hairline = Math.max(0.5, 1 / ratio);

      context.clearRect(0, 0, width, height);
      drawBody({ context, camera, palette });
      drawGraticule({ context, camera, palette, hairline });
      drawDotMatrix({ context, camera, palette, devicePixelRatio: ratio });
      drawInstrumentRing({ context, camera, palette, hairline });
      drawArcs({ context, camera, palette, elapsedSeconds, reducedMotion });
      drawMarkers({
        context,
        camera,
        palette,
        elapsedSeconds,
        reducedMotion,
        fontFamily,
        compact,
      });
    },
  };
}
