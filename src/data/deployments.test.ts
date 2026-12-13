import { formatDateRange } from '@/lib/format';
import { describe, expect, it } from 'vitest';

import { allDeployments, DEPLOYMENT_COUNT, deployments, sortCareerLedger } from './deployments';

describe('sortCareerLedger', () => {
  const ledger = sortCareerLedger({ deployments: allDeployments });

  it('preserves the confirmed end of the OXygean role', () => {
    const role = ledger.find((item) => item.id === 'oxygean-cto')!;
    expect(role.status).toBe('shipped');
    expect(formatDateRange(role)).toBe('Dec 2025 — 1 Dec 2026');
    expect(ledger[0]?.id).toBe('ohms-founding');
  });
  it('keeps remaining entries newest-first so ventures sit beside salaried work', () => {
    expect(ledger.map((entry) => entry.id)).toEqual([
      'ohms-founding',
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
  it('keeps five salaried primaries and eight merged releases', () => {
    expect(deployments.filter((entry) => entry.kind === 'primary')).toHaveLength(5);
    expect(allDeployments).toHaveLength(8);
    expect(DEPLOYMENT_COUNT).toBe(8);
    expect(allDeployments.some((entry) => entry.id === 'track24-developer')).toBe(false);
  });
});
