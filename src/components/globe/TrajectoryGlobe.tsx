'use client';

import { mdiEarth } from '@mdi/js';
import { useTheme } from 'next-themes';
import { useCallback, useEffect, useRef, useState } from 'react';

import { Box, HStack, Icon, StatusPill, Text, VStack } from '@/components/primitives';
import type { Waypoint, WaypointArc } from '@/data/types';
import { cn } from '@/lib/cn';
import { useReducedMotion } from '@/lib/use-reduced-motion';

import { formatCoordinates } from './geo';
import { readGlobePalette, type GlobePalette } from './palette';
import type { GlobeScene } from './scene';

/** Degrees of longitude the globe travels per second. One turn in ~86 s. */
const ROTATION_DEGREES_PER_SECOND = 4.2;

/** Latitude held at the centre of the disc — enough tilt to show the pole. */
const TILT_DEGREES = 22;

/** Below this canvas width, marker and label chrome step down a size. */
const COMPACT_WIDTH = 460;

/** Backing-store cap. Beyond 2× the extra pixels are not perceptible here. */
const MAX_DEVICE_PIXEL_RATIO = 2;

const READOUT_INTERVAL_MS = 90;

type GlobeStatus = 'acquiring' | 'tracking' | 'degraded';

const STATUS_PILL: Record<GlobeStatus, { label: string; tone: 'neutral' | 'signal' | 'warn' }> = {
  acquiring: { label: 'ACQUIRING', tone: 'neutral' },
  tracking: { label: 'TRACKING', tone: 'signal' },
  degraded: { label: 'VECTOR ONLY', tone: 'warn' },
};

function formatLongitude({ degrees }: { degrees: number }): string {
  const wrapped = ((((degrees + 180) % 360) + 360) % 360) - 180;
  const hemisphere = wrapped >= 0 ? 'E' : 'W';
  return `${Math.abs(wrapped).toFixed(1).padStart(5, '0')}° ${hemisphere}`;
}

export interface TrajectoryGlobeProps {
  waypoints: Waypoint[];
  arcs: WaypointArc[];
  currentWaypointId: string;
  className?: string;
}

/**
 * Rotating orthographic dot-matrix Earth with the career trajectory drawn as
 * animated great-circle arcs.
 *
 * Everything expensive lives in `./scene`, imported at runtime so d3-geo,
 * topojson-client and the Natural Earth atlas stay out of the initial bundle.
 * This component owns only the things that must talk to React and the DOM: the
 * retina-correct backing store, the single animation frame loop, the pause
 * conditions, and re-reading the theme's colour tokens.
 *
 * The canvas element is the one raw DOM node in the module. There is no
 * `Canvas` primitive and `BoxElement` does not include `canvas`, so it cannot be
 * expressed through the primitives layer — noted for consolidation.
 */
export function TrajectoryGlobe({
  waypoints,
  arcs,
  currentWaypointId,
  className,
}: TrajectoryGlobeProps) {
  const { resolvedTheme } = useTheme();
  const reducedMotion = useReducedMotion();

  const [status, setStatus] = useState<GlobeStatus>('acquiring');
  const [dotCount, setDotCount] = useState<number | null>(null);

  const frameRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const readoutRef = useRef<HTMLSpanElement>(null);

  const sceneRef = useRef<GlobeScene | null>(null);
  const paletteRef = useRef<GlobePalette | null>(null);
  const viewportRef = useRef({ width: 0, height: 0, ratio: 1 });
  const fontFamilyRef = useRef('ui-monospace, monospace');

  const centreLonRef = useRef(0);
  const elapsedRef = useRef(0);
  const lastFrameRef = useRef<number | null>(null);
  const lastReadoutRef = useRef(0);
  const animationRef = useRef<number | null>(null);
  const onScreenRef = useRef(true);
  const reducedMotionRef = useRef(reducedMotion);

  /* The trajectory's mean longitude, so the first painted frame already has the
     waypoints on the visible hemisphere rather than the Pacific. */
  const initialCentreLon =
    waypoints.length === 0
      ? 0
      : waypoints.reduce((total, waypoint) => total + waypoint.lon, 0) / waypoints.length;

  const drawFrame = useCallback(() => {
    const scene = sceneRef.current;
    const palette = paletteRef.current;
    const canvas = canvasRef.current;
    const { width, height, ratio } = viewportRef.current;

    if (scene === null || palette === null || canvas === null || width === 0 || height === 0) {
      return;
    }

    const context = canvas.getContext('2d');
    if (context === null) return;

    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    scene.draw({
      context,
      width,
      height,
      devicePixelRatio: ratio,
      yawDegrees: 90 - centreLonRef.current,
      tiltDegrees: TILT_DEGREES,
      elapsedSeconds: elapsedRef.current,
      palette,
      fontFamily: fontFamilyRef.current,
      reducedMotion: reducedMotionRef.current,
      compact: width < COMPACT_WIDTH,
    });
  }, []);

  /* ── Mount: scene, observers, animation loop ──────────────────────────── */
  useEffect(() => {
    const frame = frameRef.current;
    const canvas = canvasRef.current;
    if (frame === null || canvas === null) return;

    let disposed = false;

    centreLonRef.current = initialCentreLon;
    fontFamilyRef.current = getComputedStyle(canvas).fontFamily || fontFamilyRef.current;
    paletteRef.current = readGlobePalette({ element: document.documentElement });

    const measure = () => {
      const rect = frame.getBoundingClientRect();
      const ratio = Math.min(MAX_DEVICE_PIXEL_RATIO, window.devicePixelRatio || 1);
      const width = Math.max(1, Math.round(rect.width));
      const height = Math.max(1, Math.round(rect.height));
      const current = viewportRef.current;

      if (current.width === width && current.height === height && current.ratio === ratio) {
        return false;
      }

      viewportRef.current = { width, height, ratio };
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      sceneRef.current?.setViewport({ width, height });
      return true;
    };

    const shouldAnimate = () =>
      sceneRef.current !== null &&
      onScreenRef.current &&
      !document.hidden &&
      !reducedMotionRef.current;

    const tick = (timestamp: number) => {
      if (disposed) return;

      const previous = lastFrameRef.current;
      lastFrameRef.current = timestamp;
      const delta = previous === null ? 0 : Math.min(0.05, (timestamp - previous) / 1000);

      elapsedRef.current += delta;
      centreLonRef.current += ROTATION_DEGREES_PER_SECOND * delta;

      drawFrame();

      if (timestamp - lastReadoutRef.current > READOUT_INTERVAL_MS) {
        lastReadoutRef.current = timestamp;
        const readout = readoutRef.current;
        if (readout !== null) {
          readout.textContent = formatLongitude({ degrees: centreLonRef.current });
        }
      }

      animationRef.current = requestAnimationFrame(tick);
    };

    const start = () => {
      if (animationRef.current !== null) return;
      lastFrameRef.current = null;
      animationRef.current = requestAnimationFrame(tick);
    };

    const stop = () => {
      if (animationRef.current === null) return;
      cancelAnimationFrame(animationRef.current);
      animationRef.current = null;
    };

    const sync = () => {
      if (shouldAnimate()) {
        start();
        return;
      }
      stop();
      drawFrame();
      const readout = readoutRef.current;
      if (readout !== null) {
        readout.textContent = formatLongitude({ degrees: centreLonRef.current });
      }
    };

    const resizeObserver = new ResizeObserver(() => {
      if (measure() && animationRef.current === null) drawFrame();
    });
    resizeObserver.observe(frame);

    /* Off-screen and background tabs stop the loop outright rather than
       burning frames nobody sees. */
    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        onScreenRef.current = entries.some((entry) => entry.isIntersecting);
        sync();
      },
      { rootMargin: '120px' },
    );
    intersectionObserver.observe(frame);

    document.addEventListener('visibilitychange', sync);
    window.addEventListener('resize', measure);

    measure();

    void (async () => {
      try {
        const { createGlobeScene } = await import('./scene');
        if (disposed) return;

        const { width, height } = viewportRef.current;
        const scene = await createGlobeScene({
          waypoints,
          arcs,
          currentWaypointId,
          width,
          height,
        });
        if (disposed) return;

        sceneRef.current = scene;
        setStatus(scene.degraded ? 'degraded' : 'tracking');
        setDotCount(scene.dotCount);
        sync();
      } catch {
        if (!disposed) setStatus('degraded');
      }
    })();

    return () => {
      disposed = true;
      stop();
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      document.removeEventListener('visibilitychange', sync);
      window.removeEventListener('resize', measure);
      sceneRef.current = null;
    };
  }, [arcs, currentWaypointId, drawFrame, initialCentreLon, waypoints]);

  /* ── Theme: re-read the tokens and repaint ────────────────────────────── */
  useEffect(() => {
    paletteRef.current = readGlobePalette({ element: document.documentElement });
    if (animationRef.current === null) drawFrame();
  }, [drawFrame, resolvedTheme]);

  /* ── Reduced motion: freeze on a single fully-traced frame ────────────── */
  useEffect(() => {
    reducedMotionRef.current = reducedMotion;
    if (!reducedMotion) return;
    if (animationRef.current !== null) {
      cancelAnimationFrame(animationRef.current);
      animationRef.current = null;
    }
    drawFrame();
  }, [drawFrame, reducedMotion]);

  const pill = STATUS_PILL[status];
  const station = waypoints.find((waypoint) => waypoint.id === currentWaypointId);

  return (
    <Box className={cn('relative w-full overflow-hidden', className)} ref={frameRef}>
      {/* No `Canvas` primitive exists and `BoxElement` has no `canvas` member,
          so this is the one raw element in the module. */}
      <canvas aria-hidden className="absolute inset-0 block h-full w-full" ref={canvasRef} />

      <HStack
        aria-hidden
        gap="sm"
        justify="between"
        align="start"
        className="pointer-events-none absolute inset-x-0 top-0 p-3"
      >
        <VStack gap="xs" align="start">
          <HStack gap="xs">
            <Icon path={mdiEarth} className="text-signal text-xs" />
            <Text variant="label" tone="muted" as="span">
              Orthographic
            </Text>
          </HStack>
          <Text variant="caption" tone="faint" as="span">
            {dotCount === null ? 'DOT MATRIX' : `DOT MATRIX · ${dotCount} RETURNS`}
          </Text>
        </VStack>

        <VStack gap="xs" align="end">
          <StatusPill label={pill.label} tone={pill.tone} pulse={status === 'tracking'} />
          <Text variant="caption" tone="faint" as="span" numeric>
            LON <Text as="span" variant="caption" tone="muted" numeric ref={readoutRef} />
          </Text>
        </VStack>
      </HStack>

      <HStack
        aria-hidden
        gap="sm"
        justify="between"
        align="end"
        className="pointer-events-none absolute inset-x-0 bottom-0 p-3"
      >
        <VStack gap="xs" align="start">
          <Text variant="label" tone="signal" as="span">
            Station
          </Text>
          <Text variant="caption" tone="muted" as="span" numeric>
            {station === undefined
              ? '—'
              : `${station.label} · ${formatCoordinates({ lat: station.lat, lon: station.lon })}`}
          </Text>
        </VStack>
      </HStack>
    </Box>
  );
}
