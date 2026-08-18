import type { MetadataRoute } from 'next';

import { SITE_ORIGIN } from '@/lib/site';

/**
 * Everything is public and indexable — it is a portfolio.
 *
 * `/actions/` is not a crawlable route, but the server action endpoint shares
 * the origin and there is nothing for a crawler to gain by probing it.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: '*', allow: '/' }],
    sitemap: new URL('/sitemap.xml', SITE_ORIGIN).toString(),
    host: SITE_ORIGIN,
  };
}
