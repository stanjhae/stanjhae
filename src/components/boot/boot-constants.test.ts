import { describe, expect, it } from 'vitest';

import { FIRST_PLAY_CAP_MS, remainingFirstPlayCap } from './boot-constants';

describe('remainingFirstPlayCap', () => {
  it('is the full cap at the starting instant', () => {
    expect(
      remainingFirstPlayCap({ startedAtMs: 10_000, nowMs: 10_000 }),
    ).toBe(FIRST_PLAY_CAP_MS);
  });

  it('shrinks by elapsed time so a late animator does not reset the cap', () => {
    expect(
      remainingFirstPlayCap({ startedAtMs: 10_000, nowMs: 10_400 }),
    ).toBe(600);
  });

  it('does not go negative after the cap has elapsed', () => {
    expect(
      remainingFirstPlayCap({ startedAtMs: 10_000, nowMs: 12_000 }),
    ).toBe(0);
  });
});
