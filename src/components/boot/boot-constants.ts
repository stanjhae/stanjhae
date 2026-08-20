/** First-play cap. A recruiter from LinkedIn should not sit through the POST. */
export const FIRST_PLAY_CAP_MS = 1000;

/**
 * Time left on the first-play cap, measured from the overlay's first paint
 * rather than from when the animator chunk arrives.
 */
export function remainingFirstPlayCap({
  startedAtMs,
  nowMs,
  capMs = FIRST_PLAY_CAP_MS,
}: {
  startedAtMs: number;
  nowMs: number;
  capMs?: number;
}): number {
  return Math.max(0, capMs - (nowMs - startedAtMs));
}
