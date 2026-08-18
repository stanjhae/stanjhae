/**
 * Deployment-level facts about the site itself.
 *
 * Separate from `src/data`, which is the CV. Nothing here is a claim about the
 * operator; it is where the console is served from.
 *
 * `metadataBase` has to be absolute for Open Graph and Twitter cards to resolve
 * image URLs, and it has to be correct per environment or previews advertise the
 * production domain. Vercel supplies `VERCEL_PROJECT_PRODUCTION_URL` for the
 * canonical domain and `VERCEL_URL` for a preview deployment.
 */

const FALLBACK_ORIGIN = 'https://stanjhae.com';

function resolveOrigin(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicit !== undefined && explicit !== '') return explicit.replace(/\/$/, '');

  const production = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (production !== undefined && production !== '') return `https://${production}`;

  const preview = process.env.VERCEL_URL;
  if (preview !== undefined && preview !== '') return `https://${preview}`;

  return FALLBACK_ORIGIN;
}

export const SITE_ORIGIN = resolveOrigin();
export const SITE_URL = new URL(SITE_ORIGIN);

/** The console's own name, as distinct from the operator's. */
export const SITE_NAME = 'MISSION CONTROL';
