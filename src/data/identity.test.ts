import { describe, expect, it } from 'vitest';

import { identity } from './identity';

describe('identity', () => {
  it('leads with the four CV headline figures', () => {
    expect(identity.headlineStats.map((stat) => stat.id)).toEqual([
      'mau',
      'devices',
      'tickets',
      'years',
    ]);
  });

  it('keeps positioning short enough for the social card', () => {
    expect(identity.positioning.length).toBeLessThanOrEqual(160);
  });

  it('splits the About copy into paragraphs a stranger can scan', () => {
    expect(identity.profile).toHaveLength(3);
    identity.profile.forEach((paragraph) => {
      expect(paragraph.length).toBeGreaterThan(0);
      expect(paragraph.includes('\n')).toBe(false);
    });
  });
});
