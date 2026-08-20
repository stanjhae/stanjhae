'use client';

import { useTheme } from 'next-themes';
import { useEffect, useRef, useState } from 'react';

import { Box, Scanline } from '@/components/primitives';
import { cn } from '@/lib/cn';
import { useReducedMotion } from '@/lib/use-reduced-motion';

import { HudCanvas } from './controls/HudCanvas';
import type { BackdropRenderer } from './backdrop-gl';

/** Frames per second the field is allowed. It drifts; it does not need 60. */
const TARGET_FPS = 30;
const FRAME_BUDGET_MS = 1000 / TARGET_FPS;

/**
 * DAYLIGHT OPS needs a lighter hand — dark ink on paper reads far louder. The
 * two are not a fixed ratio: the shader was pulled back for both themes, and
 * light needs a little of that back or the field disappears into the paper.
 */
const GAIN_BY_THEME: Record<string, number> = { dark: 1, light: 0.62 };

/**
 * THE INSTRUMENT FIELD.
 *
 * Five layers, cheapest first:
 *
 *   1. the WebGL contour field (this is the only one that costs anything)
 *   2. `console-grid`, drifting one cell per cycle
 *   3. `console-bloom`, a signal-tinted horizon glow
 *   4. `console-vignette`, pulling the edges back down into the surface
 *   5. `console-scanlines` + `console-grain`, the CRT treatment
 *
 * Layers 2–5 are the CSS textures that already exist in `globals.css`, reused
 * rather than reimplemented in GLSL — which also means they *are* the
 * fallback. Drop the canvas for reduced motion or a missing WebGL context and
 * what remains is a complete, static, theme-aware backdrop.
 *
 * The canvas pauses entirely when the tab is hidden and caps itself at 30fps
 * when it is not.
 */
export function Backdrop() {
  const reducedMotion = useReducedMotion();
  const { resolvedTheme } = useTheme();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rendererRef = useRef<BackdropRenderer | null>(null);
  const [fieldActive, setFieldActive] = useState(false);

  useEffect(() => {
    if (reducedMotion) return;

    const canvas = canvasRef.current;
    if (canvas === null) return;

    let cancelled = false;
    let teardown: (() => void) | null = null;

    const mountField = () => {
      void import(/* webpackPrefetch: false */ './backdrop-gl').then(({ createBackdropRenderer }) => {
        if (cancelled) return;
        const target = canvasRef.current;
        if (target === null) return;

        const renderer = createBackdropRenderer({ canvas: target });
        if (renderer === null) return;

        rendererRef.current = renderer;
        renderer.refreshPalette({ gain: GAIN_BY_THEME[resolvedTheme ?? 'dark'] ?? 1 });
        setFieldActive(true);

        let frame = 0;
        let lastPaint = 0;

        const loop = (timeMs: number) => {
          frame = window.requestAnimationFrame(loop);
          if (timeMs - lastPaint < FRAME_BUDGET_MS) return;
          lastPaint = timeMs;
          renderer.render({ timeMs });
        };

        const start = () => {
          if (frame === 0) frame = window.requestAnimationFrame(loop);
        };

        const stop = () => {
          if (frame !== 0) {
            window.cancelAnimationFrame(frame);
            frame = 0;
          }
        };

        const onVisibility = () => {
          if (document.hidden) stop();
          else start();
        };

        const onResize = () => renderer.resize();

        const onContextLost = (event: Event) => {
          event.preventDefault();
          stop();
          setFieldActive(false);
        };

        window.addEventListener('resize', onResize, { passive: true });
        document.addEventListener('visibilitychange', onVisibility);
        target.addEventListener('webglcontextlost', onContextLost);
        start();

        teardown = () => {
          stop();
          window.removeEventListener('resize', onResize);
          document.removeEventListener('visibilitychange', onVisibility);
          target.removeEventListener('webglcontextlost', onContextLost);
          renderer.dispose();
          rendererRef.current = null;
          setFieldActive(false);
        };

        if (cancelled) {
          teardown();
          teardown = null;
        }
      });
    };

    // Shader compile is the expensive part. Wait for a quiet frame so first
    // paint and the boot overlay are not competing with GL setup.
    const canIdle = typeof window.requestIdleCallback === 'function';
    const idleHandle = canIdle
      ? window.requestIdleCallback(mountField, { timeout: 1200 })
      : window.setTimeout(mountField, 200);

    return () => {
      cancelled = true;
      if (canIdle) window.cancelIdleCallback(idleHandle);
      else window.clearTimeout(idleHandle);
      teardown?.();
    };
    // `resolvedTheme` is read once for the initial gain; subsequent changes go
    // through the palette effect below rather than rebuilding the GL context.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reducedMotion]);

  useEffect(() => {
    rendererRef.current?.refreshPalette({ gain: GAIN_BY_THEME[resolvedTheme ?? 'dark'] ?? 1 });
  }, [resolvedTheme]);

  return (
    <Box
      aria-hidden
      data-hud-piece="backdrop"
      className="pointer-events-none fixed inset-0 overflow-hidden"
    >
      {reducedMotion ? null : (
        <HudCanvas
          ref={canvasRef}
          className={cn('absolute inset-0 h-full w-full opacity-0', {
            'opacity-75 light:opacity-60': fieldActive,
          })}
        />
      )}

      {/* Static stand-in for the field. Always painted, so it is simply what
          remains when the canvas is absent — and what fills the frames before
          the canvas uploads its first one. */}
      <Box className="console-field absolute inset-0" />

      <Box className="console-grid absolute -inset-8 opacity-40 motion-safe:hud-grid-drift" />
      <Box className="console-bloom absolute inset-0" />
      <Box className="console-vignette absolute inset-0" />
      <Scanline variant="scanlines" intensity="subtle" />
      <Box aria-hidden className="console-grain absolute inset-0 opacity-[0.07]" />
    </Box>
  );
}
