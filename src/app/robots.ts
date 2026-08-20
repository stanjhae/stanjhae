import type { MetadataRoute } from 'next';

import { CANONICAL_ORIGIN, IS_PREVIEW, SITEMAP_URL } from '@/lib/site';

/**
 * Production is public and indexable. Preview deployments must not compete
 * with www.stanjhae.com, so they tell crawlers to stay out.
 */
export default function robots(): MetadataRoute.Robots {
  if (IS_PREVIEW) {
    return {
      rules: [{ userAgent: '*', disallow: '/' }],
      host: CANONICAL_ORIGIN,
    };
  }

  return {
    rules: [{ userAgent: '*', allow: '/' }],
    sitemap: SITEMAP_URL,
    host: CANONICAL_ORIGIN,
  };
}
