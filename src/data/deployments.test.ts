import { describe, expect, it } from 'vitest';

import { allDeployments, DEPLOYMENT_COUNT, deployments, sortCareerLedger } from './deployments';

describe('sortCareerLedger', () => {
  const ledger = sortCareerLedger({ deployments: allDeployments });

  it('shows the current primary role at the top of the professional history', () => {
    expect(ledger[0]?.id).toBe('oxygean-cto');
    expect(ledger[0]?.kind).toBe('primary');
    expect(ledger[0]?.status).toBe('active');
  });

  it('keeps remaining entries newest-first so ventures sit beside salaried work', () => {
    expect(ledger[1]?.id).toBe('ohms-founding');
    expect(ledger.map((entry) => entry.id)).toEqual([
      'oxygean-cto',
      'ohms-founding',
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
