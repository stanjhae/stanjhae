import { describe, expect, it } from 'vitest';

import {
  clearReturnFocus,
  createReturnFocusMemory,
  snapshotReturnFocus,
  takeReturnFocus,
} from './return-focus';

describe('command-bar return focus', () => {
  it('restores the target captured before open, not a later dialog snapshot', () => {
    const memory = createReturnFocusMemory();
    const trigger = { id: 'command-trigger' };
    const dialogInput = { id: 'command-input' };

    snapshotReturnFocus({ memory, target: trigger });
    // Dialog input receives focus after open — we must not snapshot again.
    void dialogInput;
    expect(takeReturnFocus({ memory })).toBe(trigger);
    expect(takeReturnFocus({ memory })).toBeNull();
  });

  it('clears the snapshot so a route-changing command does not restore chrome', () => {
    const memory = createReturnFocusMemory();
    const trigger = { id: 'rail-link' };

    snapshotReturnFocus({ memory, target: trigger });
    clearReturnFocus({ memory });
    expect(takeReturnFocus({ memory })).toBeNull();
  });
});
