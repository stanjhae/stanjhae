'use client';

import { useEffect, useRef, useState } from 'react';

import { Box, Text } from '@/components/primitives';
import { cn } from '@/lib/cn';
import { padNumber } from '@/lib/format';
import { useReducedMotion } from '@/lib/use-reduced-motion';

import { useHud } from './hud-context';

/**
 * THE CURSOR RETICLE.
 *
 * Crosshairs across the full viewport with a live coordinate readout, tracking
 * the pointer.
 *
 * Three constraints shape the implementation:
 *
 * - **Never on touch.** Gated on `(pointer: fine)` *and* on the first event
 *   actually reporting `pointerType === 'mouse'`, because a hybrid laptop
 *   satisfies the media query while the visitor is using the touchscreen.
 * - **Never in the way.** `pointer-events-none` on the whole layer and
 *   `aria-hidden` throughout: it is a decoration over the instrument, and it
 *   must not intercept a click or reach the accessibility tree.
 * - **Never a React render.** Positions are written straight to the DOM inside
 *   a single `requestAnimationFrame`. Re-rendering a component tree on every
 *   `pointermove` is how a cursor effect ends up costing more than the page.
 */
export function Reticle() {
  const reducedMotion = useReducedMotion();
  const { commandOpen, standby, booting } = useHud();
  const [supported, setSupported] = useState(false);

  const rootRef = useRef<HTMLElement>(null);
  const horizontalRef = useRef<HTMLElement>(null);
  const verticalRef = useRef<HTMLElement>(null);
  const cursorRef = useRef<HTMLElement>(null);
  const readoutRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (reducedMotion) return;
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    if (!window.matchMedia('(pointer: fine)').matches) return;

    let frame = 0;
    let x = 0;
    let y = 0;
    let visible = false;

    const paint = () => {
      frame = 0;
      const horizontal = horizontalRef.current;
      const vertical = verticalRef.current;
      const cursor = cursorRef.current;
      const readout = readoutRef.current;
      if (horizontal === null || vertical === null || cursor === null || readout === null) return;

      horizontal.style.transform = `translate3d(0, ${y}px, 0)`;
      vertical.style.transform = `translate3d(${x}px, 0, 0)`;
      cursor.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      readout.textContent = `X ${padNumber({ value: x, length: 4 })}  Y ${padNumber({ value: y, length: 4 })}`;

      // Flip the readout to the other side near the viewport edges so it never
      // runs off screen.
      const nearRight = x > window.innerWidth - 160;
      const nearBottom = y > window.innerHeight - 80;
      readout.dataset.flipX = nearRight ? 'true' : 'false';
      readout.dataset.flipY = nearBottom ? 'true' : 'false';
    };

    const show = () => {
      if (visible) return;
      visible = true;
      setSupported(true);
      if (rootRef.current !== null) rootRef.current.style.opacity = '1';
    };

    const hide = () => {
      visible = false;
      if (rootRef.current !== null) rootRef.current.style.opacity = '0';
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') {
        hide();
        return;
      }
      x = Math.round(event.clientX);
      y = Math.round(event.clientY);
      show();
      if (frame === 0) frame = window.requestAnimationFrame(paint);
    };

    const onPointerDown = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') hide();
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    document.addEventListener('pointerleave', hide);
    window.addEventListener('blur', hide);

    return () => {
      if (frame !== 0) window.cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('pointerleave', hide);
      window.removeEventListener('blur', hide);
    };
  }, [reducedMotion]);

  if (reducedMotion) return null;

  const suppressed = commandOpen || standby || booting;

  return (
    <Box
      aria-hidden
      ref={rootRef}
      className={cn(
        'pointer-events-none fixed inset-0 z-40 opacity-0',
        'motion-safe:transition-opacity motion-safe:duration-200',
        { hidden: suppressed || !supported },
      )}
    >
      <Box
        ref={horizontalRef}
        className="absolute top-0 left-0 h-px w-full bg-signal/20 will-change-transform"
      />
      <Box
        ref={verticalRef}
        className="absolute top-0 left-0 h-full w-px bg-signal/20 will-change-transform"
      />

      <Box ref={cursorRef} className="absolute top-0 left-0 will-change-transform">
        <Box className="absolute size-7 -translate-x-1/2 -translate-y-1/2 border border-signal/55" />
        <Box className="absolute size-1 -translate-x-1/2 -translate-y-1/2 bg-signal" />
        <Text
          variant="label"
          as="span"
          tone="signal"
          numeric
          ref={readoutRef}
          className={cn(
            'absolute translate-x-5 translate-y-3 border border-signal/30 bg-surface/85',
            'px-1.5 py-1 text-[0.5625rem] whitespace-nowrap backdrop-blur-sm',
            'data-[flip-x=true]:-translate-x-[calc(100%+1.25rem)]',
            'data-[flip-y=true]:-translate-y-[calc(100%+0.75rem)]',
          )}
        >
          X 0000  Y 0000
        </Text>
      </Box>
    </Box>
  );
}
