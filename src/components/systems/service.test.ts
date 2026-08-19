import { describe, expect, it } from 'vitest';

import {
  STATUS_LABEL,
  formatCategory,
  formatGlanceLine,
  formatServiceName,
  nextServiceSearch,
  readServiceId,
} from './service';

const knownIds = new Set(['teachbuddy', 'oxygean-platform']);

describe('readServiceId', () => {
  it('prefers a known ?svc= over a hash', () => {
    expect(
      readServiceId({
        search: '?svc=teachbuddy',
        hash: '#oxygean-platform',
        knownIds,
      }),
    ).toBe('teachbuddy');
  });

  it('falls back to a known hash', () => {
    expect(
      readServiceId({
        search: '',
        hash: '#oxygean-platform',
        knownIds,
      }),
    ).toBe('oxygean-platform');
  });

  it('ignores ids that are not on the rack', () => {
    expect(
      readServiceId({
        search: '?svc=not-a-service',
        hash: '#missing',
        knownIds,
      }),
    ).toBeNull();
  });
});

describe('nextServiceSearch', () => {
  it('writes ?svc= for a locked service and clears it when none is open', () => {
    expect(nextServiceSearch({ id: 'teachbuddy', search: '' })).toBe('?svc=teachbuddy');
    expect(nextServiceSearch({ id: null, search: '?svc=teachbuddy' })).toBe('');
  });

  it('leaves unrelated query keys in place', () => {
    expect(nextServiceSearch({ id: 'teachbuddy', search: '?utm=1' })).toBe(
      '?utm=1&svc=teachbuddy',
    );
  });
});

describe('formatCategory', () => {
  it('title-cases an ALL-CAPS category without changing the words', () => {
    expect(formatCategory({ category: 'CONSUMER PLATFORM + WEB3' })).toBe(
      'Consumer Platform + Web3',
    );
    expect(formatCategory({ category: 'EDTECH + ANDROID TV' })).toBe('Edtech + Android TV');
  });
});

describe('formatGlanceLine', () => {
  it('joins category and window as one quiet phrase', () => {
    expect(
      formatGlanceLine({
        system: {
          id: 'oxygean-platform',
          name: 'OXygean',
          category: 'CONSUMER PLATFORM + WEB3',
          tier: 'flagship',
          status: 'operational',
          date: null,
          period: { start: { year: 2025, month: 12 }, end: null },
          description: '',
          stack: [],
          metrics: [],
          originId: null,
        },
      }),
    ).toBe('Consumer Platform + Web3 · Dec 2025 — Present');
  });
});

describe('status labels', () => {
  it('names the three service states without inventing a fourth', () => {
    expect(STATUS_LABEL.operational).toBe('Live');
    expect(STATUS_LABEL.shipped).toBe('Shipped');
    expect(STATUS_LABEL.prototype).toBe('Prototype');
  });
});

describe('formatServiceName', () => {
  it('labels Hiitown surfaces as one venture', () => {
    expect(
      formatServiceName({
        system: {
          id: 'hiitown-logistics',
          name: 'Hiitown Logistics',
          category: 'LAST-MILE + DISPATCH',
          tier: 'flagship',
          status: 'operational',
          date: null,
          period: null,
          description: '',
          stack: [],
          metrics: [],
          originId: 'hiitown-founding-engineer',
        },
      }),
    ).toBe('Hiitown · Logistics');
  });

  it('leaves a stand-alone product name alone', () => {
    expect(
      formatServiceName({
        system: {
          id: 'teachbuddy',
          name: 'TeachBuddy',
          category: 'EDTECH',
          tier: 'flagship',
          status: 'shipped',
          date: null,
          period: null,
          description: '',
          stack: [],
          metrics: [],
          originId: 'voizzit-technical-lead',
        },
      }),
    ).toBe('TeachBuddy');
  });
});
