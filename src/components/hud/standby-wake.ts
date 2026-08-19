/**
 * Standby wake contract.
 *
 * The overlay must eat the first pointer itself. If a window-level
 * `pointerdown` / `touchstart` sets idle false, React unmounts the overlay
 * before the following `click` and that click lands on the dock underneath.
 *
 * Window listeners may reset idle on move, key, wheel and focus — those have
 * no trailing click. The overlay owns the pointer gesture: absorb, wake, stay
 * mounted until the click is consumed (or a short timeout if the browser
 * suppresses the compatibility click after `preventDefault`).
 */

export const STANDBY_WINDOW_ACTIVITY_EVENTS = [
  'pointermove',
  'keydown',
  'wheel',
  'focusin',
] as const;

export type StandbyWindowActivityEvent = (typeof STANDBY_WINDOW_ACTIVITY_EVENTS)[number];

export type StandbyGesture = 'idle' | 'absorbing';

/** How long the overlay stays up after pointerup if no `click` arrives. */
export const STANDBY_CLICK_GUARD_MS = 400;

export function isStandbyWindowActivity({ type }: { type: string }): boolean {
  return (STANDBY_WINDOW_ACTIVITY_EVENTS as readonly string[]).includes(type);
}

export function isStandbyOverlayMounted({
  standby,
  gesture,
}: {
  standby: boolean;
  gesture: StandbyGesture;
}): boolean {
  return standby || gesture === 'absorbing';
}

export function nextStandbyGesture({
  phase,
}: {
  phase: 'pointerdown' | 'click' | 'timeout';
}): StandbyGesture {
  return phase === 'pointerdown' ? 'absorbing' : 'idle';
}

export function consumeStandbyEvent({
  event,
}: {
  event: { preventDefault: () => void; stopPropagation: () => void };
}): void {
  event.preventDefault();
  event.stopPropagation();
}
