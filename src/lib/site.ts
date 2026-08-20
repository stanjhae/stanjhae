/**
 * Deployment-level facts about the site itself.
 *
 * Separate from `src/data`, which is the CV. Nothing here is a claim about the
 * operator; it is where the console is served from.
 *
 * Canonicals, sitemap, robots host and JSON-LD always point at production
 * (`NEXT_PUBLIC_SITE_URL` or `www.stanjhae.com`). `metadataBase` may follow
 * the preview host so Open Graph image URLs resolve on a Vercel preview.
 */

export const PRODUCTION_ORIGIN = 'https://www.stanjhae.com';

export interface OriginEnv {
  siteUrl?: string;
  vercelEnv?: string;
  vercelUrl?: string;
  productionUrl?: string;
}

function trimOrigin({ value }: { value: string }): string {
  return value.replace(/\/$/, '');
}

function nonempty({ value }: { value: string | undefined }): string | undefined {
  if (value === undefined || value === '') return undefined;
  return value;
}

/**
 * Indexed origin. Never `VERCEL_URL` and never the Vercel production host
 * unless that host was explicitly set as `NEXT_PUBLIC_SITE_URL`.
 */
export function resolveCanonicalOrigin({
  siteUrl = process.env.NEXT_PUBLIC_SITE_URL,
}: Pick<OriginEnv, 'siteUrl'> = {}): string {
  const explicit = nonempty({ value: siteUrl });
  if (explicit !== undefined) return trimOrigin({ value: explicit });
  return PRODUCTION_ORIGIN;
}

/**
 * `metadataBase` — preview-aware so card art resolves on a preview host.
 * Production still prefers the explicit site URL, then the Vercel production
 * host, then `www.stanjhae.com`.
 */
export function resolveMetadataOrigin({
  siteUrl = process.env.NEXT_PUBLIC_SITE_URL,
  vercelEnv = process.env.VERCEL_ENV,
  vercelUrl = process.env.VERCEL_URL,
  productionUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL,
}: OriginEnv = {}): string {
  const explicit = nonempty({ value: siteUrl });
  if (explicit !== undefined) return trimOrigin({ value: explicit });

  if (vercelEnv === 'preview') {
    const preview = nonempty({ value: vercelUrl });
    if (preview !== undefined) return `https://${preview}`;
  }

  const production = nonempty({ value: productionUrl });
  if (production !== undefined) return `https://${production}`;

  return PRODUCTION_ORIGIN;
}

export const CANONICAL_ORIGIN = resolveCanonicalOrigin();
export const SITE_ORIGIN = resolveMetadataOrigin();
export const SITE_URL = new URL(SITE_ORIGIN);

/** Absolute URL on the indexed origin. */
export function canonicalUrl({ path }: { path: string }): string {
  return new URL(path, CANONICAL_ORIGIN).toString();
}

/** Search Console / robots sitemap. Always the production origin. */
export const SITEMAP_URL = canonicalUrl({ path: '/sitemap.xml' });

/**
 * HTML-tag verification for Google Search Console.
 *
 * DNS verification (Vercel domain TXT) does not need this. Set
 * `GOOGLE_SITE_VERIFICATION` on the production project only if GSC asked
 * for a `<meta name="google-site-verification">` tag.
 */
export function googleSiteVerification({
  token = process.env.GOOGLE_SITE_VERIFICATION,
}: {
  token?: string;
} = {}): string | undefined {
  return nonempty({ value: token });
}

/** The console's own name, as distinct from the operator's. */
export const SITE_NAME = 'MISSION CONTROL';

export const IS_PREVIEW = process.env.VERCEL_ENV === 'preview';
