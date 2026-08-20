import { describe, expect, it } from 'vitest';

import { allDeployments } from '@/data';
import { computeDuration } from '@/lib/format';

import {
  SPINE_TRUNK_X,
  buildCareerSpine,
  markerRadius,
  placeSpineNodes,
  resolveHostId,
} from './career-spine';

const NOW = new Date(2026, 7, 19, 12, 0, 0);

describe('buildCareerSpine', () => {
  const spine = buildCareerSpine({ deployments: allDeployments, now: NOW });

  it('places every engagement once and no others', () => {
    const expected = allDeployments.map((deployment) => deployment.id).sort();
    expect(spine.nodes.map((node) => node.id).sort()).toEqual(expected);
    expect(spine.trunkCount + spine.satelliteCount).toBe(allDeployments.length);
  });

  it('sizes nodes from duration months, never an impact score', () => {
    spine.nodes.forEach((node) => {
      const deployment = allDeployments.find((entry) => entry.id === node.id);
      expect(deployment).toBeDefined();
      expect(node.totalMonths).toBe(
        computeDuration({ start: deployment!.start, end: deployment!.end, now: NOW }).totalMonths,
      );
      expect(node).not.toHaveProperty('score');
      expect(node).not.toHaveProperty('impact');
      expect(node).not.toHaveProperty('proficiency');
    });
  });

  it('opens on the active salaried role', () => {
    expect(spine.primaryNodeId).toBe('oxygean-cto');
    expect(spine.trunkIds[0]).toBe('oxygean-cto');
  });

  it('counts salaried versus alongside from kind, not from chrome', () => {
    expect(spine.trunkCount).toBe(allDeployments.filter((entry) => entry.kind === 'primary').length);
    expect(spine.satelliteCount).toBe(
      allDeployments.filter((entry) => entry.kind !== 'primary').length,
    );
  });
});

describe('resolveHostId', () => {
  const primaries = allDeployments.filter((deployment) => deployment.kind === 'primary');

  it('hangs each satellite off the salaried role that was running when it began', () => {
    const ohms = allDeployments.find((entry) => entry.id === 'ohms-founding')!;
    const wealthview = allDeployments.find((entry) => entry.id === 'wealthview-cto-consultant')!;
    const hiitown = allDeployments.find((entry) => entry.id === 'hiitown-founding-engineer')!;

    expect(resolveHostId({ concurrent: ohms, primaries, now: NOW })).toBe('oxygean-cto');
    expect(resolveHostId({ concurrent: wealthview, primaries, now: NOW })).toBe(
      'voizzit-technical-lead',
    );
    expect(resolveHostId({ concurrent: hiitown, primaries, now: NOW })).toBe(
      'track24-frontend-lead',
    );
  });
});

describe('placeSpineNodes', () => {
  const spine = buildCareerSpine({ deployments: allDeployments, now: NOW });
  const placed = placeSpineNodes({ spine });

  it('parks the trunk on one x and satellites to the right', () => {
    expect(placed).toHaveLength(spine.nodes.length);

    placed.forEach((node) => {
      if (node.concurrent) {
        expect(node.x).toBeGreaterThan(SPINE_TRUNK_X);
        expect(node.hostId).not.toBeNull();
      } else {
        expect(node.x).toBe(SPINE_TRUNK_X);
        expect(node.hostId).toBeNull();
      }
    });
  });

  it('puts the current job at the top of the trunk', () => {
    const trunk = placed.filter((node) => !node.concurrent);
    expect(trunk[0]?.id).toBe('oxygean-cto');
    trunk.slice(1).forEach((node) => {
      expect(node.y).toBeGreaterThan(trunk[0]!.y);
    });
  });

  it('gives the longest engagement the largest marker', () => {
    const longest = [...placed].sort((left, right) => right.totalMonths - left.totalMonths)[0]!;
    const shortest = [...placed].sort((left, right) => left.totalMonths - right.totalMonths)[0]!;
    expect(longest.markerRadius).toBeGreaterThan(shortest.markerRadius);
    expect(longest.markerRadius).toBe(
      markerRadius({ totalMonths: longest.totalMonths, maxMonths: spine.maxMonths }),
    );
  });
});
