import { describe, expect, it } from 'vitest';

import { allDeployments } from '@/data/deployments';

import { buildDeploymentSummary, formatCount, formatYearsFigure } from './DeploymentSummary';

describe('formatCount', () => {
  it('does not zero-pad', () => {
    expect(formatCount({ value: 9 })).toBe('9');
    expect(formatCount({ value: 3 })).toBe('3');
  });
});

describe('formatYearsFigure', () => {
  it('drops a trailing unit the label already names', () => {
    expect(formatYearsFigure({ display: '12+ YRS' })).toBe('12+');
    expect(formatYearsFigure({ display: '12+' })).toBe('12+');
  });
});

describe('buildDeploymentSummary', () => {
  it('prints unpadded counts and a years figure without the unit', () => {
    const summary = buildDeploymentSummary({ deployments: allDeployments });
    const byId = Object.fromEntries(summary.stats.map((stat) => [stat.id, stat.value]));

    expect(byId.roles).toBe(String(allDeployments.length));
    expect(byId.years).toBe('12+');
    expect(byId.concurrent).toBe(
      String(allDeployments.filter((deployment) => deployment.kind !== 'primary').length),
    );
    expect(byId.active).toBe(
      String(allDeployments.filter((deployment) => deployment.status === 'active').length),
    );
  });
});
