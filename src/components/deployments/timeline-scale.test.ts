import { describe, expect, it } from 'vitest';

import type { Deployment } from '@/data';

import { buildDeploymentSpans, computeTimelineWindow } from './timeline-scale';

const openRole: Deployment = {
  id: 'open-role',
  kind: 'venture',
  release: 'v3.1.0-venture',
  company: 'Hiitown',
  role: 'Founding Engineer',
  employmentType: null,
  location: 'Dubai, UAE',
  start: { year: 2022 },
  end: null,
  status: 'active',
  summary: null,
  highlights: [],
  stack: [],
  systemIds: [],
};

describe('buildDeploymentSpans', () => {
  it('holds duration and bar width stable when now is injected at a month boundary', () => {
    const endOfAugust = new Date(2026, 7, 31, 12, 0, 0);
    const stillAugust = new Date(2026, 7, 31, 23, 59, 59);
    const september = new Date(2026, 8, 1, 0, 0, 0);

    const augustWindow = computeTimelineWindow({ deployments: [openRole], now: endOfAugust });
    const augustA = buildDeploymentSpans({
      deployments: [openRole],
      timeline: augustWindow,
      now: endOfAugust,
    })[0];
    const augustB = buildDeploymentSpans({
      deployments: [openRole],
      timeline: computeTimelineWindow({ deployments: [openRole], now: stillAugust }),
      now: stillAugust,
    })[0];

    expect(augustA).toBeDefined();
    expect(augustB).toBeDefined();
    expect(augustA?.durationLabel).toBe(augustB?.durationLabel);
    expect(augustA?.widthPercent).toBe(augustB?.widthPercent);
    expect(augustA?.offsetPercent).toBe(augustB?.offsetPercent);

    const septemberSpan = buildDeploymentSpans({
      deployments: [openRole],
      timeline: computeTimelineWindow({ deployments: [openRole], now: september }),
      now: september,
    })[0];

    expect(septemberSpan).toBeDefined();
    expect(septemberSpan?.durationLabel).not.toBe(augustA?.durationLabel);
    expect(septemberSpan?.widthPercent).not.toBe(augustA?.widthPercent);
  });
});
