import { describe, expect, it } from 'vitest';

import {
  isCommandBarReady,
  markCommandBarReady,
  resetCommandBarReadyForTests,
} from './command-bar-ready';

describe('command-bar-ready', () => {
  it('starts unreadied and latches once marked', () => {
    resetCommandBarReadyForTests();
    expect(isCommandBarReady()).toBe(false);
    markCommandBarReady();
    expect(isCommandBarReady()).toBe(true);
    markCommandBarReady();
    expect(isCommandBarReady()).toBe(true);
  });
});
