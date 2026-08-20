import { describe, expect, it } from 'vitest';

import {
  PRODUCTION_ORIGIN,
  SITEMAP_URL,
  canonicalUrl,
  googleSiteVerification,
  resolveCanonicalOrigin,
  resolveMetadataOrigin,
} from './site';

describe('resolveCanonicalOrigin', () => {
  it('uses an explicit site URL when set', () => {
    expect(resolveCanonicalOrigin({ siteUrl: 'https://stanjhae.com/' })).toBe('https://stanjhae.com');
    expect(resolveCanonicalOrigin({ siteUrl: 'https://www.stanjhae.com/' })).toBe(PRODUCTION_ORIGIN);
  });

  it('falls back to www.stanjhae.com, never a Vercel host', () => {
    expect(resolveCanonicalOrigin({ siteUrl: '' })).toBe(PRODUCTION_ORIGIN);
  });
});

describe('resolveMetadataOrigin', () => {
  it('keeps the canonical host when NEXT_PUBLIC_SITE_URL is set', () => {
    expect(
      resolveMetadataOrigin({
        siteUrl: 'https://www.stanjhae.com',
        vercelEnv: 'production',
        productionUrl: 'stanjhae-two.vercel.app',
      }),
    ).toBe(PRODUCTION_ORIGIN);
  });

  it('uses the preview host only on Vercel preview', () => {
    expect(
      resolveMetadataOrigin({
        siteUrl: '',
        vercelEnv: 'preview',
        vercelUrl: 'stanjhae-git-foo.vercel.app',
        productionUrl: 'stanjhae-two.vercel.app',
      }),
    ).toBe('https://stanjhae-git-foo.vercel.app');
  });

  it('does not treat the Vercel production host as the indexed origin', () => {
    const metadata = resolveMetadataOrigin({
      siteUrl: '',
      vercelEnv: 'production',
      productionUrl: 'stanjhae-two.vercel.app',
    });
    const canonical = resolveCanonicalOrigin({ siteUrl: '' });

    expect(metadata).toBe('https://stanjhae-two.vercel.app');
    expect(canonical).toBe(PRODUCTION_ORIGIN);
    expect(canonical).not.toBe(metadata);
  });
});

describe('canonicalUrl', () => {
  it('resolves module paths on the indexed origin', () => {
    expect(canonicalUrl({ path: '/' })).toBe(`${PRODUCTION_ORIGIN}/`);
    expect(canonicalUrl({ path: '/systems' })).toBe(`${PRODUCTION_ORIGIN}/systems`);
  });
});

describe('SITEMAP_URL', () => {
  it('is the Search Console sitemap on the indexed origin', () => {
    expect(SITEMAP_URL).toBe(`${PRODUCTION_ORIGIN}/sitemap.xml`);
  });
});

describe('googleSiteVerification', () => {
  it('omits the meta tag when no token is set', () => {
    expect(googleSiteVerification({ token: '' })).toBeUndefined();
  });

  it('returns a supplied token', () => {
    expect(googleSiteVerification({ token: 'abc123' })).toBe('abc123');
  });
});
