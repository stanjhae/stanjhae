import { formatDateRange } from '@/lib/format';
import { describe, expect, it } from 'vitest';

import { allDeployments, DEPLOYMENT_COUNT, deployments, sortCareerLedger } from './deployments';

describe('sortCareerLedger', () => {
  const ledger = sortCareerLedger({ deployments: allDeployments });

  it('preserves the confirmed end of the OXygean role', () => {
    const role = ledger.find((item) => item.id === 'oxygean-cto')!;
    expect(role.end).toEqual({ year: 2026, month: 12, day: 1 });
    expect(role.status).toBe('shipped');
    expect(formatDateRange(role)).toBe('Dec 2025 — Dec 2026');
    expect(ledger[0]?.id).toBe('oxygean-cto');
  });
  it('uses the confirmed career dates across employment and concurrent work', () => {
    expect(ledger.map((role) => formatDateRange(role))).toEqual([
      'Dec 2025 — Dec 2026',
      'Jan 2025 — May 2026',
      'Mar 2024 — Dec 2025',
      'Jan 2023 — Mar 2024',
      'Mar 2021 — Jan 2023',
      'Nov 2020 — Present',
      'Jun 2019 — Mar 2021',
    ]);
  });
  it('keeps remaining entries newest-first so ventures sit beside salaried work', () => {
    expect(ledger.map((entry) => entry.id)).toEqual([
      'oxygean-cto',
      'wealthview-cto-consultant',
      'voizzit-technical-lead',
      'cashew-senior-frontend',
      'track24-frontend-lead',
      'hiitown-founding-engineer',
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
