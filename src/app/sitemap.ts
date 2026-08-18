import type { MetadataRoute } from 'next';

import { modules } from '@/data';
import { SITE_ORIGIN } from '@/lib/site';

/**
 * One entry per module, generated from the navigation manifest, so adding a
 * route to `src/data/modules.ts` adds it here as well.
 *
 * `lastModified` is deliberately omitted: there is no build-independent notion
 * of when a module last changed, and stamping every URL with the build time
 * tells a crawler that all five changed at once every time the site is
 * redeployed, which is worse than saying nothing.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  return modules.map((module) => ({
    url: new URL(module.href, SITE_ORIGIN).toString(),
    changeFrequency: 'monthly',
    priority: module.href === '/' ? 1 : 0.8,
  }));
}
