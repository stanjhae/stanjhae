import { ARSENAL_ITEM_COUNT } from './arsenal';
import { DEPLOYMENT_COUNT } from './deployments';
import { MODULE_COUNT } from './modules';
import { SYSTEM_COUNT } from './systems';
import type { BootLine, BootTiming } from './types';
import { WAYPOINT_COUNT } from './waypoints';

/**
 * COLD BOOT — the power-on self test.
 *
 * Structured entries rather than pre-baked strings so the boot agent controls
 * typing, staggering and the status glyph per line. Counts are derived from the
 * data modules, so the sequence can never drift out of sync with what the site
 * actually contains; the remaining values are transcribed CV facts.
 *
 * `weight` is a relative time cost, not a duration — heavier lines are the ones
 * worth lingering on. Run the list through `computeBootTimings` to turn weights
 * into milliseconds against whatever total the animation is budgeted.
 */
export const bootSequence: BootLine[] = [
  { id: 'post', label: 'POST /console', value: 'PASS', status: 'ok', weight: 1 },
  { id: 'operator', label: 'AUTH /operator', value: 'CHIJINDU STANLEY ORJI', status: 'signal', weight: 3 },
  { id: 'experience', label: 'MOUNT /experience', value: '12+ YRS', status: 'ok', weight: 2 },
  {
    id: 'deployments',
    label: 'LOAD /deployments',
    value: `${DEPLOYMENT_COUNT} RELEASES`,
    status: 'ok',
    weight: 2,
  },
  { id: 'systems', label: 'INDEX /systems', value: `${SYSTEM_COUNT} BUILDS`, status: 'ok', weight: 2 },
  { id: 'scale', label: 'CHECK /scale', value: '~400K MAU', status: 'ok', weight: 3 },
  { id: 'devices', label: 'CHECK /devices', value: '500K+ ACTIVE', status: 'ok', weight: 2 },
  { id: 'stability', label: 'VERIFY /stability', value: 'CRASH RATE <2%', status: 'ok', weight: 2 },
  { id: 'web3', label: 'LINK /web3', value: 'SAFE · SOLIDITY · ALGORAND', status: 'ok', weight: 2 },
  { id: 'ai', label: 'LINK /ai', value: 'OPENAI · CURSOR TOP 2%', status: 'ok', weight: 2 },
  {
    id: 'arsenal',
    label: 'LOAD /arsenal',
    value: `${ARSENAL_ITEM_COUNT} CAPABILITIES`,
    status: 'ok',
    weight: 1,
  },
  { id: 'partnerships', label: 'SYNC /partnerships', value: '6 ACTIVE', status: 'ok', weight: 1 },
  {
    id: 'trajectory',
    label: 'CALIBRATE /trajectory',
    value: `${WAYPOINT_COUNT} WAYPOINTS`,
    status: 'ok',
    weight: 2,
  },
  { id: 'modules', label: 'MOUNT /modules', value: `${MODULE_COUNT} CHANNELS`, status: 'ok', weight: 1 },
  { id: 'station', label: 'UPLINK /comms', value: 'DUBAI, UAE · UTC+04:00', status: 'ok', weight: 1 },
  { id: 'ready', label: 'STATUS', value: 'ALL SYSTEMS NOMINAL', status: 'signal', weight: 3 },
];

/** Budget for the whole sequence. Tuned so the boot reads as brisk, not slow. */
export const BOOT_TARGET_DURATION_MS = 3000;

/** localStorage key recording that a visitor has already seen the boot. */
export const BOOT_STORAGE_KEY = 'stanjhae:boot-seen';

export const BOOT_LINE_COUNT = bootSequence.length;

/**
 * Distribute `totalMs` across the lines in proportion to their weights.
 *
 * Returns each line with the offset it should start at and how long it owns the
 * screen for, so the GSAP timeline can be built by mapping over the result.
 */
export function computeBootTimings({
  lines = bootSequence,
  totalMs = BOOT_TARGET_DURATION_MS,
}: {
  lines?: BootLine[];
  totalMs?: number;
} = {}): BootTiming[] {
  const totalWeight = lines.reduce((sum, line) => sum + line.weight, 0);
  if (totalWeight === 0) return [];

  let startMs = 0;
  return lines.map((line) => {
    const durationMs = (line.weight / totalWeight) * totalMs;
    const timing: BootTiming = { line, startMs, durationMs };
    startMs += durationMs;
    return timing;
  });
}
