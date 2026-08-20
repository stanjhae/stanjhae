import { runInNewContext } from 'node:vm';

import { describe, expect, it } from 'vitest';

import {
  BOOT_INIT_SCRIPT,
  BOOT_LAB_UA_PATTERN,
  LIGHTHOUSE_MOBILE_DOWNLINK_MBPS,
  LIGHTHOUSE_MOBILE_RTT_MS,
  isEmulatedMobile,
  isLabNetwork,
  isLabUserAgent,
  resolveBootState,
} from './boot-init-script';

type BootInitFixture = {
  seen?: boolean;
  reducedMotion?: boolean;
  referrer?: string;
  webdriver?: boolean;
  userAgent: string;
  brands?: readonly string[];
  platform?: string;
  maxTouchPoints?: number;
  rtt?: number;
  downlink?: number;
};

function expectedBootState({
  seen = false,
  reducedMotion = false,
  referrer = '',
  webdriver = false,
  userAgent,
  brands,
  platform = '',
  maxTouchPoints,
  rtt,
  downlink,
}: BootInitFixture): ReturnType<typeof resolveBootState> {
  let externalReferrer = false;
  if (referrer !== '') {
    try {
      const host = new URL(referrer).hostname;
      externalReferrer = host !== '' && host !== 'www.stanjhae.com';
    } catch {
      externalReferrer = false;
    }
  }

  return resolveBootState({
    seen,
    reducedMotion,
    externalReferrer,
    webdriver,
    userAgent,
    brands,
    platform,
    maxTouchPoints,
    rtt,
    downlink,
  });
}

function runBootInitScript({
  seen = false,
  reducedMotion = false,
  referrer = '',
  webdriver = false,
  userAgent,
  brands,
  platform = '',
  maxTouchPoints,
  rtt,
  downlink,
}: BootInitFixture): string | undefined {
  const documentElement = { dataset: {} as Record<string, string> };

  runInNewContext(BOOT_INIT_SCRIPT, {
    document: { documentElement, referrer },
    window: {
      localStorage: { getItem: () => (seen ? '1' : null) },
      matchMedia: () => ({ matches: reducedMotion }),
      location: { hostname: 'www.stanjhae.com' },
    },
    navigator: {
      webdriver,
      userAgent,
      userAgentData:
        brands === undefined ? undefined : { brands: brands.map((brand) => ({ brand })) },
      platform,
      maxTouchPoints,
      connection:
        rtt === undefined && downlink === undefined ? undefined : { rtt, downlink },
    },
    URL,
  });

  return documentElement.dataset.boot;
}

describe('resolveBootState', () => {
  const human = {
    seen: false,
    reducedMotion: false,
    externalReferrer: false,
    webdriver: false,
    userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Chrome/142.0.0.0',
  };

  it('plays the boot for a first-time operator with no referrer', () => {
    expect(resolveBootState(human)).toBe('pending');
  });

  it('skips for a returning visitor', () => {
    expect(resolveBootState({ ...human, seen: true })).toBe('seen');
  });

  it('skips under reduced motion', () => {
    expect(resolveBootState({ ...human, reducedMotion: true })).toBe('seen');
  });

  it('skips inbound traffic from another host', () => {
    expect(resolveBootState({ ...human, externalReferrer: true })).toBe('seen');
  });

  it('skips when the browser reports webdriver', () => {
    expect(resolveBootState({ ...human, webdriver: true })).toBe('seen');
  });

  it('skips Lighthouse, PageSpeed and crawler user agents', () => {
    const agents = [
      'Mozilla/5.0 (Linux; Android 11; moto g power (2022)) Chrome/142.0.0.0 Mobile Safari/537.36 Chrome-Lighthouse',
      'Mozilla/5.0 (Linux; Android 11) AppleWebKit/537.36 Chrome/142.0.0.0 Mobile Safari/537.36 PageSpeed',
      'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 HeadlessChrome/142.0.0.0 Safari/537.36',
      'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)',
      'Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)',
    ];

    for (const userAgent of agents) {
      expect(resolveBootState({ ...human, userAgent })).toBe('seen');
    }
  });

  it('skips when Client Hints brands name a lab browser', () => {
    expect(
      resolveBootState({
        ...human,
        userAgent: 'Mozilla/5.0 (Linux; Android 11; moto g power (2022)) Chrome/142.0.0.0',
        brands: ['Chromium', 'HeadlessChrome'],
      }),
    ).toBe('seen');
  });

  it('skips the Lighthouse Slow 4G connection fingerprint', () => {
    expect(
      resolveBootState({
        ...human,
        userAgent: 'Mozilla/5.0 (Linux; Android 11; moto g power (2022)) Chrome/142.0.0.0',
        rtt: LIGHTHOUSE_MOBILE_RTT_MS,
        downlink: LIGHTHOUSE_MOBILE_DOWNLINK_MBPS,
      }),
    ).toBe('seen');
  });

  it('skips when a mobile UA is running on a desktop platform', () => {
    expect(
      resolveBootState({
        ...human,
        userAgent: 'Mozilla/5.0 (Linux; Android 11; moto g power (2022)) Chrome/142.0.0.0',
        platform: 'MacIntel',
      }),
    ).toBe('seen');
  });
});

describe('isLabUserAgent', () => {
  it('does not flag a civilian Chrome UA', () => {
    expect(
      isLabUserAgent({
        userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Chrome/142.0.0.0',
        webdriver: false,
      }),
    ).toBe(false);
  });
});

describe('isEmulatedMobile', () => {
  const androidUa = 'Mozilla/5.0 (Linux; Android 14; Pixel 8) Chrome/142.0.0.0';

  it('flags Android UA on MacIntel', () => {
    expect(isEmulatedMobile({ userAgent: androidUa, platform: 'MacIntel' })).toBe(true);
  });

  it('does not flag a real Android device', () => {
    expect(
      isEmulatedMobile({
        userAgent: androidUa,
        platform: 'Linux armv8l',
        maxTouchPoints: 5,
      }),
    ).toBe(false);
  });

  it('does not flag Android Chrome that reports Linux x86_64 with touch', () => {
    expect(
      isEmulatedMobile({
        userAgent: androidUa,
        platform: 'Linux x86_64',
        maxTouchPoints: 5,
      }),
    ).toBe(false);
  });

  it('flags headless Linux by the missing touch surface', () => {
    expect(
      isEmulatedMobile({
        userAgent: androidUa,
        platform: 'Linux x86_64',
        maxTouchPoints: 0,
      }),
    ).toBe(true);
  });

  it('does not flag a real iPhone', () => {
    expect(
      isEmulatedMobile({
        userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)',
        platform: 'iPhone',
        maxTouchPoints: 5,
      }),
    ).toBe(false);
  });
});

describe('isLabNetwork', () => {
  it('requires both Slow 4G numbers', () => {
    expect(isLabNetwork({ rtt: 150, downlink: 1.6 })).toBe(true);
    expect(isLabNetwork({ rtt: 40, downlink: 10 })).toBe(false);
    expect(isLabNetwork({ rtt: 150 })).toBe(false);
  });
});

describe('BOOT_INIT_SCRIPT', () => {
  it('embeds the same lab fingerprints the helpers use', () => {
    expect(BOOT_INIT_SCRIPT).toContain(BOOT_LAB_UA_PATTERN);
    expect(BOOT_INIT_SCRIPT).toContain('navigator.webdriver');
    expect(BOOT_INIT_SCRIPT).toContain('userAgentData');
    expect(BOOT_INIT_SCRIPT).toContain(`rtt===${LIGHTHOUSE_MOBILE_RTT_MS}`);
    expect(BOOT_INIT_SCRIPT).toContain(String(LIGHTHOUSE_MOBILE_DOWNLINK_MBPS));
    expect(BOOT_INIT_SCRIPT).toContain('navigator.platform');
    expect(BOOT_INIT_SCRIPT).toContain('maxTouchPoints');
  });

  it('agrees with resolveBootState across the lab and human cases', () => {
    const cases = [
      {
        seen: false,
        reducedMotion: false,
        webdriver: false,
        userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Chrome/142.0.0.0',
        platform: 'MacIntel',
        maxTouchPoints: 0,
      },
      {
        seen: true,
        reducedMotion: false,
        webdriver: false,
        userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Chrome/142.0.0.0',
      },
      {
        seen: false,
        reducedMotion: true,
        webdriver: false,
        userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Chrome/142.0.0.0',
      },
      {
        seen: false,
        reducedMotion: false,
        webdriver: true,
        userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Chrome/142.0.0.0',
      },
      {
        seen: false,
        reducedMotion: false,
        webdriver: false,
        userAgent:
          'Mozilla/5.0 (Linux; Android 11; moto g power (2022)) Chrome/142.0.0.0 Chrome-Lighthouse',
      },
      {
        seen: false,
        reducedMotion: false,
        webdriver: false,
        userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) Chrome/142.0.0.0',
        platform: 'MacIntel',
      },
      {
        seen: false,
        reducedMotion: false,
        webdriver: false,
        userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) Chrome/142.0.0.0',
        platform: 'Linux x86_64',
        maxTouchPoints: 5,
      },
      {
        seen: false,
        reducedMotion: false,
        webdriver: false,
        userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) Chrome/142.0.0.0',
        platform: 'Linux x86_64',
        maxTouchPoints: 0,
      },
      {
        seen: false,
        reducedMotion: false,
        webdriver: false,
        userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)',
        platform: 'iPhone',
        maxTouchPoints: 5,
      },
      {
        seen: false,
        reducedMotion: false,
        webdriver: false,
        userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Chrome/142.0.0.0',
        rtt: LIGHTHOUSE_MOBILE_RTT_MS,
        downlink: LIGHTHOUSE_MOBILE_DOWNLINK_MBPS,
      },
      {
        seen: false,
        reducedMotion: false,
        webdriver: false,
        userAgent: 'Mozilla/5.0 (Linux; Android 11; moto g power (2022)) Chrome/142.0.0.0',
        brands: ['Chromium', 'HeadlessChrome'],
      },
    ] as const;

    for (const fixture of cases) {
      expect(runBootInitScript(fixture)).toBe(expectedBootState(fixture));
    }
  });

  it('skips inbound traffic from another host in the inline script', () => {
    const fixture = {
      userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Chrome/142.0.0.0',
      referrer: 'https://www.linkedin.com/in/someone',
    };
    expect(runBootInitScript(fixture)).toBe('seen');
    expect(runBootInitScript(fixture)).toBe(expectedBootState(fixture));
  });
});
