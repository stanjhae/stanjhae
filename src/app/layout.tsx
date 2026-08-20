import type { Metadata, Viewport } from 'next';
import { Archivo, Geist_Mono } from 'next/font/google';
import type { ReactNode } from 'react';

import { Providers } from '@/app/providers';
import { BOOT_INIT_SCRIPT } from '@/components/boot/boot-init-script';
import { HudShell } from '@/components/hud/HudShell';
import { identity } from '@/data';
import { tokenHex } from '@/lib/build-tokens';
import { cn } from '@/lib/cn';
import { buildJsonLd, serializeJsonLd } from '@/lib/json-ld';
import {
  canonicalUrl,
  googleSiteVerification,
  IS_PREVIEW,
  SITE_NAME,
  SITE_URL,
} from '@/lib/site';

const googleVerification = googleSiteVerification();

import './globals.css';

/** All console chrome. Not preloaded — Archivo is the LCP face. */
const consoleMono = Geist_Mono({
  subsets: ['latin'],
  variable: '--font-console-mono',
  display: 'swap',
  preload: false,
});

/**
 * Display headlines. Archivo carries a `wdth` axis, which is what makes the
 * condensed poster-grotesk look available via `font-stretch-*` utilities.
 */
const consoleDisplay = Archivo({
  subsets: ['latin'],
  axes: ['wdth'],
  variable: '--font-console-display',
  display: 'swap',
});

/**
 * Root metadata.
 *
 * `metadataBase` is what lets the per-route `opengraph-image` convention resolve
 * to an absolute URL — without it Next warns and social crawlers get a relative
 * path they cannot fetch. Routes inherit everything here and override only their
 * title and description, so the card art and the site name stay consistent.
 */
export const metadata: Metadata = {
  metadataBase: SITE_URL,
  title: {
    default: `${identity.name} — ${identity.title}`,
    template: `%s — ${identity.name}`,
  },
  description: identity.positioning,
  applicationName: SITE_NAME,
  authors: [{ name: identity.name }],
  creator: identity.name,
  keywords: [
    'Founding Engineer',
    'Principal Engineer',
    'CTO',
    'Forward-Deployed Engineer',
    'OXygean',
    'Hiitown',
    'Integrations',
    'AI',
    'React Native',
    'Next.js',
    'TypeScript',
    'Web3',
    'Solidity',
    'Fintech',
    'EdTech',
    'Stripe',
    'WhatsApp',
    'EKS',
    'Fastlane',
    'Dubai',
  ],
  alternates: { canonical: canonicalUrl({ path: '/' }) },
  openGraph: {
    type: 'website',
    siteName: SITE_NAME,
    title: `${identity.name} — ${identity.title}`,
    description: identity.positioning,
    url: canonicalUrl({ path: '/' }),
    locale: 'en_US',
    images: [
      {
        url: '/opengraph-image',
        width: 1200,
        height: 630,
        alt: `${identity.name} — ${identity.title}`,
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: `${identity.name} — ${identity.title}`,
    description: identity.positioning,
    images: ['/opengraph-image'],
  },
  referrer: 'strict-origin-when-cross-origin',
  formatDetection: {
    email: false,
    telephone: false,
    address: false,
  },
  category: 'technology',
  ...(googleVerification === undefined
    ? {}
    : { verification: { google: googleVerification } }),
  robots: IS_PREVIEW
    ? {
        index: false,
        follow: false,
        nocache: true,
        googleBot: { index: false, follow: false, noimageindex: true },
      }
    : {
        index: true,
        follow: true,
        googleBot: {
          index: true,
          follow: true,
          'max-image-preview': 'large',
          'max-snippet': -1,
          'max-video-preview': -1,
        },
      },
};

/**
 * Drives the browser chrome colour to match the console field in both themes.
 * The values are the `surface` token, read out of `globals.css` at build time
 * rather than transcribed, because a `<meta>` tag cannot resolve a custom
 * property.
 */
export const viewport: Viewport = {
  colorScheme: 'dark light',
  themeColor: [
    { media: '(prefers-color-scheme: dark)', color: tokenHex({ name: 'surface', theme: 'dark' }) },
    { media: '(prefers-color-scheme: light)', color: tokenHex({ name: 'surface', theme: 'light' }) },
  ],
};

export interface RootLayoutProps {
  children: ReactNode;
}

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn(consoleMono.variable, consoleDisplay.variable)}
    >
      <head>
        {/* Decides whether this visitor gets the cold boot, before first paint.
            See `boot-init-script` for why this cannot be an effect. */}
        <script dangerouslySetInnerHTML={{ __html: BOOT_INIT_SCRIPT }} />
      </head>
      <body className="bg-surface text-ink font-mono antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd({ graph: buildJsonLd() }) }}
        />
        <Providers>
          {/* ─────────────────────────────────────────────────────────────
              HUD SHELL

              The persistent chrome — status bar, module rail, telemetry
              ticker, cursor reticle, backdrop, boot sequence and command bar
              — wraps every route. `HudShell` owns the content offsets and the
              page gutters; route pages render a plain normal-flow stack and
              know nothing about the chrome. The contract is documented on
              `HudShell` itself.
              ───────────────────────────────────────────────────────────── */}
          <HudShell>{children}</HudShell>
        </Providers>
      </body>
    </html>
  );
}
