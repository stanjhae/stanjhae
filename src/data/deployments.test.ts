import { formatDateRange } from '@/lib/format';
import { describe, expect, it } from 'vitest';

import { allDeployments, DEPLOYMENT_COUNT, deployments, sortCareerLedger } from './deployments';

describe('sortCareerLedger', () => {
  const ledger = sortCareerLedger({ deployments: allDeployments });

  it('preserves the confirmed end of the OXygean role', () => {
    const role = ledger.find((item) => item.id === 'oxygean-cto')!;
    expect(role.status).toBe('shipped');
    expect(formatDateRange(role)).toBe('Dec 2025 — 1 Dec 2026');
    expect(ledger[0]?.id).toBe('oxygean-cto');
  });
  it('keeps remaining entries newest-first so ventures sit beside salaried work', () => {
    expect(ledger.map((entry) => entry.id)).toEqual([
      'oxygean-cto',
      'wealthview-cto-consultant',
      'voizzit-technical-lead',
      'cashew-senior-frontend',
      'hiitown-founding-engineer',
      'track24-frontend-lead',
      'the-it-solutions-developer',
    ]);
  });
});

describe('CV spine contract', () => {
  it('keeps five salaried primaries and seven merged releases', () => {
    expect(deployments.filter((entry) => entry.kind === 'primary')).toHaveLength(5);
    expect(allDeployments).toHaveLength(7);
    expect(DEPLOYMENT_COUNT).toBe(7);
    expect(allDeployments.some((entry) => entry.id === 'track24-developer')).toBe(false);
  });
});
