import { describe, expect, it } from 'vitest';

import {
  CV_CACHE_CONTROL,
  buildContentSecurityPolicy,
} from './security-headers';

describe('buildContentSecurityPolicy', () => {
  it('keeps localhost working in development', () => {
    const policy = buildContentSecurityPolicy({ production: false });

    expect(policy).toContain("'unsafe-eval'");
    expect(policy).toContain('ws:');
    expect(policy).not.toContain('upgrade-insecure-requests');
  });

  it('tightens script and connect sources on production HTTPS', () => {
    const policy = buildContentSecurityPolicy({ production: true });

    expect(policy).toContain("script-src 'self' 'unsafe-inline'");
    expect(policy).not.toContain('unsafe-eval');
    expect(policy).toContain("connect-src 'self'");
    expect(policy).not.toContain('ws:');
    expect(policy).toContain('upgrade-insecure-requests');
    expect(policy).toContain('mailto:');
  });
});

describe('CV_CACHE_CONTROL', () => {
  it('revalidates within an hour so a replaced PDF is not sticky', () => {
    expect(CV_CACHE_CONTROL).toBe('public, max-age=3600, must-revalidate');
    expect(CV_CACHE_CONTROL).not.toContain('stale-while-revalidate');
  });
});
