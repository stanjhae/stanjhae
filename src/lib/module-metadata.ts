import type { Metadata } from 'next';

import { getModule, identity } from '@/data';
import type { ModuleId } from '@/data/types';

/**
 * Per-route metadata, derived from the navigation manifest.
 *
 * Next applies the root `title.template` to the document title but not to the
 * Open Graph title, and it does not infer a canonical URL per route. Both have
 * to be stated, so they are stated once here — a route file declares which
 * module it is and gets a consistent card in return.
 */
export function moduleMetadata({ id }: { id: ModuleId }): Metadata {
  const route = getModule({ id });
  const socialTitle = `${route.label} — ${identity.name}`;

  return {
    title: route.label,
    description: route.description,
    alternates: { canonical: route.href },
    openGraph: {
      title: socialTitle,
      description: route.description,
      url: route.href,
    },
    twitter: {
      title: socialTitle,
      description: route.description,
    },
  };
}
