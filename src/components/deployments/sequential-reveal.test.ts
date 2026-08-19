import { describe, expect, it } from 'vitest';

import { isSequentialItemVisible, shouldArmSequentialReveal } from './sequential-reveal';

describe('useSequentialReveal contract', () => {
  it('keeps every line visible on the first render while unarmed', () => {
    expect(isSequentialItemVisible({ armed: false, index: 0, revealed: 0 })).toBe(true);
    expect(isSequentialItemVisible({ armed: false, index: 4, revealed: 0 })).toBe(true);
  });

  it('never arms under reduced motion', () => {
    expect(shouldArmSequentialReveal({ reducedMotion: true })).toBe(false);
    expect(shouldArmSequentialReveal({ reducedMotion: false })).toBe(true);
  });

  it('hides later lines only after arming', () => {
    expect(isSequentialItemVisible({ armed: true, index: 0, revealed: 1 })).toBe(true);
    expect(isSequentialItemVisible({ armed: true, index: 1, revealed: 1 })).toBe(false);
  });
});
