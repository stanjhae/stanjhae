import type { NextConfig } from 'next';
import { buildSecurityHeaders } from './src/lib/security-headers';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  typedRoutes: true,
  poweredByHeader: false,
  devIndicators: false,
  distDir: process.env.NEXT_DIST_DIR ?? '.next',
  async headers() {
    return [
      {
        source: '/:path*',
        headers: buildSecurityHeaders({ production: process.env.VERCEL_ENV === 'production' }),
      },
    ];
  },
  async redirects() {
    return [
      { source: '/opengraph-image', destination: '/share.png', permanent: true },
      { source: '/apple-icon', destination: '/apple-icon.png', permanent: true },
      { source: '/icon', destination: '/icon.svg', permanent: true },
      { source: '/deployments', destination: '/cv', permanent: true },
      { source: '/arsenal', destination: '/cv#skills', permanent: true },
      { source: '/systems', destination: '/cv#builds', permanent: true },
      { source: '/comms', destination: '/about#contact', permanent: true },
      { source: '/Chijindu_Stanley_Orji_CV.pdf', destination: '/cv', permanent: true },
    ];
  },
};
export default nextConfig;
