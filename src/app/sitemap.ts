import type { MetadataRoute } from 'next';

import { modules } from '@/data/modules';
import { CANONICAL_ORIGIN } from '@/lib/site';

/**
 * One entry per module, generated from the navigation manifest, so adding a
 * route to `src/data/modules.ts` adds it here as well.
 *
 * `lastModified` is deliberately omitted: there is no build-independent notion
 * of when a module last changed, and stamping every URL with the build time
 * tells a crawler that all five changed at once every time the site is
 * redeployed, which is worse than saying nothing.
 *
 * Async to match Next 16's metadata-route contract (the runtime may pass
 * `{ id: Promise<string> }` even for a single file). URLs always use the
 * canonical production origin, never a preview host.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  return modules.map((module) => ({
    url: new URL(module.href, CANONICAL_ORIGIN).toString(),
    changeFrequency: 'monthly',
    priority: module.href === '/' ? 1 : 0.8,
  }));
}
