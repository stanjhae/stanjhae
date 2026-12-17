/**
 * Response headers that apply to every route.
 *
 * Production is HTTPS-only and keeps the script policy tight. Local `next
 * dev` needs `unsafe-eval` and websocket connect for Turbopack, and must
 * not upgrade `http://localhost` to HTTPS.
 */

export function buildContentSecurityPolicy({ production }: { production: boolean }): string {
  const directives = [
    "default-src 'self'",
    production
      ? "script-src 'self' 'unsafe-inline'"
      : "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self'",
    production ? "connect-src 'self'" : "connect-src 'self' ws: wss:",
    "worker-src 'self' blob:",
    "media-src 'self'",
    'frame-src https://www.youtube-nocookie.com',
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self' mailto:",
    "frame-ancestors 'none'",
  ];

  if (production) directives.push('upgrade-insecure-requests');

  return directives.join('; ');
}

export function buildSecurityHeaders({
  production,
}: {
  production: boolean;
}): { key: string; value: string }[] {
  return [
    { key: 'X-Content-Type-Options', value: 'nosniff' },
    { key: 'X-Frame-Options', value: 'DENY' },
    { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
    { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
    { key: 'X-DNS-Prefetch-Control', value: 'on' },
    {
      key: 'Permissions-Policy',
      value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
    },
    {
      key: 'Content-Security-Policy',
      value: buildContentSecurityPolicy({ production }),
    },
  ];
}
