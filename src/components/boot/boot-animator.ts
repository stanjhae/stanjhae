'use client';

import gsap from 'gsap';

import { getAudioEnabled, playBlip } from '@/components/hud/audio';
import type { BootTiming } from '@/data/types';
import { padNumber } from '@/lib/format';

import { markBootComplete } from './boot-handoff';

/**
 * GSAP timeline for a pending cold boot.
 *
 * Loaded only when `data-boot="pending"`. Returning visitors, reduced motion,
 * inbound traffic and lab runs never download this module.
 */
export function playBootSequence({
  timings,
  totalDurationMs,
  storageKey,
  firstPlayCapMs,
  onComplete,
}: {
  timings: BootTiming[];
  totalDurationMs: number;
  storageKey: string;
  /** Remaining first-play budget, measured from overlay paint, not chunk arrival. */
  firstPlayCapMs: number;
  onComplete: () => void;
}): () => void {
  if (document.documentElement.dataset.boot !== 'pending') {
    onComplete();
    return () => {};
  }

  const root = document.querySelector<HTMLElement>('[data-boot-overlay]');
  if (root === null) {
    onComplete();
    return () => {};
  }

  let handedOver = false;

  const handOver = () => {
    if (handedOver) return;
    handedOver = true;
    markBootComplete({ storageKey });
    onComplete();
  };

  const lineElements = gsap.utils.toArray<HTMLElement>('[data-boot-line]', root);
  const log = root.querySelector<HTMLElement>('[data-boot-log]');
  const bar = root.querySelector<HTMLElement>('[data-boot-bar]');
  const percent = root.querySelector<HTMLElement>('[data-boot-percent]');
  const skipButton = root.querySelector<HTMLButtonElement>('[data-boot-skip]');
  const totalSeconds = totalDurationMs / 1000;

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
        onStart: () => playBlip({ kind: 'tick', enabled: getAudioEnabled() }),
      },
      start + duration * 0.78,
    );

    timeline.add(() => {
      if (log !== null) log.scrollTop = log.scrollHeight;
    }, start + duration * 0.8);
  });

  const progress = { value: 0 };
  timeline.to(
    progress,
    {
      value: 1,
      duration: totalSeconds,
      ease: 'none',
      onUpdate: () => {
        if (bar !== null) bar.style.transform = `scaleX(${progress.value})`;
        if (percent !== null) {
          percent.textContent = `${padNumber({
            value: Math.round(progress.value * 100),
            length: 3,
          })}%`;
        }
      },
    },
    0,
  );

  timeline
    .add(() => {
      document.documentElement.dataset.boot = 'complete';
      assembleChrome();
      playBlip({ kind: 'confirm', enabled: getAudioEnabled() });
    }, totalSeconds + 0.12)
    .to(root, { opacity: 0, duration: 0.45, ease: 'power2.inOut' }, totalSeconds + 0.12);

  skipButton?.focus({ preventScroll: true });

  const skip = () => {
    if (handedOver) return;
    document.documentElement.dataset.boot = 'complete';
    root.setAttribute('aria-hidden', 'true');
    root.inert = true;
    assembleChrome();
    timeline.kill();
    gsap.to(root, { opacity: 0, duration: 0.25, ease: 'power2.out', onComplete: handOver });
  };

  const onKeyDown = () => skip();
  const onPointerDown = () => skip();

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('pointerdown', onPointerDown);

  const firstPlayCap = window.setTimeout(skip, firstPlayCapMs);
  const watchdog = window.setTimeout(handOver, totalDurationMs + 2500);

  return () => {
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('pointerdown', onPointerDown);
    window.clearTimeout(firstPlayCap);
    window.clearTimeout(watchdog);
    timeline.kill();
  };
}

/**
 * The handoff. Each piece of chrome arrives from the edge it lives on, which
 * is what makes it read as a console assembling rather than a page fading in.
 *
 * `clearProps` matters more than it looks: a lingering transform on `<main>`
 * would turn it into a containing block for fixed-position descendants and
 * quietly break any page that used one.
 */
function assembleChrome(): void {
  const wide = window.matchMedia('(min-width: 48rem)').matches;

  const piece = (name: string) =>
    document.querySelector<HTMLElement>(`[data-hud-piece="${name}"]`);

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
