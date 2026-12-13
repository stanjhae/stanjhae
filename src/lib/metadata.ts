import type { Metadata } from 'next';
import { canonicalUrl, IS_PREVIEW, SITE_NAME } from './site';
export function meta({
  title,
  description,
  path,
  image = '/share.png',
  hidden = false,
  article = false,
}: {
  title: string;
  description: string;
  path: string;
  image?: string;
  hidden?: boolean;
  article?: boolean;
}): Metadata {
  const canonical = canonicalUrl({ path });
  const heading = path === '/' ? title : title + ' — ' + SITE_NAME;
  return {
    title: heading,
    description,
    alternates: { canonical, types: { 'application/rss+xml': '/rss.xml' } },
    robots: IS_PREVIEW || hidden ? { index: false, follow: false } : undefined,
    openGraph: {
      title: heading,
      description,
      siteName: SITE_NAME,
      type: article ? 'article' : 'website',
      url: canonical,
      images: [image],
    },
    twitter: { card: 'summary_large_image', title: heading, description, images: [image] },
  };
}
