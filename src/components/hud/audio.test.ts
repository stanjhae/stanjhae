import { describe, expect, it } from 'vitest';

import { canScheduleBlip, resolveAudioPreference } from './audio';

describe('resolveAudioPreference', () => {
  it('is on when the visitor has never chosen', () => {
    expect(resolveAudioPreference({ stored: null })).toBe(true);
  });

  it('stays on when they last left it on', () => {
    expect(resolveAudioPreference({ stored: 'on' })).toBe(true);
  });

  it('stays off only after an explicit mute', () => {
    expect(resolveAudioPreference({ stored: 'off' })).toBe(false);
  });

  it('treats unrecognised values as the first-visit default', () => {
    expect(resolveAudioPreference({ stored: 'yes' })).toBe(true);
    expect(resolveAudioPreference({ stored: '' })).toBe(true);
  });
});

describe('canScheduleBlip', () => {
  it('schedules only while the context is running', () => {
    expect(canScheduleBlip({ state: 'running' })).toBe(true);
    expect(canScheduleBlip({ state: 'suspended' })).toBe(false);
    expect(canScheduleBlip({ state: 'closed' })).toBe(false);
  });
});
