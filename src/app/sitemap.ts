import type { MetadataRoute } from 'next';
import { catalogue, href } from '@/data/catalogue';
import { pages } from '@/data/navigation';
import { canonicalUrl } from '@/lib/site';
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...pages.map((p) => ({ url: canonicalUrl({ path: p.href }) })),
    ...catalogue.map((e) => ({
      url: canonicalUrl({ path: href(e) }),
      lastModified: e.updated ?? e.published,
    })),
  ];
}
