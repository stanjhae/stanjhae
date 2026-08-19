import { describe, expect, it } from 'vitest';

import { KIND_LABEL, nextReleaseSearch, readReleaseId } from './release';

const knownIds = new Set(['oxygean-cto', 'hiitown-founding-engineer']);

describe('readReleaseId', () => {
  it('prefers a known ?rel= over a hash', () => {
    expect(
      readReleaseId({
        search: '?rel=oxygean-cto',
        hash: '#hiitown-founding-engineer',
        knownIds,
      }),
    ).toBe('oxygean-cto');
  });

  it('falls back to a known hash', () => {
    expect(
      readReleaseId({
        search: '',
        hash: '#hiitown-founding-engineer',
        knownIds,
      }),
    ).toBe('hiitown-founding-engineer');
  });

  it('ignores ids that are not on the ledger', () => {
    expect(
      readReleaseId({
        search: '?rel=not-a-role',
        hash: '#missing',
        knownIds,
      }),
    ).toBeNull();
  });
});

describe('nextReleaseSearch', () => {
  it('writes ?rel= for a live release and clears it when none is open', () => {
    expect(nextReleaseSearch({ id: 'oxygean-cto', search: '' })).toBe('?rel=oxygean-cto');
    expect(nextReleaseSearch({ id: null, search: '?rel=oxygean-cto' })).toBe('');
  });

  it('leaves unrelated query keys in place', () => {
    expect(nextReleaseSearch({ id: 'oxygean-cto', search: '?utm=1' })).toBe(
      '?utm=1&rel=oxygean-cto',
    );
  });
});

describe('kind labels', () => {
  it('names the three engagement kinds without inventing a fourth', () => {
    expect(KIND_LABEL.primary).toBe('Job');
    expect(KIND_LABEL.venture).toBe('Venture');
    expect(KIND_LABEL.advisory).toBe('Advisory');
  });
});
