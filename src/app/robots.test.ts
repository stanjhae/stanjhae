import { describe, expect, it } from 'vitest';

import { CANONICAL_ORIGIN, PRODUCTION_ORIGIN, SITEMAP_URL } from '@/lib/site';

import robots from './robots';

describe('robots', () => {
  it('points Google Search Console at the production sitemap', () => {
    const document = robots();

    expect(CANONICAL_ORIGIN).toBe(PRODUCTION_ORIGIN);
    expect(document.sitemap).toBe(SITEMAP_URL);
    expect(document.host).toBe(PRODUCTION_ORIGIN);
    expect(document.rules).toEqual([{ userAgent: '*', allow: '/' }]);
  });
});
