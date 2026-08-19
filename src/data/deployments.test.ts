import { describe, expect, it } from 'vitest';

import { allDeployments, sortCareerLedger } from './deployments';

describe('sortCareerLedger', () => {
  const ledger = sortCareerLedger({ deployments: allDeployments });

  it('pins the active primary so the recruiter scan matches the homepage', () => {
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
      'track24-frontend-lead',
      'hiitown-founding-engineer',
      'track24-developer',
      'the-it-solutions-developer',
    ]);
  });
});
