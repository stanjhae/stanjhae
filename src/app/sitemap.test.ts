import { describe, expect, it } from 'vitest';

import { modules } from '@/data/modules';
import { CANONICAL_ORIGIN, PRODUCTION_ORIGIN } from '@/lib/site';

import sitemap from './sitemap';

describe('sitemap', () => {
  it('returns one URL per module on the canonical origin', async () => {
    const entries = await sitemap();

    expect(entries).toHaveLength(modules.length);
    expect(entries).toHaveLength(5);
    expect(CANONICAL_ORIGIN).toBe(PRODUCTION_ORIGIN);

    const urls = entries.map((entry) => entry.url);
    expect(urls).toEqual(modules.map((module) => new URL(module.href, PRODUCTION_ORIGIN).toString()));
    expect(entries[0]?.priority).toBe(1);
  });
});
