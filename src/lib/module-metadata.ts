import type { Metadata } from 'next';

import { getModule, identity } from '@/data';
import type { ModuleId } from '@/data/types';
import { canonicalUrl } from '@/lib/site';

/**
 * Per-route metadata, derived from the navigation manifest.
 *
 * Next applies the root `title.template` to the document title but not to the
 * Open Graph title, and it does not infer a canonical URL per route. Both have
 * to be stated, so they are stated once here — a route file declares which
 * module it is and gets a consistent card in return.
 *
 * Overview uses an absolute title. The live root document was shipping
 * `<title>OVERVIEW</title>` — the template did not apply on `/`, and a tab
 * that says OVERVIEW is how a recruiter closes the tab.
 */
export function moduleMetadata({ id }: { id: ModuleId }): Metadata {
  const route = getModule({ id });
  const isOverview = id === 'overview';
  const socialTitle = isOverview
    ? `${identity.name} — ${identity.title}`
    : `${route.plainLabel} — ${identity.name}`;

  return {
    title: isOverview ? { absolute: socialTitle } : route.plainLabel,
    description: route.description,
    alternates: { canonical: canonicalUrl({ path: route.href }) },
    openGraph: {
      title: socialTitle,
      description: route.description,
      url: canonicalUrl({ path: route.href }),
      images: [
        {
          url: '/opengraph-image',
          width: 1200,
          height: 630,
          alt: socialTitle,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: socialTitle,
      description: route.description,
      images: ['/opengraph-image'],
    },
  };
}
