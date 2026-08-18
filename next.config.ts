import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  typedRoutes: true,
  // Overridable so concurrent dev servers never share a build directory.
  distDir: process.env.NEXT_DIST_DIR ?? '.next',
};

export default nextConfig;
