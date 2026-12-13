import { describe, expect, it } from 'vitest';

import { buildContentSecurityPolicy } from './security-headers';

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
    expect(policy).toContain("media-src 'self'");
  });
});
