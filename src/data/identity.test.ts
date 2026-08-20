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
});
