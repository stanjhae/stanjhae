import type { NextConfig } from 'next';

import { buildSecurityHeaders, CV_CACHE_CONTROL } from './src/lib/security-headers';

/**
 * Hardening that applies to every response, including the static HTML.
 *
 * `script-src` keeps `'unsafe-inline'` because the App Router hydration
 * payload and the boot / JSON-LD head scripts are inline. Hashes would
 * disable `'unsafe-inline'` under CSP3 and break Next's own runtime.
 *
 * Production-only directives (UIR, no `unsafe-eval`) are decided from
 * `VERCEL_ENV` at build time so `next dev` on HTTP localhost still works.
 */
const securityHeaders = buildSecurityHeaders({
  production: process.env.VERCEL_ENV === 'production',
});

const nextConfig: NextConfig = {
  reactStrictMode: true,
  typedRoutes: true,
  poweredByHeader: false,
  // Overridable so concurrent dev servers never share a build directory.
  distDir: process.env.NEXT_DIST_DIR ?? '.next',
  async headers() {
    return [
      {
        source: '/:path*',
        headers: securityHeaders,
      },
      {
        source: '/Chijindu_Stanley_Orji_CV.pdf',
        headers: [{ key: 'Cache-Control', value: CV_CACHE_CONTROL }],
      },
    ];
  },
};

export default nextConfig;
