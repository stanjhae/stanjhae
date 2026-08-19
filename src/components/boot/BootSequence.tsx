'use client';

import { useGSAP } from '@gsap/react';
import { mdiChevronDoubleRight } from '@mdi/js';
import gsap from 'gsap';
import { useCallback, useRef, useState } from 'react';

import { HudButton } from '@/components/hud/controls/HudButton';
import { useHud } from '@/components/hud/hud-context';
import { Box, Divider, HStack, Scanline, Text, VStack } from '@/components/primitives';
import type { BootStatus, BootTiming } from '@/data/types';
import { padNumber } from '@/lib/format';

gsap.registerPlugin(useGSAP);

/** Glyph and tone per check result. Fixed width so the right column stays a column. */
const STATUS_GLYPH: Record<BootStatus, string> = {
  ok: '[ OK ]',
  signal: '[ ** ]',
  warn: '[ !! ]',
  info: '[ -- ]',
};

const STATUS_TONE: Record<BootStatus, 'ok' | 'signal' | 'warn' | 'muted'> = {
  ok: 'ok',
  signal: 'signal',
  warn: 'warn',
  info: 'muted',
};

export interface BootSequenceProps {
  /** Pre-computed on the server, so the whole CV never reaches the client bundle. */
  timings: BootTiming[];
  totalDurationMs: number;
  storageKey: string;
}

/**
 * THE COLD BOOT.
 *
 * A power-on self test that types out real checks against real data — the
 * counts come from `src/data`, so the sequence cannot claim something the site
 * does not contain.
 *
 * Three things this had to get right:
 *
 * 1. **No flash, no mismatch.** The overlay is in the server HTML and rendered
 *    on the first client pass identically; whether it is *visible* is decided
 *    before paint by the head script in `boot-init-script`. React never has to
 *    guess, so there is nothing for hydration to disagree about.
 * 2. **It must not bury the page.** Content sits in the DOM the whole time,
 *    merely covered. Nothing is `display: none`, nothing is removed, and the
 *    overlay is gone without scripting.
 * 3. **Always escapable.** Any key, any click, or the visible skip control
 *    ends it, and a watchdog ends it anyway if the timeline never fires.
 *
 * Under `prefers-reduced-motion` this never runs: the head script resolves to
 * `seen` and the console is simply already assembled.
 */
/** First-play cap. A recruiter from LinkedIn should not sit through the POST. */
const FIRST_PLAY_CAP_MS = 1000;

export function BootSequence({ timings, totalDurationMs, storageKey }: BootSequenceProps) {
  const { setBooting, blip } = useHud();
  const [visible, setVisible] = useState(true);
  const [inert, setInert] = useState(false);

  const rootRef = useRef<HTMLElement>(null);
  const logRef = useRef<HTMLElement>(null);
  const barRef = useRef<HTMLElement>(null);
  const percentRef = useRef<HTMLElement>(null);
  const skipRef = useRef<HTMLButtonElement>(null);
  const handedOverRef = useRef(false);
  /** Set once the timeline exists, so the visible control and the global
   *  listeners run exactly the same skip path. */
  const skipRef2 = useRef<(() => void) | null>(null);

  /** Tear down the overlay and let the chrome take the screen. Idempotent. */
  const handOver = useCallback(() => {
    if (handedOverRef.current) return;
    handedOverRef.current = true;

    try {
      window.localStorage.setItem(storageKey, '1');
    } catch {
      /* Private mode — the boot simply plays again next visit. */
    }

    document.documentElement.dataset.boot = 'complete';
    focusMissionMain();
    setVisible(false);
    setBooting({ booting: false });
  }, [setBooting, storageKey]);

  useGSAP(
    () => {
      const root = rootRef.current;
      if (root === null) return;

      // Returning visitor or reduced motion: the head script already decided,
      // and this runs before paint, so nothing of the overlay is ever seen.
      if (document.documentElement.dataset.boot !== 'pending') {
        handedOverRef.current = true;
        focusMissionMain();
        setVisible(false);
        setBooting({ booting: false });
        return;
      }

      const lineElements = gsap.utils.toArray<HTMLElement>('[data-boot-line]', root);
      const totalSeconds = totalDurationMs / 1000;

      // Clear the server-rendered labels before the browser paints, so the log
      // starts empty and types itself in rather than appearing pre-filled.
      for (const element of lineElements) {
        const label = element.querySelector<HTMLElement>('[data-boot-label]');
        if (label !== null) label.textContent = '';
      }

      const timeline = gsap.timeline({ onComplete: handOver });

      timings.forEach((timing, index) => {
        const element = lineElements[index];
        if (element === undefined) return;

        const label = element.querySelector<HTMLElement>('[data-boot-label]');
        const value = element.querySelector<HTMLElement>('[data-boot-value]');
        const status = element.querySelector<HTMLElement>('[data-boot-status]');
        const start = timing.startMs / 1000;
        const duration = timing.durationMs / 1000;
        const text = timing.line.label;

        timeline.to(element, { opacity: 1, duration: 0.08, ease: 'none' }, start);

        // Typed a character at a time. Tweening a counter and slicing beats
        // per-character elements: one tween, one text write per frame.
        const typed = { characters: 0 };
        timeline.to(
          typed,
          {
            characters: text.length,
            duration: Math.max(0.08, duration * 0.55),
            ease: 'none',
            onUpdate: () => {
              if (label !== null) label.textContent = text.slice(0, Math.round(typed.characters));
            },
          },
          start,
        );

        timeline.to(value, { opacity: 1, duration: 0.1, ease: 'none' }, start + duration * 0.62);
        timeline.to(
          status,
          {
            opacity: 1,
            duration: 0.1,
            ease: 'none',
            onStart: () => blip({ kind: 'tick' }),
          },
          start + duration * 0.78,
        );

        // Keep the newest line in view without the log visibly jumping.
        timeline.add(() => {
          const log = logRef.current;
          if (log !== null) log.scrollTop = log.scrollHeight;
        }, start + duration * 0.8);
      });

      // Progress readout, driven from the same clock as the log.
      const progress = { value: 0 };
      timeline.to(
        progress,
        {
          value: 1,
          duration: totalSeconds,
          ease: 'none',
          onUpdate: () => {
            if (barRef.current !== null) barRef.current.style.transform = `scaleX(${progress.value})`;
            if (percentRef.current !== null) {
              percentRef.current.textContent = `${padNumber({
                value: Math.round(progress.value * 100),
                length: 3,
              })}%`;
            }
          },
        },
        0,
      );

      // Handoff: the chrome assembles *while* the overlay clears, so the two
      // read as one movement rather than a cut.
      timeline
        .add(() => {
          document.documentElement.dataset.boot = 'complete';
          assembleChrome();
          blip({ kind: 'confirm' });
        }, totalSeconds + 0.12)
        .to(root, { opacity: 0, duration: 0.45, ease: 'power2.inOut' }, totalSeconds + 0.12);

      skipRef.current?.focus({ preventScroll: true });

      const skip = () => {
        if (handedOverRef.current) return;
        document.documentElement.dataset.boot = 'complete';
        root.setAttribute('aria-hidden', 'true');
        root.inert = true;
        setInert(true);
        assembleChrome();
        timeline.kill();
        gsap.to(root, { opacity: 0, duration: 0.25, ease: 'power2.out', onComplete: handOver });
      };

      skipRef2.current = skip;

      const onKeyDown = () => skip();
      const onPointerDown = () => skip();

      window.addEventListener('keydown', onKeyDown);
      window.addEventListener('pointerdown', onPointerDown);

      const firstPlayCap = window.setTimeout(skip, FIRST_PLAY_CAP_MS);

      // Watchdog. If the timeline is ever prevented from completing, the
      // console must not stay behind a black rectangle.
      const watchdog = window.setTimeout(handOver, totalDurationMs + 2500);

      return () => {
        window.removeEventListener('keydown', onKeyDown);
        window.removeEventListener('pointerdown', onPointerDown);
        window.clearTimeout(firstPlayCap);
        window.clearTimeout(watchdog);
      };
    },
    { scope: rootRef, dependencies: [] },
  );

  if (!visible) return null;

  return (
    <Box
      as="section"
      ref={rootRef}
      data-boot-overlay
      aria-label="Console cold boot"
      aria-hidden={inert ? true : undefined}
      inert={inert ? true : undefined}
      className="fixed inset-0 z-[80] overflow-hidden bg-surface"
    >
      <Box aria-hidden className="console-grid absolute inset-0 opacity-30" />
      <Scanline variant="both" intensity="subtle" />

      <VStack
        justify="center"
        gap="xl"
        className="relative mx-auto h-full max-w-3xl px-5 py-8 sm:px-8"
      >
        <VStack gap="sm">
          <HStack justify="between" gap="sm">
            <HStack gap="sm">
              <Box
                aria-hidden
                className="h-2.5 w-2.5 rotate-45 bg-signal motion-safe:animate-pulse"
              />
              <Text variant="label" as="p" tone="signal">
                MISSION CONTROL
              </Text>
            </HStack>
            <Text variant="label" as="span" tone="faint">
              POWER-ON SELF TEST
            </Text>
          </HStack>
          <Divider tone="strong" />
        </VStack>

        <Box
          as="ul"
          ref={logRef}
          className="h-[min(56vh,27rem)] overflow-hidden"
        >
          {timings.map((timing, index) => (
            <HStack
              key={timing.line.id}
              as="li"
              data-boot-line
              gap="sm"
              className="py-[0.1875rem] opacity-0"
            >
              <Text
                variant="caption"
                as="span"
                tone="faint"
                numeric
                className="hidden shrink-0 sm:inline"
              >
                {padNumber({ value: index + 1, length: 2 })}
              </Text>

              <Text
                variant="caption"
                as="span"
                tone="muted"
                data-boot-label
                className="shrink-0 whitespace-nowrap"
              >
                {timing.line.label}
              </Text>

              <Box aria-hidden className="h-px min-w-4 flex-1 border-b border-dashed border-line" />

              <Text
                variant="caption"
                as="span"
                tone="ink"
                data-boot-value
                truncate
                className="min-w-0 opacity-0"
              >
                {timing.line.value}
              </Text>

              <Text
                variant="caption"
                as="span"
                tone={STATUS_TONE[timing.line.status]}
                data-boot-status
                numeric
                className="shrink-0 opacity-0"
              >
                {STATUS_GLYPH[timing.line.status]}
              </Text>
            </HStack>
          ))}
        </Box>

        <VStack gap="sm">
          <HStack justify="between" gap="sm">
            <Text variant="label" as="span" tone="faint">
              SELF TEST
            </Text>
            <Text variant="label" as="span" tone="signal" numeric ref={percentRef}>
              000%
            </Text>
          </HStack>

          <Box className="h-1 w-full overflow-hidden bg-surface-sunken">
            <Box ref={barRef} className="h-full w-full origin-left scale-x-0 bg-signal" />
          </Box>

          <HStack justify="between" gap="sm">
            <Text variant="caption" as="p" tone="faint" className="tracking-label uppercase">
              Press any key to skip
              <Box as="span" aria-hidden className="ml-1 inline-block hud-caret">
                _
              </Box>
            </Text>

            <HudButton
              label="SKIP BOOT"
              ref={skipRef}
              variant="outline"
              tone="signal"
              iconPath={mdiChevronDoubleRight}
              className="shrink-0"
              onClick={() => skipRef2.current?.()}
            />
          </HStack>
        </VStack>
      </VStack>
    </Box>
  );
}

/**
 * The handoff. Each piece of chrome arrives from the edge it lives on, which
 * is what makes it read as a console assembling rather than a page fading in.
 *
 * `clearProps` matters more than it looks: a lingering transform on `<main>`
 * would turn it into a containing block for fixed-position descendants and
 * quietly break any page that used one.
 */
function focusMissionMain(): void {
  const main = document.getElementById('mission-main');
  if (main instanceof HTMLElement) {
    main.focus({ preventScroll: true });
  }
}

function assembleChrome(): void {
  const wide = window.matchMedia('(min-width: 48rem)').matches;

  const piece = (name: string) => document.querySelector<HTMLElement>(`[data-hud-piece="${name}"]`);

  const backdrop = piece('backdrop');
  const status = piece('status');
  const rail = piece('rail');
  const ticker = piece('ticker');
  const main = piece('main');

  const timeline = gsap.timeline({
    defaults: { duration: 0.45, ease: 'power3.out', clearProps: 'all' },
  });

  if (backdrop !== null) {
    timeline.fromTo(backdrop, { opacity: 0 }, { opacity: 1, duration: 0.9 }, 0);
  }
  if (status !== null) {
    timeline.fromTo(status, { opacity: 0, yPercent: -100 }, { opacity: 1, yPercent: 0 }, 0.06);
  }
  if (rail !== null) {
    timeline.fromTo(
      rail,
      wide ? { opacity: 0, xPercent: -100 } : { opacity: 0, yPercent: 100 },
      wide ? { opacity: 1, xPercent: 0 } : { opacity: 1, yPercent: 0 },
      0.18,
    );
  }
  if (ticker !== null) {
    timeline.fromTo(ticker, { opacity: 0, yPercent: 100 }, { opacity: 1, yPercent: 0 }, 0.3);
  }
  if (main !== null) {
    timeline.fromTo(main, { opacity: 0, y: 14 }, { opacity: 1, y: 0 }, 0.38);
  }
}
